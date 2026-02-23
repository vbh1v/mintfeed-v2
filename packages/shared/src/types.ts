export type Category = "crypto" | "ai";

export interface Source {
  id: string;
  name: string;
  rss_url: string;
  category: Category;
  favicon_url: string | null;
  is_active: boolean;
  last_fetched_at: string | null;
  created_at: string;
}

export interface Article {
  id: string;
  original_url: string;
  original_title: string;
  title: string;
  summary: string;
  image_url: string | null;
  category: Category;
  source_id: string;
  source_name: string;
  published_at: string;
  created_at: string;
  is_published: boolean;
}

export interface ArticlesResponse {
  articles: Article[];
  next_cursor: string | null;
}
