import { getVaultRoot } from "@/lib/orchestra/vaultPath";
import { diskRoot } from "@/lib/disk/guard";
import { ledgerDriver, listEvents } from "@/lib/events/ledger";
import { mcpConfigured } from "@/lib/tools/mcp";
import { registerBuiltinTools } from "@/lib/tools/builtin";
import { listTools } from "@/lib/tools/registry";
import { isModelConfigured, modelRouteId } from "@/lib/models/gateway";
import { probeModel } from "@/lib/models/probe";

function maskUrl(raw?: string | null): string | null {
  if (!raw?.trim()) return null;
  try {
    const url = new URL(raw);
    return `${url.protocol}//${url.host}`;
  } catch {
    return "(set)";
  }
}

export async function readSettings() {
  registerBuiltinTools();
  const vault = getVaultRoot();
  const probe = isModelConfigured() ? await probeModel(8000) : { ok: false, ms: null, modelId: null };
  const tools = listTools();
  const events = listEvents(30).map((event) => ({
    ts: event.ts,
    type: event.type,
    sessionId: event.sessionId,
  }));

  return {
    llm: {
      baseUrl: maskUrl(process.env.LYRA_LLM_BASE_URL),
      keyPresent: Boolean(process.env.LYRA_LLM_API_KEY?.trim()),
      modelId: isModelConfigured() ? modelRouteId() : null,
      probe: !isModelConfigured() ? "unconfigured" : probe.ok ? "live" : "offline",
      pingMs: probe.ms,
    },
    vault: {
      set: Boolean(vault),
      path: vault,
    },
    disk: {
      root: diskRoot(),
      note: "C: reads with a denylist (Windows, secrets, browser profiles). Writes need confirm. Not a shell.",
    },
    mcp: {
      configured: mcpConfigured(),
      url: maskUrl(process.env.LYRA_MCP_HTTP_URL),
    },
    github: {
      tokenPresent: Boolean(process.env.GITHUB_TOKEN?.trim() || process.env.LYRA_GITHUB_TOKEN?.trim()),
    },
    brave: {
      present: Boolean(process.env.BRAVE_SEARCH_API_KEY?.trim()),
    },
    ledger: {
      driver: ledgerDriver(),
      events,
    },
    tools: {
      count: tools.length,
      names: tools.map((tool) => tool.name),
    },
    voice: {
      engine: "browser",
      pick: "female",
    },
    deviceLink: { status: "unavailable" as const, note: "Phone ↔ laptop pairing is a later pass. Chrome is ready." },
    spotify: { status: "unavailable" as const, note: "No OAuth this pass. YouTube watch embeds when a real video URL exists." },
    osAlarm: { status: "unavailable" as const, note: "Local Windows alarms are not in Prototype 1." },
  };
}
