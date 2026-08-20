import type { ChatSource } from "./session";

export function collectSources(value: unknown, bag: ChatSource[]): void {
  if (!value) return;
  if (Array.isArray(value)) {
    value.forEach((item) => collectSources(item, bag));
    return;
  }
  if (typeof value !== "object") return;
  const rec = value as Record<string, unknown>;
  if (typeof rec.url === "string" && /^https?:\/\//i.test(rec.url)) {
    bag.push({ label: String(rec.title ?? rec.label ?? rec.url), url: rec.url });
  }
  if (typeof rec.path === "string" && rec.path.length > 0 && rec.path.length < 500) {
    bag.push({ label: rec.path, path: rec.path });
  }
  if (typeof rec.html_url === "string") {
    bag.push({ label: String(rec.full_name ?? rec.path ?? rec.html_url), url: String(rec.html_url) });
  }
  if (Array.isArray(rec.results)) collectSources(rec.results, bag);
  if (Array.isArray(rec.hits)) collectSources(rec.hits, bag);
}

export function dedupeSources(sources: ChatSource[]): ChatSource[] {
  const seen = new Set<string>();
  const out: ChatSource[] = [];
  for (const source of sources) {
    const key = source.url ?? source.path ?? source.label;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(source);
  }
  return out;
}
