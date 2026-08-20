import { demoReply } from "./demo";
import { sanitizeProviderError } from "@/lib/events/redact";
import { searchBrain, readPreferencesExcerpt } from "@/lib/brain/search";
import type { ChatMessage, ChatSource, OperatorMode, PendingApproval } from "@/lib/lyra/session";
import { registerBuiltinTools } from "@/lib/tools/builtin";
import { listToolDefinitions } from "@/lib/tools/registry";
import { needsApproval } from "@/lib/tools/policy";
import { runTool } from "@/lib/tools/executor";
import { splitSpoken } from "@/lib/lyra/spoken";
import { collectSources, dedupeSources } from "@/lib/lyra/sources";
import { findYoutubeUrl } from "@/lib/media/youtube";

const DAILY_TOOLS = new Set(["brain_search", "web_search", "web_fetch", "calc"]);
const SPEAK_RULE =
  "After the full chat answer, emit one final line exactly: SPEAK: <≤28 words>. That line is spoken aloud. Never copy the long answer into SPEAK.";

export function isModelConfigured(): boolean {
  return Boolean(process.env.LYRA_LLM_API_KEY?.trim() && process.env.LYRA_LLM_BASE_URL?.trim());
}

function fallbackModelId(env: NodeJS.Dict<string> = process.env): string {
  const base = env.LYRA_LLM_BASE_URL ?? "";
  if (base.includes("generativelanguage.googleapis.com")) return "gemini-2.5-flash";
  if (base.includes("api.groq.com")) return "llama-3.3-70b-versatile";
  return "default";
}

export function modelRouteId(mode?: OperatorMode, env: NodeJS.Dict<string> = process.env): string {
  if (mode === "daily") {
    return env.LYRA_MODEL_FAST?.trim() || env.LYRA_MODEL_BALANCED?.trim() || fallbackModelId(env);
  }
  if (mode === "complex") {
    return (
      env.LYRA_MODEL_REASONING?.trim() ||
      env.LYRA_MODEL_CODING?.trim() ||
      env.LYRA_MODEL_BALANCED?.trim() ||
      fallbackModelId(env)
    );
  }
  return (
    env.LYRA_MODEL_BALANCED?.trim() ||
    env.LYRA_MODEL_FAST?.trim() ||
    env.LYRA_MODEL_REASONING?.trim() ||
    fallbackModelId(env)
  );
}

function timeoutMs(): number {
  const raw = Number(process.env.LYRA_LLM_TIMEOUT_MS ?? "30000");
  return Number.isFinite(raw) && raw > 1000 ? raw : 30000;
}

export function buildSystemPrompt(userText: string, mode: OperatorMode = "daily"): { system: string; sources: ChatSource[] } {
  const hits = searchBrain(userText, 3);
  const preferences = readPreferencesExcerpt(900);
  const sources: ChatSource[] = hits.map((hit) => ({ label: hit.path, path: hit.path }));
  const brainBlock =
    hits.length === 0
      ? "No Brain snippets matched this turn."
      : hits.map((hit) => `- ${hit.path}: ${hit.snippet}`).join("\n");
  const prefsBlock = preferences ? `Preferences excerpt:\n${preferences}` : "No Preferences.md in the sandbox.";
  const modeBlock =
    mode === "daily"
      ? [
          "Mode: DAILY. Everyday help. Tools: brain_search, web_search, web_fetch, calc only. No disk writes.",
          "If they ask to play a YouTube video, search or use the URL and include the watch URL in the answer.",
          "If they ask for Spotify, a song on a phone, or laptop↔phone control, say that pairing is not built yet. Do not fake a player.",
        ].join(" ")
      : [
          "Mode: COMPLEX. Disk (denylist), GitHub, Brain, web, math, coding, planning.",
          "Check the named folder or repo against Brain notes. Cite only paths and URLs you actually used.",
          "Recommend a next step. After a research or coding turn, offer a one-paragraph Brain capture. Do not write unless they confirm.",
          "write_file and github_write_comment need operator approval. Do not auto-write.",
          "If they ask to play a YouTube video, include the real watch URL. Spotify and phone pairing are not built.",
        ].join(" ");
  const system = [
    "You are LYRA, a local-first operator. Never claim tools you did not use. Do not impersonate Marvel characters.",
    modeBlock,
    "Never invent citations. If Brain snippets are empty, say so.",
    SPEAK_RULE,
    prefsBlock,
    `Ranked Brain snippets:\n${brainBlock}`,
  ].join("\n\n");
  return { system, sources };
}

