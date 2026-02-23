import Parser from "rss-parser";

const FEED_TIMEOUT_MS = 10_000;

interface FeedItem {
  title: string;
  link: string;
  content: string;
  contentSnippet: string;
  pubDate: string;
  image: string | null;
}

type CustomFeedItem = {
  title?: string;
  link?: string;
  content?: string;
  contentSnippet?: string;
  pubDate?: string;
  enclosure?: { url?: string };
  "media:content"?: { $?: { url?: string } };
  "media:thumbnail"?: { $?: { url?: string } };
};

const parser = new Parser<Record<string, unknown>, CustomFeedItem>({
  timeout: FEED_TIMEOUT_MS,
  customFields: {
    item: [
      ["media:content", "media:content"],
      ["media:thumbnail", "media:thumbnail"],
    ],
  },
});

/**
 * Extract the best available image URL from an RSS item.
 * Checks enclosure, media:content, and media:thumbnail in order.
 */
function extractImage(item: CustomFeedItem): string | null {
  if (item.enclosure?.url) {
    return item.enclosure.url;
  }
  if (item["media:content"]?.$?.url) {
    return item["media:content"].$.url;
  }
  if (item["media:thumbnail"]?.$?.url) {
    return item["media:thumbnail"].$.url;
  }
  return null;
}

/**
 * Fetch and parse an RSS feed, returning normalized items.
 * Returns an empty array on any failure.
 */
export async function fetchFeedItems(rssUrl: string): Promise<FeedItem[]> {
  try {
    const feed = await parser.parseURL(rssUrl);

    return feed.items.map((item) => ({
      title: item.title ?? "",
      link: item.link ?? "",
      content: item.content ?? item.contentSnippet ?? "",
      contentSnippet: item.contentSnippet ?? "",
      pubDate: item.pubDate ?? new Date().toISOString(),
      image: extractImage(item),
    }));
  } catch (error) {
    console.error(`[RSS] Failed to fetch feed: ${rssUrl}`, error);
    return [];
  }
}
