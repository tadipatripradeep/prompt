"use client";

import { useCallback, useMemo, useRef, useState } from "react";

type CatalogTool = { name: string; url: string };

type RecommendationPick = {
  categoryTitle: string;
  reason: string;
  tools: CatalogTool[];
};

export function PromptRewriter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendationPick[] | null>(null);
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const charCount = useMemo(() => input.length, [input]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const fetchRecommendations = useCallback(async (originalPrompt: string, rewritten: string) => {
    setRecLoading(true);
    setRecError(null);
    setRecommendations(null);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalPrompt,
          rewrittenPrompt: rewritten,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRecError(typeof data?.error === "string" ? data.error : `Recommendations failed (${res.status})`);
        return;
      }
      const recs = data?.recommendations;
      setRecommendations(Array.isArray(recs) ? recs : []);
    } catch (e) {
      setRecError(e instanceof Error ? e.message : "Could not load tool suggestions.");
    } finally {
      setRecLoading(false);
    }
  }, []);

  const rewrite = useCallback(async () => {
    stop();
    setError(null);
    setCopied(false);
    setOutput("");
    setRecommendations(null);
    setRecError(null);
    setRecLoading(false);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const msg =
          typeof data?.error === "string" ? data.error : `Request failed (${res.status})`;
        setError(msg);
        return;
      }

      if (!res.body) {
        setError("No response body.");
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setOutput(accumulated);
      }
      accumulated += decoder.decode();
      if (accumulated) setOutput(accumulated);

      const finalText = accumulated.trim();
      const streamError = finalText.includes("\n\n[Error]");
      if (finalText && !streamError) {
        void fetchRecommendations(input, finalText);
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }, [input, stop, fetchRecommendations]);

  const copyOutput = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy to clipboard.");
    }
  }, [output]);

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex flex-1 flex-col gap-6 lg:flex-row lg:gap-8">
        <section className="flex min-h-[320px] flex-1 flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xl shadow-black/20 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-[var(--text)]">Your draft</h2>
            <span className="text-xs tabular-nums text-[var(--muted)]">{charCount} characters</span>
          </div>
          <label htmlFor="draft" className="sr-only">
            Draft prompt
          </label>
          <textarea
            id="draft"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste a rough prompt—typos, rambling, and bullet fragments are fine. We keep your meaning and tighten the rest."
            className="min-h-[220px] flex-1 resize-y rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm leading-relaxed text-[var(--text)] outline-none ring-cyan-400/30 transition placeholder:text-[var(--muted)] focus:border-cyan-500/50 focus:ring-2"
            spellCheck
          />
          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            {loading && (
              <button
                type="button"
                onClick={stop}
                className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
              >
                Stop
              </button>
            )}
            <button
              type="button"
              onClick={rewrite}
              disabled={loading}
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 text-sm font-semibold text-[var(--bg)] shadow-lg shadow-cyan-500/10 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span
                    className="size-4 animate-spin rounded-full border-2 border-[var(--bg)] border-t-transparent"
                    aria-hidden
                  />
                  Rewriting…
                </span>
              ) : (
                "Rewrite prompt"
              )}
            </button>
          </div>
        </section>

        <section className="flex min-h-[320px] flex-1 flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xl shadow-black/20 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-[var(--text)]">Rewritten</h2>
            <button
              type="button"
              onClick={copyOutput}
              disabled={!output}
              className="rounded-lg border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <div
            className="min-h-[220px] flex-1 overflow-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 font-mono text-sm leading-relaxed text-[var(--text)]"
            aria-live="polite"
          >
            {error ? (
              <p className="text-red-400/90">{error}</p>
            ) : output ? (
              <pre className="whitespace-pre-wrap break-words font-[family-name:var(--font-geist-mono)]">
                {output}
              </pre>
            ) : (
              <p className="text-[var(--muted)]">
                {loading
                  ? "Streaming your improved prompt…"
                  : "Your polished prompt will appear here with streaming updates."}
              </p>
            )}
          </div>
        </section>
      </div>

      <section
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xl shadow-black/20 sm:p-6"
        aria-labelledby="tools-heading"
      >
        <h2 id="tools-heading" className="text-sm font-semibold text-[var(--text)]">
          Which AI tools fit this prompt?
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
          After each rewrite we suggest categories and tools from a fixed link list. Links open in a new tab.
        </p>

        <div className="mt-4 min-h-[3rem]">
          {recLoading && (
            <p className="flex items-center gap-2 text-sm text-[var(--muted)]">
              <span
                className="inline-block size-4 animate-spin rounded-full border-2 border-cyan-400/40 border-t-cyan-400"
                aria-hidden
              />
              Matching your prompt to tools…
            </p>
          )}
          {recError && <p className="text-sm text-red-400/90">{recError}</p>}
          {!recLoading && !recError && recommendations && recommendations.length === 0 && output && !loading && (
            <p className="text-sm text-[var(--muted)]">No specific tool matches were returned—try a clearer task description.</p>
          )}
          {!recLoading && !recError && recommendations && recommendations.length > 0 && (
            <ul className="space-y-5">
              {recommendations.map((block, i) => (
                <li key={`${block.categoryTitle}-${i}`} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-cyan-400/90">
                    {block.categoryTitle}
                  </p>
                  <p className="mt-1 text-sm text-[var(--muted)]">{block.reason}</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {block.tools.map((t) => (
                      <li key={t.url}>
                        <a
                          href={t.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] transition hover:border-cyan-500/40 hover:text-cyan-200"
                        >
                          {t.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
          {!recLoading && !recError && recommendations === null && !output && (
            <p className="text-sm text-[var(--muted)]">Run a rewrite to see tailored tool suggestions here.</p>
          )}
        </div>
      </section>
    </div>
  );
}
