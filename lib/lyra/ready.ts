import fs from "node:fs";
import { getVaultRoot } from "@/lib/orchestra/vaultPath";
import { isModelConfigured, modelRouteId } from "@/lib/models/gateway";
import { probeModel } from "@/lib/models/probe";
import { mcpConfigured } from "@/lib/tools/mcp";
import { ledgerDriver } from "@/lib/events/ledger";
import type { ReadyPayload } from "./readyTypes";

export type { ReadyPayload } from "./readyTypes";

export function readVoiceFlags() {
  return {
    flag: process.env.LYRA_VOICE_ENABLED === "true",
    cloudStt: Boolean(process.env.LYRA_STT_API_KEY?.trim() && process.env.LYRA_STT_PROVIDER?.trim()),
    cloudTts: Boolean(process.env.LYRA_TTS_API_KEY?.trim() && process.env.LYRA_TTS_PROVIDER?.trim()),
  };
}

export async function readReady(): Promise<ReadyPayload> {
  const root = getVaultRoot();
  const brain = Boolean(root && fs.existsSync(root));
  const configured = isModelConfigured();
  const probe = configured ? await probeModel(8000) : { ok: false, ms: null, modelId: null };
  const modelProbe: ReadyPayload["modelProbe"] = !configured ? "unconfigured" : probe.ok ? "live" : "offline";

  return {
    brain,
    model: probe.ok,
    modelId: configured ? modelRouteId() : null,
    modelProbe,
    voice: readVoiceFlags(),
    web: process.env.BRAVE_SEARCH_API_KEY?.trim() ? "brave" : "search",
    github: process.env.GITHUB_TOKEN?.trim() || process.env.LYRA_GITHUB_TOKEN?.trim() ? "token" : "public",
    mcp: mcpConfigured(),
    device: false,
    ledger: ledgerDriver(),
  };
}
