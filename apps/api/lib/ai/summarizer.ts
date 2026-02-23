import Anthropic from "@anthropic-ai/sdk";

const HAIKU_MODEL = "claude-haiku-4-5-20251001";
const MAX_TITLE_LENGTH = 80;
const SUMMARY_WORD_COUNT = 60;
const MAX_CONTENT_LENGTH = 4_000;

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are a news editor for a crypto/AI news app called MintFeed.
Given an article title and content, produce:
1. A click-bait style title (max ${MAX_TITLE_LENGTH} characters)
2. A concise summary (exactly ${SUMMARY_WORD_COUNT} words)

Respond ONLY with valid JSON in this exact format:
{"title": "...", "summary": "..."}`;

interface SummaryResult {
  title: string;
  summary: string;
}

/**
 * Truncate content to avoid sending excessively long text to the model.
 */
function truncateContent(content: string): string {
  if (content.length <= MAX_CONTENT_LENGTH) {
    return content;
  }
  return content.slice(0, MAX_CONTENT_LENGTH) + "...";
}

/**
 * Summarize an article using Claude Haiku.
 * Returns a rewritten click-bait title and a concise summary.
 */
export async function summarizeArticle(
  title: string,
  content: string,
): Promise<SummaryResult> {
  const truncatedContent = truncateContent(content);

  const message = await anthropic.messages.create({
    model: HAIKU_MODEL,
    max_tokens: 256,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Title: ${title}\n\nContent: ${truncatedContent}`,
      },
    ],
  });

  const responseText =
    message.content[0].type === "text" ? message.content[0].text : "";

  let parsed: SummaryResult;
  try {
    parsed = JSON.parse(responseText);
  } catch {
    // Fallback if model returns malformed JSON
    return { title: title.slice(0, MAX_TITLE_LENGTH), summary: content.slice(0, 300) };
  }

  return {
    title: parsed.title.slice(0, MAX_TITLE_LENGTH),
    summary: parsed.summary,
  };
}
