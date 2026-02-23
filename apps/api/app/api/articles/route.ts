import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import type { Article, ArticlesResponse, Category } from "@mintfeed/shared";

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;
const VALID_CATEGORIES: Category[] = ["crypto", "ai"];

/**
 * Validate and clamp the requested page size.
 */
function parseLimit(raw: string | null): number {
  if (!raw) return DEFAULT_PAGE_SIZE;
  const parsed = parseInt(raw, 10);
  if (isNaN(parsed) || parsed < 1) return DEFAULT_PAGE_SIZE;
  return Math.min(parsed, MAX_PAGE_SIZE);
}

/**
 * Validate that a category string is a known Category value.
 */
function isValidCategory(value: string): value is Category {
  return VALID_CATEGORIES.includes(value as Category);
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const category = searchParams.get("category");
  const cursor = searchParams.get("cursor");
  const limit = parseLimit(searchParams.get("limit"));

  if (!category || !isValidCategory(category)) {
    return NextResponse.json(
      { error: "Invalid or missing 'category' parameter. Must be 'crypto' or 'ai'." },
      { status: 400 },
    );
  }

  let query = supabase
    .from("articles")
    .select("*")
    .eq("category", category)
    .eq("is_published", true)
    .order("published_at", { ascending: false })
    .limit(limit + 1);

  if (cursor) {
    query = query.lt("published_at", cursor);
  }

  const { data, error } = await query;

  if (error) {
    console.error("[Articles] Query failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch articles" },
      { status: 500 },
    );
  }

  const articles = (data ?? []) as Article[];
  const hasMore = articles.length > limit;

  if (hasMore) {
    articles.pop();
  }

  const nextCursor = hasMore
    ? articles[articles.length - 1]?.published_at ?? null
    : null;

  const response: ArticlesResponse = {
    articles,
    next_cursor: nextCursor,
  };

  return NextResponse.json(response);
}
