import { AI_TOOL_CATEGORIES } from "@/lib/ai-tool-catalog";

const CATALOG_JSON = JSON.stringify(
  AI_TOOL_CATEGORIES.map((c) => ({
    id: c.id,
    title: c.title,
    tools: c.tools.map((t) => t.name),
  })),
  null,
  2,
);

export function buildRecommendSystemPrompt(): string {
  return `You recommend AI tools for a user's task based on their original draft prompt and the rewritten version.

Catalog (use ONLY these category ids and tool names exactly as written):
${CATALOG_JSON}

Return a single JSON object with this exact shape (no markdown, no code fences):
{
  "picks": [
    {
      "categoryId": "<one id from catalog>",
      "toolNames": ["<0-4 names from that category only>"],
      "reason": "<one short sentence why this category fits>"
    }
  ]
}

Rules:
- Choose 1 to 3 categories that best match the user's intent (coding, UI, images, writing, learning, general chat, etc.).
- Within each pick, toolNames must be a subset of that category's tools; prefer 2–4 tools when several fit.
- Do not invent categories, ids, tools, or URLs.
- If the prompt is empty or nonsense, return {"picks":[]}.`;
}
