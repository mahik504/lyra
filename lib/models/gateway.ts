import { demoReply } from "./demo";
import { sanitizeProviderError } from "@/lib/events/redact";
import { searchBrain, readPreferencesExcerpt } from "@/lib/brain/search";
import type { ChatMessage, ChatSource, PendingApproval } from "@/lib/lyra/session";
import { registerBuiltinTools } from "@/lib/tools/builtin";
import { listToolDefinitions } from "@/lib/tools/registry";
import { needsApproval } from "@/lib/tools/policy";
import { runTool } from "@/lib/tools/executor";

export function isModelConfigured(): boolean {
  return Boolean(process.env.LYRA_LLM_API_KEY?.trim() && process.env.LYRA_LLM_BASE_URL?.trim());
}

export function modelRouteId(): string {
  const named =
    process.env.LYRA_MODEL_BALANCED?.trim() ||
    process.env.LYRA_MODEL_FAST?.trim() ||
    process.env.LYRA_MODEL_REASONING?.trim();
  if (named) return named;
  const base = process.env.LYRA_LLM_BASE_URL ?? "";
  if (base.includes("generativelanguage.googleapis.com")) return "gemini-2.5-flash";
  if (base.includes("api.groq.com")) return "llama-3.3-70b-versatile";
  return "default";
}

function timeoutMs(): number {
  const raw = Number(process.env.LYRA_LLM_TIMEOUT_MS ?? "30000");
  return Number.isFinite(raw) && raw > 1000 ? raw : 30000;
}

export function buildSystemPrompt(userText: string): { system: string; sources: ChatSource[] } {
  const hits = searchBrain(userText, 3);
  const preferences = readPreferencesExcerpt(900);
  const sources: ChatSource[] = hits.map((hit) => ({ label: hit.path, path: hit.path }));
  const brainBlock =
    hits.length === 0
      ? "No Brain snippets matched this turn."
      : hits.map((hit) => `- ${hit.path}: ${hit.snippet}`).join("\n");
  const prefsBlock = preferences ? `Preferences excerpt:\n${preferences}` : "No Preferences.md in the sandbox.";
  const system = [
    "You are LYRA, a local-first operator. Never claim tools you did not use.",
    "Use tools when they help: brain_search, web_search, web_fetch, github_read, list_dir, read_file.",
    "write_file and github_write_comment need operator approval. Do not dump secrets. Do not impersonate Marvel characters.",
    "Never invent citations. If Brain snippets are empty, say so.",
    prefsBlock,
    `Ranked Brain snippets:\n${brainBlock}`,
  ].join("\n\n");
  return { system, sources };
}

interface CompleteInput {
  messages: ChatMessage[];
  userText: string;
  sessionId: string;
}

export interface CompleteResult {
  text: string;
  demo: boolean;
  sources: ChatSource[];
  pendingApproval: PendingApproval | null;
}

export async function completeTurn(input: CompleteInput): Promise<CompleteResult> {
  registerBuiltinTools();
  const { system, sources } = buildSystemPrompt(input.userText);
  if (!isModelConfigured()) {
    const extra =
      sources.length > 0
        ? `\n\nBrain (local):\n${sources.map((source) => `- ${source.path}`).join("\n")}`
        : "";
    return { text: `${demoReply(input.userText)}${extra}`, demo: true, sources, pendingApproval: null };
  }

  try {
    const result = await completeWithProvider(system, input.messages, input.sessionId);
    if (result.pendingApproval) return { ...result, demo: false, sources };
    if (!result.text.trim()) {
      return {
        text: `${demoReply(input.userText)}\n\nProvider returned empty. DEMO failover.`,
        demo: true,
        sources,
        pendingApproval: null,
      };
    }
    return { text: result.text, demo: false, sources, pendingApproval: null };
  } catch (error) {
    const hint = sanitizeProviderError(error);
    return {
      text: `${demoReply(input.userText)}\n\nProvider failed (${hint}). This is DEMO failover, not a live completion.`,
      demo: true,
      sources,
      pendingApproval: null,
    };
  }
}

async function completeWithProvider(
  system: string,
  messages: ChatMessage[],
  sessionId: string,
): Promise<{ text: string; pendingApproval: PendingApproval | null }> {
  const baseURL = process.env.LYRA_LLM_BASE_URL!.replace(/\/$/, "");
  const apiKey = process.env.LYRA_LLM_API_KEY!;
  const model = modelRouteId();
  const mapped = messages.map((message) => ({
    role: message.role === "lyra" ? ("assistant" as const) : ("user" as const),
    content: message.text,
  }));

  try {
    const { generateText, tool, stepCountIs } = await import("ai");
    const { createOpenAICompatible } = await import("@ai-sdk/openai-compatible");
    const google = baseURL.includes("generativelanguage.googleapis.com");
    const provider = createOpenAICompatible({
      name: "lyra",
      apiKey,
      baseURL,
      headers: google ? { "x-goog-api-key": apiKey } : undefined,
    });

    const sdkTools: Record<string, unknown> = {};
    for (const def of listToolDefinitions()) {
      const gated = needsApproval(def.risk);
      sdkTools[def.name] = (tool as (args: Record<string, unknown>) => unknown)({
        description: def.description,
        inputSchema: def.inputSchema,
        ...(gated
          ? {}
          : {
              execute: async (input: unknown) => {
                const run = await runTool(def.name, input, sessionId, true);
                if (!run.ok) return { error: run.error ?? "tool-failed" };
                return run.result ?? null;
              },
            }),
      });
    }

    const result = await (generateText as unknown as (args: Record<string, unknown>) => Promise<{
      text: string;
      toolCalls?: Array<{ toolName?: string; input?: unknown }>;
    }>)({
      model: provider.chatModel(model),
      system,
      messages: mapped,
      tools: sdkTools,
      stopWhen: stepCountIs(4),
      abortSignal: AbortSignal.timeout(timeoutMs()),
    });

    for (const call of result.toolCalls ?? []) {
      const name = (call as { toolName?: string; tool?: string }).toolName ?? (call as { tool?: string }).tool;
      const input = (call as { input?: unknown }).input;
      if (!name) continue;
      if (!needsApproval(listToolDefinitions().find((row) => row.name === name)?.risk ?? "low")) continue;
      const run = await runTool(name, input ?? {}, sessionId);
      if (run.pending) return { text: result.text || `Action ${name} needs approval.`, pendingApproval: run.pending };
    }

    return { text: result.text, pendingApproval: null };
  } catch (error) {
    const hint = sanitizeProviderError(error);
    const google = baseURL.includes("generativelanguage.googleapis.com");
    const headers: Record<string, string> = {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`,
    };
    if (google) headers["x-goog-api-key"] = apiKey;
    const res = await fetch(`${baseURL}/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: system }, ...mapped],
      }),
      signal: AbortSignal.timeout(timeoutMs()),
    });
    if (!res.ok) {
      const body = sanitizeProviderError(await res.text());
      throw new Error(`provider-http-${res.status}:${body || hint}`);
    }
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = json.choices?.[0]?.message?.content;
    if (!text) throw new Error("provider-empty");
    return { text, pendingApproval: null };
  }
}
