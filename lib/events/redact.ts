const SECRET_KEYS = /api[_-]?key|token|password|secret|authorization|bearer|private[_-]?key/i;
const SECRET_VALUE =
  /\b(?:sk-|ghp_|github_pat_|xox[baprs]-|AIza)[A-Za-z0-9_\-]{8,}\b/g;

export function redactText(input: string): string {
  return input
    .replace(/Bearer\s+\S+/gi, "Bearer [redacted]")
    .replace(/x-goog-api-key["\s:=]+[^\s"',}]+/gi, "x-goog-api-key=[redacted]")
    .replace(SECRET_VALUE, "[redacted]");
}

export function sanitizeProviderError(error: unknown): string {
  const raw = error instanceof Error ? error.message : typeof error === "string" ? error : "unknown";
  return redactText(raw).slice(0, 200);
}

export function redactUnknown(value: unknown, depth = 0): unknown {
  if (depth > 6) return "[truncated]";
  if (typeof value === "string") return redactText(value);
  if (Array.isArray(value)) return value.map((item) => redactUnknown(item, depth + 1));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value)) {
      out[key] = SECRET_KEYS.test(key) ? "[redacted]" : redactUnknown(nested, depth + 1);
    }
    return out;
  }
  return value;
}
