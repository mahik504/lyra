import { completeTurn } from "@/lib/models/gateway";
import { registerBuiltinTools } from "@/lib/tools/builtin";
import { runTool } from "@/lib/tools/executor";
import { appendEvent } from "@/lib/events/ledger";
import { previewText, proposeWrite } from "@/lib/brain/writes";
import type { ActivityState, ChatMessage, ChatSource, OperatorMode, PendingApproval } from "@/lib/lyra/session";
import { activityFromTools } from "@/lib/lyra/activity";
import { isDeviceLinkAsk, isPlayAsk, isRememberAsk, isSongAsk, playQuery, rememberBody } from "@/lib/lyra/intent";
import { splitSpoken, summarizeForVoice } from "@/lib/lyra/spoken";
import { extractYoutubeWatchUrl, findYoutubeUrl } from "@/lib/media/youtube";

export interface TurnRequest {
  sessionId: string;
  messages: ChatMessage[];
  text: string;
  mode?: OperatorMode;
  toolHint?: { name: string; input: unknown };
}

export interface TurnResponse {
  text: string;
  spoken: string;
  demo: boolean;
  sources: ChatSource[];
  pendingApproval: PendingApproval | null;
  toolsUsed: string[];
  model: string | null;
  workspace: string | null;
  watchUrl: string | null;
  activity: ActivityState;
}

const SEARCH_HINT = /^(?:\/search|search brain[:\s]+)/i;
const FETCH_HINT = /^\/fetch\s+(https?:\/\/\S+)/i;
const GITHUB_HINT = /^\/github\s+([A-Za-z0-9._-]+)\/([A-Za-z0-9._-]+)(?:\s+(\S+))?/i;
const CAPTURE_HINT = /^\/capture\s+([\s\S]+)/i;
const REMEMBER_HINT = /^\/remember\s+([\s\S]+)/i;
const GH_WRITE_HINT = /^\/gh-write\s+([A-Za-z0-9._-]+)\/([A-Za-z0-9._-]+)\s+([\s\S]+)/i;
const WORK_HINT = /^\/work\s+(.+)/i;
const PLAY_HINT = /^\/play\s+([\s\S]+)/i;

function pack(partial: Omit<TurnResponse, "spoken" | "activity" | "watchUrl"> & Partial<Pick<TurnResponse, "spoken" | "activity" | "watchUrl">>): TurnResponse {
  const split = splitSpoken(partial.text);
  const watchUrl =
    partial.watchUrl ?? findYoutubeUrl(split.text, ...(partial.sources ?? []).map((source) => source.url ?? source.path ?? ""));
  const activity =
    partial.activity ??
    activityFromTools(partial.toolsUsed ?? [], { watching: Boolean(watchUrl) });
  return {
    ...partial,
    text: split.text,
    spoken: partial.spoken ?? split.spoken,
    watchUrl,
    activity,
  };
}

export async function runTurn(request: TurnRequest): Promise<TurnResponse> {
  registerBuiltinTools();
  appendEvent({
    type: "turn.start",
    sessionId: request.sessionId,
    payload: { n: request.messages.length, mode: request.mode ?? "daily" },
  });

  const hinted = await maybeDirectTool(request);
  if (hinted) return hinted;

  const completion = await completeTurn({
    messages: request.messages,
    userText: request.text,
    sessionId: request.sessionId,
    mode: request.mode ?? "daily",
  });
  appendEvent({
    type: completion.demo ? "turn.demo" : "turn.model",
    sessionId: request.sessionId,
    payload: { demo: completion.demo, tools: completion.toolsUsed, model: completion.model },
  });
  return pack({
    text: completion.text,
    spoken: completion.spoken,
    demo: completion.demo,
    sources: completion.sources,
    pendingApproval: completion.pendingApproval,
    toolsUsed: completion.toolsUsed,
    model: completion.model,
    workspace: completion.workspace,
    watchUrl: completion.watchUrl,
  });
}

