import { loadEnvConfig } from "@next/env";

const GROQ_BASE = "https://api.groq.com/openai/v1";

let didLoadEnv = false;

/** Ensures `.env`, `.env.local`, etc. are merged into `process.env` (helps some dev setups). */
function ensureEnvLoaded(): void {
  if (didLoadEnv) return;
  didLoadEnv = true;
  loadEnvConfig(process.cwd());
}

/** Trim and remove one pair of surrounding quotes (common .env paste mistake). */
export function readSecret(raw: string | undefined): string | undefined {
  if (raw == null) return undefined;
  let s = raw.trim();
  if (
    (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
    (s.startsWith("'") && s.endsWith("'") && s.length >= 2)
  ) {
    s = s.slice(1, -1).trim();
  }
  return s.length > 0 ? s : undefined;
}

function looksLikeGroqKey(key: string): boolean {
  return key.startsWith("gsk_");
}

export type ProviderConfig = {
  apiKey: string;
  baseURL: string | undefined;
  defaultModel: string;
};

/**
 * OPENAI_API_KEY: default OpenAI API host (unless key looks like Groq or OPENAI_BASE_URL is set).
 * GROQ_API_KEY: Groq OpenAI-compatible host (unless OPENAI_BASE_URL overrides).
 * OPENAI_BASE_URL: optional; use with any OpenAI-compatible provider.
 */
export function getProviderConfig(): ProviderConfig | null {
  ensureEnvLoaded();
  const openaiKey = readSecret(process.env.OPENAI_API_KEY);
  const groqKey = readSecret(process.env.GROQ_API_KEY);
  const customBase = readSecret(process.env.OPENAI_BASE_URL);

  if (openaiKey) {
    const useGroqHost = looksLikeGroqKey(openaiKey) && !customBase;
    return {
      apiKey: openaiKey,
      baseURL: customBase || (useGroqHost ? GROQ_BASE : undefined),
      defaultModel: useGroqHost ? "llama-3.3-70b-versatile" : "gpt-4o-mini",
    };
  }

  if (groqKey) {
    return {
      apiKey: groqKey,
      baseURL: customBase || GROQ_BASE,
      defaultModel: "llama-3.3-70b-versatile",
    };
  }

  return null;
}
