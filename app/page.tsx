import { PromptRewriter } from "@/components/PromptRewriter";

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--bg)]">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <header className="mb-10 text-center sm:mb-12">
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-[var(--muted)]">
            AI Prompt Rewriter
          </p>
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
            Turn rough ideas into{" "}
            <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
              precise prompts
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-[var(--muted)] sm:text-base">
            Grammar fixes, clearer structure, and AI-friendly wording—while keeping your
            original meaning. Below each rewrite you get tool suggestions with your curated links.
          </p>
        </header>
        <PromptRewriter />
        <footer className="mt-auto pt-16 text-center text-xs text-[var(--muted)]">
          Put secrets in{" "}
          <code className="rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px]">.env.local</code>
          :{" "}
          <code className="rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] text-cyan-300/90">
            GROQ_API_KEY
          </code>{" "}
          or{" "}
          <code className="rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] text-cyan-300/90">
            OPENAI_API_KEY
          </code>
          . Restart the dev server after editing.
        </footer>
      </div>
    </main>
  );
}
