import fs from "fs";
import path from "path";

export function loadPrompt(name: string, vars: Record<string, string> = {}): string {
  const filePath = path.join(process.cwd(), "prompts", `${name}.md`);
  let template = fs.readFileSync(filePath, "utf-8");
  for (const [key, value] of Object.entries(vars)) {
    template = template.replaceAll(`{${key}}`, value);
  }
  return template;
}

export function stripCitations(text: string): string {
  return text
    .replace(/<cite[^>]*>/g, "")
    .replace(/<\/cite>/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function extractJSON(text: string): string {
  const cleaned = stripCitations(text);
  const match = cleaned.match(/```json\n?([\s\S]*?)\n?```/) || cleaned.match(/(\{[\s\S]*\})/);
  if (match) return match[1];
  return cleaned;
}

export function deepStripCitations(obj: any): any {
  if (typeof obj === "string") return stripCitations(obj);
  if (Array.isArray(obj)) return obj.map(deepStripCitations);
  if (obj && typeof obj === "object") {
    return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, deepStripCitations(v)]));
  }
  return obj;
}
