import { getCategoryById, type CatalogTool } from "@/lib/ai-tool-catalog";

export type RecommendationPick = {
  categoryTitle: string;
  reason: string;
  tools: CatalogTool[];
};

type RawPick = {
  categoryId?: unknown;
  toolNames?: unknown;
  reason?: unknown;
};

function normalizeToolName(name: string): string {
  return name.trim().toLowerCase();
}

export function resolvePicks(raw: unknown): RecommendationPick[] {
  if (typeof raw !== "object" || raw === null || !("picks" in raw)) return [];
  const picks = (raw as { picks: unknown }).picks;
  if (!Array.isArray(picks)) return [];

  const out: RecommendationPick[] = [];

  for (const item of picks) {
    if (typeof item !== "object" || item === null) continue;
    const p = item as RawPick;
    const categoryId = typeof p.categoryId === "string" ? p.categoryId.trim() : "";
    const reason = typeof p.reason === "string" ? p.reason.trim() : "";
    if (!categoryId) continue;

    const cat = getCategoryById(categoryId);
    if (!cat) continue;

    const namesRaw = Array.isArray(p.toolNames) ? p.toolNames : [];
    const wanted = new Set(
      namesRaw.filter((n): n is string => typeof n === "string").map((n) => n.trim()),
    );
    if (wanted.size === 0) continue;

    const nameToTool = new Map<string, CatalogTool>();
    for (const t of cat.tools) {
      nameToTool.set(normalizeToolName(t.name), t);
    }

    const tools: CatalogTool[] = [];
    const seenUrl = new Set<string>();
    for (const w of wanted) {
      const tool = nameToTool.get(normalizeToolName(w));
      if (tool && !seenUrl.has(tool.url)) {
        tools.push(tool);
        seenUrl.add(tool.url);
      }
    }

    if (tools.length === 0) continue;

    out.push({
      categoryTitle: cat.title,
      reason: reason || "Fits the kind of work described in your prompt.",
      tools,
    });
  }

  return out.slice(0, 3);
}
