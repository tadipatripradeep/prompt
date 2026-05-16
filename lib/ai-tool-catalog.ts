export type CatalogTool = { name: string; url: string };

export type CatalogCategory = {
  id: string;
  title: string;
  tools: CatalogTool[];
};

/** Curated links only — recommendations must resolve to this catalog on the server. */
export const AI_TOOL_CATEGORIES: CatalogCategory[] = [
  {
    id: "general-ai-chat",
    title: "General AI Chat & Prompting",
    tools: [
      { name: "ChatGPT", url: "https://chatgpt.com" },
      { name: "Gemini", url: "https://gemini.google.com" },
      { name: "Claude", url: "https://claude.ai" },
      { name: "Groq", url: "https://console.groq.com" },
    ],
  },
  {
    id: "full-stack-app-builders",
    title: "Full Stack AI App Builders",
    tools: [
      { name: "Replit", url: "https://replit.com" },
      { name: "Cursor", url: "https://cursor.com" },
      { name: "Bolt", url: "https://bolt.new" },
      { name: "Lovable", url: "https://lovable.dev" },
      { name: "V0", url: "https://v0.dev" },
    ],
  },
  {
    id: "frontend-ui",
    title: "Frontend & UI Generation",
    tools: [
      { name: "V0 by Vercel", url: "https://v0.dev" },
      { name: "Lovable", url: "https://lovable.dev" },
      { name: "Bolt", url: "https://bolt.new" },
      { name: "Figma AI", url: "https://figma.com" },
      { name: "Uizard", url: "https://uizard.io" },
    ],
  },
  {
    id: "backend-api",
    title: "Backend & API Development",
    tools: [
      { name: "Replit", url: "https://replit.com" },
      { name: "Supabase", url: "https://supabase.com" },
      { name: "Firebase", url: "https://firebase.google.com" },
      { name: "Postman AI", url: "https://postman.com" },
    ],
  },
  {
    id: "coding-assistants",
    title: "Coding Assistants",
    tools: [
      { name: "Cursor", url: "https://cursor.com" },
      { name: "GitHub Copilot", url: "https://github.com/features/copilot" },
      { name: "Claude Code", url: "https://claude.ai" },
      { name: "Windsurf", url: "https://windsurf.com" },
    ],
  },
  {
    id: "image-generation",
    title: "Image Generation",
    tools: [
      { name: "Midjourney", url: "https://midjourney.com" },
      { name: "Leonardo AI", url: "https://leonardo.ai" },
      { name: "Adobe Firefly", url: "https://firefly.adobe.com" },
      { name: "DALL·E", url: "https://openai.com" },
    ],
  },
  {
    id: "resume-writing",
    title: "Resume & Writing",
    tools: [
      { name: "ChatGPT", url: "https://chatgpt.com" },
      { name: "Gemini", url: "https://gemini.google.com" },
      { name: "Grammarly", url: "https://grammarly.com" },
      { name: "Notion AI", url: "https://notion.so" },
    ],
  },
  {
    id: "aptitude-learning",
    title: "Aptitude & Learning",
    tools: [
      { name: "ChatGPT", url: "https://chatgpt.com" },
      { name: "Gemini", url: "https://gemini.google.com" },
      { name: "Khanmigo", url: "https://khanacademy.org" },
      { name: "Quizlet AI", url: "https://quizlet.com" },
    ],
  },
];

const byId = new Map(AI_TOOL_CATEGORIES.map((c) => [c.id, c]));

export function getCategoryById(id: string): CatalogCategory | undefined {
  return byId.get(id);
}
