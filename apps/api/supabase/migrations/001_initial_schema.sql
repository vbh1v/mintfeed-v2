-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Sources: RSS feed registry
CREATE TABLE sources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  rss_url TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('ai', 'crypto')),
  favicon_url TEXT,
  is_active BOOLEAN DEFAULT true,
  last_fetched_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Articles: AI-summarized news
CREATE TABLE articles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  original_url TEXT NOT NULL UNIQUE,
  original_title TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  image_url TEXT,
  category TEXT NOT NULL CHECK (category IN ('ai', 'crypto')),
  source_id UUID NOT NULL REFERENCES sources(id),
  source_name TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  is_published BOOLEAN DEFAULT true
);

-- Composite index for feed queries (category + published_at DESC, only published)
CREATE INDEX idx_articles_category_published
  ON articles (category, published_at DESC) WHERE is_published = true;

-- Seed RSS sources
INSERT INTO sources (name, rss_url, category) VALUES
  ('CoinDesk', 'https://www.coindesk.com/arc/outboundfeeds/rss/', 'crypto'),
  ('CoinTelegraph', 'https://cointelegraph.com/rss', 'crypto'),
  ('The Block', 'https://www.theblock.co/rss.xml', 'crypto'),
  ('Decrypt', 'https://decrypt.co/feed', 'crypto'),
  ('CryptoSlate', 'https://cryptoslate.com/feed/', 'crypto'),
  ('TechCrunch AI', 'https://techcrunch.com/category/artificial-intelligence/feed/', 'ai'),
  ('VentureBeat', 'https://venturebeat.com/category/ai/feed/', 'ai'),
  ('The Verge AI', 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml', 'ai'),
  ('Ars Technica', 'https://feeds.arstechnica.com/arstechnica/technology-lab', 'ai'),
  ('MIT Tech Review', 'https://www.technologyreview.com/feed/', 'ai');
