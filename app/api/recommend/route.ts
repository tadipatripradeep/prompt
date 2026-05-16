import OpenAI from "openai";
import { getProviderConfig, readSecret } from "@/lib/provider-config";
import { buildRecommendSystemPrompt } from "@/lib/recommend-prompt";
import { resolvePicks } from "@/lib/recommendations";

export const runtime = "nodejs";
export const maxDuration = 30;

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function POST(request: Request) {
  const provider = getProviderConfig();
  if (!provider) {
    return Response.json(
      {
        error:
          "No API key loaded. Set GROQ_API_KEY or OPENAI_API_KEY in .env.local and restart the dev server.",
      },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const original =
    typeof body === "object" && body !== null && "originalPrompt" in body
      ? String((body as { originalPrompt: unknown }).originalPrompt)
      : "";
  const rewritten =
    typeof body === "object" && body !== null && "rewrittenPrompt" in body
      ? String((body as { rewrittenPrompt: unknown }).rewrittenPrompt)
      : "";

  if (!rewritten.trim()) {
    return Response.json({ error: "rewrittenPrompt is required." }, { status: 400 });
  }

  const model =
    readSecret(process.env.RECOMMEND_MODEL) ||
    readSecret(process.env.REWRITE_MODEL) ||
    provider.defaultModel;

  const openai = new OpenAI({
    apiKey: provider.apiKey,
    baseURL: provider.baseURL,
  });

  const userContent = `Original draft:\n---\n${original}\n---\n\nRewritten prompt:\n---\n${rewritten}\n---`;

  let content: string;
  try {
    const completion = await openai.chat.completions.create({
      model,
      temperature: 0.2,
      messages: [
        { role: "system", content: buildRecommendSystemPrompt() },
        { role: "user", content: userContent },
      ],
      response_format: { type: "json_object" },
    });
    content = completion.choices[0]?.message?.content ?? "";
  } catch {
    try {
      const completion = await openai.chat.completions.create({
        model,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content: `${buildRecommendSystemPrompt()}\n\nYou must output valid JSON only, no markdown.`,
          },
          { role: "user", content: userContent },
        ],
      });
      content = completion.choices[0]?.message?.content ?? "";
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "The model provider rejected the request.";
      return Response.json({ error: message }, { status: 502 });
    }
  }

  const parsed = extractJsonObject(content);
  const recommendations = resolvePicks(parsed);

  return Response.json({ recommendations }, { status: 200 });
}
