import OpenAI from "openai";
import { getProviderConfig, readSecret } from "@/lib/provider-config";
import { buildRewriteSystemPrompt } from "@/lib/rewrite-system-prompt";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const provider = getProviderConfig();
  if (!provider) {
    return Response.json(
      {
        error:
          "No API key loaded. Open .env.local next to package.json and put your secret after the equals sign, e.g. GROQ_API_KEY=gsk_... (a line like GROQ_API_KEY= with nothing after = is invalid). Do not use .env.example. Save, stop the dev server (Ctrl+C), then run npm run dev again from the same folder as package.json.",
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

  const prompt =
    typeof body === "object" && body !== null && "prompt" in body
      ? String((body as { prompt: unknown }).prompt)
      : "";

  const model = readSecret(process.env.REWRITE_MODEL) || provider.defaultModel;

  const openai = new OpenAI({
    apiKey: provider.apiKey,
    baseURL: provider.baseURL,
  });

  let stream: AsyncIterable<OpenAI.Chat.Completions.ChatCompletionChunk>;
  try {
    stream = await openai.chat.completions.create({
      model,
      messages: [
        { role: "system", content: buildRewriteSystemPrompt() },
        { role: "user", content: prompt },
      ],
      stream: true,
      temperature: 0.3,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "The model provider rejected the request.";
    return Response.json({ error: message }, { status: 502 });
  }

  const encoder = new TextEncoder();

  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          const text = chunk.choices[0]?.delta?.content ?? "";
          if (text) controller.enqueue(encoder.encode(text));
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Rewrite failed.";
        controller.enqueue(encoder.encode(`\n\n[Error] ${message}`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