interface CompleteInput {
  messages: ChatMessage[];
  userText: string;
  sessionId: string;
  mode?: OperatorMode;
}

export interface CompleteResult {
  text: string;
  spoken: string;
  demo: boolean;
  sources: ChatSource[];
  pendingApproval: PendingApproval | null;
  toolsUsed: string[];
  model: string | null;
  workspace: string | null;
  watchUrl: string | null;
}

function finish(
  text: string,
  extra: Partial<CompleteResult> & { demo: boolean; sources: ChatSource[] },
): CompleteResult {
  const split = splitSpoken(text);
  const sources = dedupeSources(extra.sources);
  const watchUrl =
    extra.watchUrl ?? findYoutubeUrl(split.text, ...sources.map((source) => source.url ?? source.path ?? source.label));
  return {
    text: split.text,
    spoken: extra.spoken ?? split.spoken,
    demo: extra.demo,
    sources,
    pendingApproval: extra.pendingApproval ?? null,
    toolsUsed: extra.toolsUsed ?? [],
    model: extra.model ?? null,
    workspace: extra.workspace ?? null,
    watchUrl,
  };
}

export async function completeTurn(input: CompleteInput): Promise<CompleteResult> {
  registerBuiltinTools();
  const mode = input.mode ?? "daily";
  const { system, sources } = buildSystemPrompt(input.userText, mode);
  if (!isModelConfigured()) {
    const extra =
      sources.length > 0
        ? `\n\nBrain (local):\n${sources.map((source) => `- ${source.path}`).join("\n")}`
        : "";
    return finish(`${demoReply(input.userText)}${extra}`, { demo: true, sources });
  }

  try {
    const result = await completeWithProvider(system, input.messages, input.sessionId, mode);
    const merged = dedupeSources([...sources, ...result.sources]);
    if (result.pendingApproval) {
      return finish(result.text || `Action needs approval.`, {
        demo: false,
        sources: merged,
        pendingApproval: result.pendingApproval,
        toolsUsed: result.toolsUsed,
        model: modelRouteId(mode),
        workspace: result.workspace,
      });
    }
    if (!result.text.trim()) {
      return finish(`${demoReply(input.userText)}\n\nProvider returned empty. DEMO failover.`, {
        demo: true,
        sources: merged,
        toolsUsed: result.toolsUsed,
        workspace: result.workspace,
      });
    }
    return finish(result.text, {
      demo: false,
      sources: merged,
      toolsUsed: result.toolsUsed,
      model: modelRouteId(mode),
      workspace: result.workspace,
    });
  } catch (error) {
    const hint = sanitizeProviderError(error);
    return finish(`${demoReply(input.userText)}\n\nProvider failed (${hint}). This is DEMO failover, not a live completion.`, {
      demo: true,
      sources,
    });
  }
}

async function readChatCompletionText(res: Response): Promise<string> {
  const raw = await res.text();
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("data:")) {
    let text = "";
    for (const line of raw.split(/\r?\n/)) {
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const json = JSON.parse(payload) as {
          choices?: { delta?: { content?: string }; message?: { content?: string } }[];
        };
        text += json.choices?.[0]?.delta?.content ?? json.choices?.[0]?.message?.content ?? "";
      } catch {
        // skip malformed SSE lines
      }
    }
    return text.trim();
  }
  const json = JSON.parse(raw) as {
    choices?: { message?: { content?: string } }[];
  };
  return json.choices?.[0]?.message?.content?.trim() ?? "";
}