async function maybeDirectTool(request: TurnRequest): Promise<TurnResponse | null> {
  const text = request.text.trim();

  if (isDeviceLinkAsk(text)) {
    return pack({
      text: "Phone ↔ laptop control is not built yet. Settings shows DEVICE LINK · UNAVAILABLE until that pass.",
      spoken: "Phone link is not built yet.",
      demo: true,
      sources: [],
      pendingApproval: null,
      toolsUsed: [],
      model: null,
      workspace: null,
    });
  }

  const work = text.match(WORK_HINT);
  if (work?.[1]) {
    const folder = work[1].trim();
    const result = await runTool("list_dir", { path: folder }, request.sessionId);
    if (!result.ok) {
      return pack({
        text: `Could not open that folder: ${result.error ?? "denied"}`,
        spoken: "That folder is blocked or missing.",
        demo: true,
        sources: [],
        pendingApproval: result.pending ?? null,
        toolsUsed: ["list_dir"],
        model: null,
        workspace: null,
      });
    }
    return pack({
      text: `Workspace set to ${folder}\n${JSON.stringify(result.result, null, 2).slice(0, 1500)}`,
      spoken: `Opened ${folder.split(/[/\\]/).filter(Boolean).at(-1) ?? "the folder"}.`,
      demo: true,
      sources: [{ label: folder, path: folder }],
      pendingApproval: null,
      toolsUsed: ["list_dir"],
      model: null,
      workspace: folder,
      activity: "READING",
    });
  }

  const playMatch = text.match(PLAY_HINT);
  if (playMatch || isPlayAsk(text)) {
    const raw = playMatch?.[1] ?? text;
    const direct = extractYoutubeWatchUrl(raw) ?? extractYoutubeWatchUrl(text);
    if (direct) {
      return pack({
        text: `Watch: ${direct}`,
        spoken: "Opening that video.",
        demo: true,
        sources: [{ label: "YouTube", url: direct }],
        pendingApproval: null,
        toolsUsed: [],
        model: null,
        workspace: null,
        watchUrl: direct,
        activity: "WATCHING",
      });
    }
    if (isSongAsk(text) && !/youtube/i.test(text)) {
      return pack({
        text: "Spotify is not connected. Settings shows SPOTIFY · UNAVAILABLE. Paste a YouTube URL or ask me to find the video there.",
        spoken: "Spotify is not connected yet.",
        demo: true,
        sources: [],
        pendingApproval: null,
        toolsUsed: [],
        model: null,
        workspace: null,
      });
    }
    const query = playQuery(raw);
    if (query.length >= 2) {
      const result = await runTool("web_search", { query: `site:youtube.com ${query}` }, request.sessionId);
      const rows =
        (result.result as { results?: { title: string; url: string; snippet: string }[] } | undefined)?.results ?? [];
      const sources: ChatSource[] = rows.map((row) => ({ label: row.title, url: row.url }));
      const watchUrl = rows.map((row) => extractYoutubeWatchUrl(row.url)).find(Boolean) ?? null;
      const body =
        rows.length === 0
          ? "No YouTube results."
          : rows.map((row) => `${row.title}\n${row.url}`).join("\n\n");
      return pack({
        text: body,
        spoken: watchUrl ? "I found a video." : "No YouTube result.",
        demo: true,
        sources,
        pendingApproval: null,
        toolsUsed: ["web_search"],
        model: null,
        workspace: null,
        watchUrl,
        activity: watchUrl ? "WATCHING" : "SEARCHING",
      });
    }
  }

  const search = text.match(SEARCH_HINT);
  if (search) {
    const query = text.replace(SEARCH_HINT, "").trim() || text;
    const result = await runTool("brain_search", { query }, request.sessionId);
    if (result.pending) {
      return pack({
        text: "Brain search needs approval.",
        demo: true,
        sources: [],
        pendingApproval: result.pending,
        toolsUsed: ["brain_search"],
        model: null,
        workspace: null,
      });
    }
    const hits = (result.result as { hits?: { path: string; snippet: string }[] } | undefined)?.hits ?? [];
    const sources: ChatSource[] = hits.map((hit) => ({ label: hit.path, path: hit.path }));
    const body =
      hits.length === 0
        ? "No Brain snippets matched."
        : hits.map((hit) => `${hit.path}\n${hit.snippet}`).join("\n\n");
    return pack({
      text: body,
      spoken: hits.length === 0 ? "No Brain hits." : `Brain search, ${hits.length} hits.`,
      demo: true,
      sources,
      pendingApproval: null,
      toolsUsed: ["brain_search"],
      model: null,
      workspace: null,
    });
  }

  const fetchMatch = text.match(FETCH_HINT);
  if (fetchMatch?.[1]) {
    const result = await runTool("web_fetch", { url: fetchMatch[1] }, request.sessionId);
    if (result.pending) {
      return pack({
        text: "Web fetch waiting for approval.",
        demo: true,
        sources: [],
        pendingApproval: result.pending,
        toolsUsed: ["web_fetch"],
        model: null,
        workspace: null,
      });
    }
    if (!result.ok) {
      return pack({
        text: `Web fetch failed: ${result.error}`,
        demo: true,
        sources: [],
        pendingApproval: null,
        toolsUsed: ["web_fetch"],
        model: null,
        workspace: null,
      });
    }
    const page = result.result as { url: string; title: string; snippet: string };
    return pack({
      text: `${page.title}\n${page.snippet}`,
      spoken: summarizeForVoice(page.title),
      demo: true,
      sources: [{ label: page.title, url: page.url }],
      pendingApproval: null,
      toolsUsed: ["web_fetch"],
      model: null,
      workspace: null,
    });
  }

  const gh = text.match(GITHUB_HINT);
  if (gh) {
    const result = await runTool(
      "github_read",
      { owner: gh[1], repo: gh[2], path: gh[3] },
      request.sessionId,
    );
    if (!result.ok) {
      return pack({
        text: `GitHub read failed: ${result.error}`,
        demo: true,
        sources: [],
        pendingApproval: result.pending ?? null,
        toolsUsed: ["github_read"],
        model: null,
        workspace: null,
      });
    }
    return pack({
      text: JSON.stringify(result.result, null, 2).slice(0, 1500),
      spoken: `Opened ${gh[1]}/${gh[2]}.`,
      demo: true,
      sources: [{ label: `${gh[1]}/${gh[2]}`, url: `https://github.com/${gh[1]}/${gh[2]}` }],
      pendingApproval: null,
      toolsUsed: ["github_read"],
      model: null,
      workspace: `github:${gh[1]}/${gh[2]}`,
    });
  }

  const capture = text.match(CAPTURE_HINT);
  if (capture?.[1] || isRememberAsk(text) || text.match(REMEMBER_HINT)) {
    const packed = capture?.[1]?.trim() || rememberBody(text, request.messages);
    const clipped = packed.replace(/\s+/g, " ").trim().slice(0, 1200);
    if (!clipped || clipped.toLowerCase() === "remember" || clipped.toLowerCase() === "/remember") {
      return pack({
        text: "Tell me what to remember, or /remember a sentence. Nothing was written.",
        spoken: "What should I save?",
        demo: true,
        sources: [],
        pendingApproval: null,
        toolsUsed: [],
        model: null,
        workspace: null,
      });
    }
    const relative = capture ? "inbox.md" : "capture/lyra.md";
    const proposal = proposeWrite(relative, clipped, "append", request.sessionId);
    const pending: PendingApproval = {
      id: proposal.id,
      kind: "write",
      title: relative,
      preview: previewText(proposal),
      risk: "medium",
    };
    return pack({
      text: "Brain write waiting for confirm. Nothing was written yet.",
      spoken: "Waiting for your confirm.",
      demo: true,
      sources: [{ label: relative, path: relative }],
      pendingApproval: pending,
      toolsUsed: [],
      model: null,
      workspace: null,
    });
  }

  const ghWrite = text.match(GH_WRITE_HINT);
  if (ghWrite) {
    const result = await runTool(
      "github_write_comment",
      { owner: ghWrite[1], repo: ghWrite[2], body: ghWrite[3] },
      request.sessionId,
    );
    if (result.pending) {
      return pack({
        text: "GitHub write needs approval. v1 will not post even after confirm.",
        spoken: "GitHub write needs approval.",
        demo: true,
        sources: [],
        pendingApproval: result.pending,
        toolsUsed: ["github_write_comment"],
        model: null,
        workspace: null,
      });
    }
  }

  if (request.toolHint) {
    const result = await runTool(request.toolHint.name, request.toolHint.input, request.sessionId);
    if (result.pending) {
      return pack({
        text: `Action ${request.toolHint.name} needs approval.`,
        demo: true,
        sources: [],
        pendingApproval: result.pending,
        toolsUsed: [request.toolHint.name],
        model: null,
        workspace: null,
      });
    }
    if (!result.ok) {
      return pack({
        text: result.error ?? "tool-failed",
        demo: true,
        sources: [],
        pendingApproval: null,
        toolsUsed: [request.toolHint.name],
        model: null,
        workspace: null,
      });
    }
    return pack({
      text: JSON.stringify(result.result, null, 2).slice(0, 1500),
      spoken: summarizeForVoice(String(request.toolHint.name)),
      demo: true,
      sources: [],
      pendingApproval: null,
      toolsUsed: [request.toolHint.name],
      model: null,
      workspace: null,
    });
  }

  return null;
}
