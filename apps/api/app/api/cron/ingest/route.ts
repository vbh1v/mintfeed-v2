import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { fetchFeedItems } from "@/lib/rss/parser";
import { resolveImageUrl } from "@/lib/images/resolver";
import { summarizeArticle } from "@/lib/ai/summarizer";
import type { Source, Category } from "@mintfeed/shared";

const MAX_CONCURRENT_SOURCES = 5;

interface IngestionResult {
  sourceId: string;
  sourceName: string;
  articlesAdded: number;
  error?: string;
}

/**
 * Verify that the request carries a valid cron secret.
 */
function isAuthorized(request: Request): boolean {
  const authHeader = request.headers.get("Authorization");
  const expectedToken = process.env.CRON_SECRET;

  if (!expectedToken) {
    console.error("[Cron] CRON_SECRET environment variable is not set");
    return false;
  }

  return authHeader === `Bearer ${expectedToken}`;
}

/**
 * Check whether an article URL already exists in the database.
 */
async function articleExists(originalUrl: string): Promise<boolean> {
  const { count } = await supabase
    .from("articles")
    .select("id", { count: "exact", head: true })
    .eq("original_url", originalUrl);

  return (count ?? 0) > 0;
}

/**
 * Process a single RSS feed source: fetch items, deduplicate,
 * summarize new articles, and insert them into the database.
 */
async function processSource(source: Source): Promise<IngestionResult> {
  const result: IngestionResult = {
    sourceId: source.id,
    sourceName: source.name,
    articlesAdded: 0,
  };

  try {
    const items = await fetchFeedItems(source.rss_url);

    for (const item of items) {
      if (!item.link) continue;

      const exists = await articleExists(item.link);
      if (exists) continue;

      const imageUrl = await resolveImageUrl(
        item.image ?? undefined,
        item.link,
        source.category as Category,
      );

      const { title, summary } = await summarizeArticle(
        item.title,
        item.content || item.contentSnippet,
      );

      const { error: insertError } = await supabase.from("articles").insert({
        original_url: item.link,
        original_title: item.title,
        title,
        summary,
        image_url: imageUrl,
        category: source.category,
        source_id: source.id,
        source_name: source.name,
        published_at: item.pubDate || new Date().toISOString(),
        is_published: true,
      });

      if (insertError) {
        console.error(
          `[Cron] Failed to insert article: ${item.link}`,
          insertError,
        );
        continue;
      }

      result.articlesAdded++;
    }

    await supabase
      .from("sources")
      .update({ last_fetched_at: new Date().toISOString() })
      .eq("id", source.id);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    result.error = message;
    console.error(`[Cron] Error processing source ${source.name}:`, error);
  }

  return result;
}

/**
 * Process sources in batches to limit concurrency.
 */
async function processSourcesInBatches(
  sources: Source[],
): Promise<IngestionResult[]> {
  const results: IngestionResult[] = [];

  for (let i = 0; i < sources.length; i += MAX_CONCURRENT_SOURCES) {
    const batch = sources.slice(i, i + MAX_CONCURRENT_SOURCES);
    const batchResults = await Promise.allSettled(
      batch.map((source) => processSource(source)),
    );

    for (const settled of batchResults) {
      if (settled.status === "fulfilled") {
        results.push(settled.value);
      } else {
        results.push({
          sourceId: "unknown",
          sourceName: "unknown",
          articlesAdded: 0,
          error: settled.reason?.message ?? "Unknown error",
        });
      }
    }
  }

  return results;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: sources, error: sourcesError } = await supabase
    .from("sources")
    .select("*")
    .eq("is_active", true);

  if (sourcesError) {
    console.error("[Cron] Failed to fetch sources:", sourcesError);
    return NextResponse.json(
      { error: "Failed to fetch sources" },
      { status: 500 },
    );
  }

  if (!sources || sources.length === 0) {
    return NextResponse.json({ message: "No active sources found", results: [] });
  }

  const results = await processSourcesInBatches(sources as Source[]);

  const totalAdded = results.reduce((sum, r) => sum + r.articlesAdded, 0);
  const failedSources = results.filter((r) => r.error).length;

  return NextResponse.json({
    message: `Ingestion complete: ${totalAdded} articles added from ${sources.length} sources`,
    totalArticlesAdded: totalAdded,
    sourcesProcessed: sources.length,
    sourcesFailed: failedSources,
    results,
  });
}
