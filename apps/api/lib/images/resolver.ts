import * as cheerio from "cheerio";
import type { Category } from "@mintfeed/shared";

const OG_IMAGE_FETCH_TIMEOUT_MS = 5_000;

const PLACEHOLDER_URLS: Record<Category, string> = {
  crypto: "https://placehold.co/800x600/1a1a2e/00d4aa?text=Crypto",
  ai: "https://placehold.co/800x600/1a1a2e/7b61ff?text=AI",
};

/**
 * Check whether a string is a syntactically valid absolute URL.
 */
function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Fetch a page and extract its og:image meta tag value.
 * Returns null if the page cannot be fetched or has no og:image.
 */
async function fetchOgImage(articleUrl: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      OG_IMAGE_FETCH_TIMEOUT_MS,
    );

    const response = await fetch(articleUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": "MintFeed-Bot/1.0",
      },
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return null;
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const ogImage =
      $('meta[property="og:image"]').attr("content") ??
      $('meta[name="og:image"]').attr("content") ??
      null;

    return ogImage && isValidUrl(ogImage) ? ogImage : null;
  } catch (error) {
    console.error(`[Image] Failed to fetch og:image from: ${articleUrl}`, error);
    return null;
  }
}

/**
 * Resolve the best image URL for an article using a 3-tier chain:
 *   1. RSS-provided image (if valid URL)
 *   2. og:image scraped from the article page
 *   3. Category-based placeholder
 */
export async function resolveImageUrl(
  rssImageUrl: string | undefined,
  articleUrl: string,
  category: Category,
): Promise<string> {
  if (rssImageUrl && isValidUrl(rssImageUrl)) {
    return rssImageUrl;
  }

  const ogImage = await fetchOgImage(articleUrl);
  if (ogImage) {
    return ogImage;
  }

  return PLACEHOLDER_URLS[category];
}
