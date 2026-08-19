import fs from "node:fs";
import {
  assertSearchable,
  getVaultRoot,
  listSearchableMarkdown,
  resolveInsideVault,
} from "@/lib/orchestra/vaultPath";

export interface BrainHit {
  path: string;
  snippet: string;
  score: number;
}

function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .map((part) => part.trim())
    .filter((part) => part.length > 1)
    .slice(0, 8);
}

export function searchBrain(query: string, limit = 5): BrainHit[] {
  const root = getVaultRoot();
  if (!root || !fs.existsSync(root)) return [];
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  const hits: BrainHit[] = [];
  for (const relative of listSearchableMarkdown(root)) {
    let text = "";
    try {
      assertSearchable(relative);
      text = fs.readFileSync(resolveInsideVault(root, relative), "utf8");
    } catch {
      continue;
    }
    const lower = text.toLowerCase();
    let score = 0;
    for (const token of tokens) {
      if (lower.includes(token)) score += 1;
    }
    if (score === 0) continue;
    const idx = lower.indexOf(tokens[0] ?? "");
    const start = Math.max(0, idx - 80);
    const snippet = text.slice(start, start + 220).replace(/\s+/g, " ").trim();
    hits.push({ path: relative, snippet, score });
  }

  hits.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path));
  return hits.slice(0, limit);
}

export function readPreferencesExcerpt(maxChars = 1200): string | null {
  const root = getVaultRoot();
  if (!root) return null;
  try {
    const relative = assertSearchable("Preferences.md");
    const text = fs.readFileSync(resolveInsideVault(root, relative), "utf8");
    return text.slice(0, maxChars);
  } catch {
    return null;
  }
}
