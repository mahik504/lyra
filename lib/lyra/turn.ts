import { completeTurn } from "@/lib/models/gateway";
import { registerBuiltinTools } from "@/lib/tools/builtin";
import { runTool } from "@/lib/tools/executor";
import { appendEvent } from "@/lib/events/ledger";
import { previewText, proposeWrite } from "@/lib/brain/writes";
import type { ChatMessage, ChatSource, PendingApproval } from "@/lib/lyra/session";

export interface TurnRequest {
  sessionId: string;
  messages: ChatMessage[];
  text: string;
  toolHint?: { name: string; input: unknown };
}

export interface TurnResponse {
  text: string;
  demo: boolean;
  sources: ChatSource[];
  pendingApproval: PendingApproval | null;
}

const SEARCH_HINT = /^(?:\/search|search brain[:\s]+)/i;
const FETCH_HINT = /^\/fetch\s+(https?:\/\/\S+)/i;
const GITHUB_HINT = /^\/github\s+([A-Za-z0-9._-]+)\/([A-Za-z0-9._-]+)(?:\s+(\S+))?/i;
const CAPTURE_HINT = /^\/capture\s+([\s\S]+)/i;
const GH_WRITE_HINT = /^\/gh-write\s+([A-Za-z0-9._-]+)\/([A-Za-z0-9._-]+)\s+([\s\S]+)/i;

export async function runTurn(request: TurnRequest): Promise<TurnResponse> {
  registerBuiltinTools();
  appendEvent({ type: "turn.start", sessionId: request.sessionId, payload: { n: request.messages.length } });

  const hinted = await maybeDirectTool(request);
  if (hinted) return hinted;

  const completion = await completeTurn({
    messages: request.messages,
    userText: request.text,
    sessionId: request.sessionId,
  });
  appendEvent({
    type: completion.demo ? "turn.demo" : "turn.model",
    sessionId: request.sessionId,
    payload: { demo: completion.demo },
  });
  return completion;
}

async function maybeDirectTool(request: TurnRequest): Promise<TurnResponse | null> {
  const text = request.text.trim();
  const search = text.match(SEARCH_HINT);
  if (search) {
    const query = text.replace(SEARCH_HINT, "").trim() || text;
    const result = await runTool("brain_search", { query }, request.sessionId);
    if (result.pending) {
      return { text: "Brain search needs approval.", demo: true, sources: [], pendingApproval: result.pending };
    }
    const hits = (result.result as { hits?: { path: string; snippet: string }[] } | undefined)?.hits ?? [];
    const sources: ChatSource[] = hits.map((hit) => ({ label: hit.path, path: hit.path }));
    const body =
      hits.length === 0
        ? "No Brain snippets matched."
        : hits.map((hit) => `${hit.path}\n${hit.snippet}`).join("\n\n");
    return { text: body, demo: true, sources, pendingApproval: null };
  }

  const fetchMatch = text.match(FETCH_HINT);
  if (fetchMatch?.[1]) {
    const result = await runTool("web_fetch", { url: fetchMatch[1] }, request.sessionId);
    if (result.pending) {
      return { text: "Web fetch waiting for approval.", demo: true, sources: [], pendingApproval: result.pending };
    }
    if (!result.ok) {
      return { text: `Web fetch failed: ${result.error}`, demo: true, sources: [], pendingApproval: null };
    }
    const page = result.result as { url: string; title: string; snippet: string };
    return {
      text: `${page.title}\n${page.snippet}`,
      demo: true,
      sources: [{ label: page.title, url: page.url }],
      pendingApproval: null,
    };
  }

  const gh = text.match(GITHUB_HINT);
  if (gh) {
    const result = await runTool(
      "github_read",
      { owner: gh[1], repo: gh[2], path: gh[3] },
      request.sessionId,
    );
    if (!result.ok) {
      return { text: `GitHub read failed: ${result.error}`, demo: true, sources: [], pendingApproval: result.pending ?? null };
    }
    return {
      text: JSON.stringify(result.result, null, 2).slice(0, 1500),
      demo: true,
      sources: [{ label: `${gh[1]}/${gh[2]}`, url: `https://github.com/${gh[1]}/${gh[2]}` }],
      pendingApproval: null,
    };
  }

  const capture = text.match(CAPTURE_HINT);
  if (capture?.[1]) {
    const proposal = proposeWrite("inbox.md", capture[1].trim(), "append", request.sessionId);
    const pending: PendingApproval = {
      id: proposal.id,
      kind: "write",
      title: "inbox.md",
      preview: previewText(proposal),
      risk: "medium",
    };
    return {
      text: "Brain write waiting for confirm. Nothing was written yet.",
      demo: true,
      sources: [{ label: "inbox.md", path: "inbox.md" }],
      pendingApproval: pending,
    };
  }

  const ghWrite = text.match(GH_WRITE_HINT);
  if (ghWrite) {
    const result = await runTool(
      "github_write_comment",
      { owner: ghWrite[1], repo: ghWrite[2], body: ghWrite[3] },
      request.sessionId,
    );
    if (result.pending) {
      return {
        text: "GitHub write needs approval. v1 will not post even after confirm.",
        demo: true,
        sources: [],
        pendingApproval: result.pending,
      };
    }
  }

  if (request.toolHint) {
    const result = await runTool(request.toolHint.name, request.toolHint.input, request.sessionId);
    if (result.pending) {
      return {
        text: `Action ${request.toolHint.name} needs approval.`,
        demo: true,
        sources: [],
        pendingApproval: result.pending,
      };
    }
    if (!result.ok) {
      return { text: result.error ?? "tool-failed", demo: true, sources: [], pendingApproval: null };
    }
    return {
      text: JSON.stringify(result.result, null, 2).slice(0, 1500),
      demo: true,
      sources: [],
      pendingApproval: null,
    };
  }

  return null;
}