function noteWorkspace(name: string, input: unknown, current: string | null): string | null {
  if (!input || typeof input !== "object") return current;
  const rec = input as Record<string, unknown>;
  if ((name === "list_dir" || name === "read_file") && typeof rec.path === "string") return rec.path;
  if (name === "github_read" && typeof rec.owner === "string" && typeof rec.repo === "string") {
    return `github:${rec.owner}/${rec.repo}`;
  }
  return current;
}

async function completeWithProvider(
  system: string,
  messages: ChatMessage[],
  sessionId: string,
  mode: OperatorMode,
): Promise<{
  text: string;
  pendingApproval: PendingApproval | null;
  toolsUsed: string[];
  sources: ChatSource[];
  workspace: string | null;
}> {
  const baseURL = process.env.LYRA_LLM_BASE_URL!.replace(/\/$/, "");
  const apiKey = process.env.LYRA_LLM_API_KEY!;
  const model = modelRouteId(mode);
  const mapped = messages.map((message) => ({
    role: message.role === "lyra" ? ("assistant" as const) : ("user" as const),
    content: message.text,
  }));
  const toolsUsed: string[] = [];
  const extraSources: ChatSource[] = [];
  let workspace: string | null = null;

  try {
    const { generateText, tool, stepCountIs } = await import("ai");
    const { createOpenAICompatible } = await import("@ai-sdk/openai-compatible");
    const google = baseURL.includes("generativelanguage.googleapis.com");
    const provider = createOpenAICompatible({
      name: "lyra",
      apiKey,
      baseURL,
      headers: google ? { "x-goog-api-key": apiKey } : undefined,
      transformRequestBody: (args) => ({ ...args, stream: false }),
    });

    const sdkTools: Record<string, unknown> = {};
    for (const def of listToolDefinitions()) {
      if (mode === "daily" && !DAILY_TOOLS.has(def.name)) continue;
      const gated = needsApproval(def.risk);
      sdkTools[def.name] = (tool as (args: Record<string, unknown>) => unknown)({
        description: def.description,
        inputSchema: def.inputSchema,
        ...(gated
          ? {}
          : {
              execute: async (input: unknown) => {
                toolsUsed.push(def.name);
                workspace = noteWorkspace(def.name, input, workspace);
                const run = await runTool(def.name, input, sessionId, true);
                if (!run.ok) return { error: run.error ?? "tool-failed" };
                collectSources(run.result, extraSources);
                return run.result ?? null;
              },
            }),
      });
    }

    const result = await (generateText as unknown as (args: Record<string, unknown>) => Promise<{
      text: string;
      toolCalls?: Array<{ toolName?: string; tool?: string; input?: unknown; args?: unknown }>;
    }>)({
      model: provider.chatModel(model),
      system,
      messages: mapped,
      tools: sdkTools,
      stopWhen: stepCountIs(mode === "daily" ? 2 : 4),
      abortSignal: AbortSignal.timeout(timeoutMs()),
    });

    for (const call of result.toolCalls ?? []) {
      const name = call.toolName ?? call.tool;
      const input = call.input ?? call.args;
      if (!name) continue;
      if (!toolsUsed.includes(name)) toolsUsed.push(name);
      workspace = noteWorkspace(name, input, workspace);
      if (!needsApproval(listToolDefinitions().find((row) => row.name === name)?.risk ?? "low")) continue;
      const run = await runTool(name, input ?? {}, sessionId);
      if (run.pending) {
        return { text: result.text || `Action ${name} needs approval.`, pendingApproval: run.pending, toolsUsed, sources: extraSources, workspace };
      }
    }

    return { text: result.text, pendingApproval: null, toolsUsed, sources: extraSources, workspace };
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
        stream: false,
        messages: [{ role: "system", content: system }, ...mapped],
      }),
      signal: AbortSignal.timeout(timeoutMs()),
    });
    if (!res.ok) {
      const body = sanitizeProviderError(await res.text());
      throw new Error(`provider-http-${res.status}:${body || hint}`);
    }
    const text = await readChatCompletionText(res);
    if (!text) throw new Error("provider-empty");
    return { text, pendingApproval: null, toolsUsed, sources: extraSources, workspace };
  }
}
