import { getTool, requireTool } from "./registry";
import { needsApproval } from "./policy";
import { appendEvent, putPending } from "@/lib/events/ledger";
import { newMessageId, type PendingApproval, type ToolRisk } from "@/lib/lyra/session";
import { redactUnknown } from "@/lib/events/redact";

export interface ToolRunResult {
  ok: boolean;
  result?: unknown;
  pending?: PendingApproval;
  error?: string;
}

export async function runTool(
  name: string,
  input: unknown,
  sessionId: string,
  approved = false,
): Promise<ToolRunResult> {
  const tool = getTool(name);
  if (!tool) return { ok: false, error: "unknown-tool" };

  if (needsApproval(tool.risk) && !approved) {
    const pending: PendingApproval = {
      id: newMessageId("appr"),
      kind: "tool",
      title: tool.name,
      preview: JSON.stringify(redactUnknown(input), null, 2).slice(0, 800),
      risk: tool.risk as ToolRisk,
      tool: tool.name,
      input,
    };
    putPending({
      id: pending.id,
      kind: "tool",
      createdAt: Date.now(),
      sessionId,
      body: { name, input },
    });
    appendEvent({ type: "tool.proposed", sessionId, payload: { name, risk: tool.risk } });
    return { ok: false, pending };
  }

  try {
    const parsed = tool.inputSchema.parse(input);
    const result = await tool.execute(parsed);
    appendEvent({ type: "tool.ok", sessionId, payload: { name } });
    return { ok: true, result };
  } catch (error) {
    const message = error instanceof Error ? error.message : "tool-failed";
    appendEvent({ type: "tool.error", sessionId, payload: { name, error: message } });
    return { ok: false, error: message };
  }
}

export async function executeApproved(id: string, sessionId: string): Promise<ToolRunResult> {
  const { takePending } = await import("@/lib/events/ledger");
  const pending = takePending(id);
  if (!pending || pending.kind !== "tool") return { ok: false, error: "not-found" };
  const body = pending.body as { name: string; input: unknown };
  requireTool(body.name);
  return runTool(body.name, body.input, sessionId, true);
}
