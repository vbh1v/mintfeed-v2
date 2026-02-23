import type { ArticlesResponse } from "@mintfeed/shared";

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

/**
 * Fetch a page of articles by category, with optional cursor-based pagination.
 */
export async function fetchArticles(
  category: string,
  cursor?: string,
): Promise<ArticlesResponse> {
  const params = new URLSearchParams({ category });
  if (cursor) {
    params.set("cursor", cursor);
  }

  const response = await fetch(
    `${API_BASE_URL}/api/articles?${params.toString()}`,
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch articles: ${response.status}`);
  }

  return response.json() as Promise<ArticlesResponse>;
}
