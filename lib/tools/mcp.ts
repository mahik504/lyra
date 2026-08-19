import { z } from "zod";
import { registerTool } from "./registry";

const MCP_NAME = /^[a-z0-9][a-z0-9_-]{0,40}$/i;

export function mcpConfigured(): boolean {
  return Boolean(process.env.LYRA_MCP_HTTP_URL?.trim());
}

export async function registerMcpTools(): Promise<{ ok: boolean; names: string[] }> {
  const url = process.env.LYRA_MCP_HTTP_URL?.trim();
  if (!url) return { ok: false, names: [] };

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { ok: false, names: [] };
    }
    const { createMCPClient } = await import("@ai-sdk/mcp");
    const client = await createMCPClient({
      transport: { type: "http", url: parsed.toString() },
    });
    try {
      const remote = await client.tools();
      const names: string[] = [];
      for (const [name, spec] of Object.entries(remote as Record<string, { description?: string; inputSchema?: unknown }>)) {
        if (!MCP_NAME.test(name)) continue;
        const toolName = `mcp_${name}`.slice(0, 48);
        names.push(toolName);
        registerTool({
          name: toolName,
          description: spec.description ?? `MCP tool ${name}`,
          risk: "medium",
          inputSchema: z.record(z.string(), z.unknown()),
          execute: async () => {
            throw new Error("mcp-execute-via-approval");
          },
        });
      }
      return { ok: names.length > 0, names };
    } finally {
      await client.close();
    }
  } catch {
    return { ok: false, names: [] };
  }
}
