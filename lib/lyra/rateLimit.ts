const buckets = new Map<string, number[]>();

export function allowChat(ip: string, windowMs = 60_000, max = 30): boolean {
  const now = Date.now();
  const next = (buckets.get(ip) ?? []).filter((ts) => now - ts < windowMs);
  if (next.length >= max) {
    buckets.set(ip, next);
    return false;
  }
  next.push(now);
  buckets.set(ip, next);
  return true;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "local";
  return "local";
}
