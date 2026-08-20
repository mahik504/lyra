import { isModelConfigured, modelRouteId } from "./gateway";

export interface ModelProbe {
  ok: boolean;
  ms: number | null;
  modelId: string | null;
}

let lastProbe: { at: number; value: ModelProbe } | null = null;

export async function probeModel(timeoutMs = 8000): Promise<ModelProbe> {
  const modelId = isModelConfigured() ? modelRouteId() : null;
  if (!isModelConfigured()) return { ok: false, ms: null, modelId };
  if (lastProbe && Date.now() - lastProbe.at < 20_000) return lastProbe.value;

  const base = process.env.LYRA_LLM_BASE_URL!.replace(/\/$/, "");
  const key = process.env.LYRA_LLM_API_KEY!;
  const google = base.includes("generativelanguage.googleapis.com");
  const headers: Record<string, string> = { authorization: `Bearer ${key}` };
  if (google) headers["x-goog-api-key"] = key;

  const started = Date.now();
  try {
    const res = await fetch(`${base}/models`, {
      method: "GET",
      headers,
      signal: AbortSignal.timeout(timeoutMs),
    });
    const ms = Date.now() - started;
    try {
      await res.body?.cancel();
    } catch {
      // headers are enough; the OmniRoute catalog is huge
    }
    const value: ModelProbe =
      res.status === 401 || res.status === 403
        ? { ok: false, ms, modelId }
        : res.ok || res.status === 404 || res.status === 405
          ? { ok: true, ms, modelId }
          : { ok: false, ms, modelId };
    lastProbe = { at: Date.now(), value };
    return value;
  } catch {
    const value = { ok: false, ms: null, modelId };
    lastProbe = { at: Date.now(), value };
    return value;
  }
}
