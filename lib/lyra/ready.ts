import fs from "node:fs";
import { getVaultRoot } from "@/lib/orchestra/vaultPath";
import { isModelConfigured } from "@/lib/models/gateway";
import { mcpConfigured } from "@/lib/tools/mcp";
import { ledgerDriver } from "@/lib/events/ledger";
import { mockDeviceStatus } from "@/lib/device/mock";
import type { ReadyPayload } from "./readyTypes";

export type { ReadyPayload } from "./readyTypes";

export function readReady(): ReadyPayload {
  const root = getVaultRoot();
  const brain = Boolean(root && fs.existsSync(root));
  return {
    brain,
    model: isModelConfigured(),
    voice: {
      flag: process.env.LYRA_VOICE_ENABLED === "true",
      cloudStt: Boolean(process.env.LYRA_STT_API_KEY?.trim() && process.env.LYRA_STT_PROVIDER?.trim()),
      cloudTts: Boolean(process.env.LYRA_TTS_API_KEY?.trim() && process.env.LYRA_TTS_PROVIDER?.trim()),
    },
    web: true,
    github: true,
    mcp: mcpConfigured(),
    device: mockDeviceStatus().ready,
    ledger: ledgerDriver(),
  };
}
