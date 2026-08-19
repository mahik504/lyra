import fs from "node:fs";
import path from "node:path";
import { assertWritable, getVaultRoot, resolveInsideVault } from "@/lib/orchestra/vaultPath";
import { putPending, takePending } from "@/lib/events/ledger";
import { newMessageId } from "@/lib/lyra/session";

export type WriteMode = "append" | "replace";

export interface WriteProposal {
  id: string;
  relativePath: string;
  content: string;
  mode: WriteMode;
}

function autoWriteEnabled(): boolean {
  return process.env.LYRA_AUTO_WRITE === "true";
}

export { autoWriteEnabled };

export function proposeWrite(relativePath: string, content: string, mode: WriteMode, sessionId: string): WriteProposal {
  const relative = assertWritable(relativePath);
  const id = newMessageId("write");
  const proposal: WriteProposal = { id, relativePath: relative, content, mode };
  putPending({
    id,
    kind: "write",
    createdAt: Date.now(),
    sessionId,
    body: proposal,
  });
  return proposal;
}

export function confirmWrite(id: string): { path: string } {
  const pending = takePending(id);
  if (!pending || pending.kind !== "write") {
    throw new Error("not-found");
  }
  const body = pending.body as WriteProposal;
  const root = getVaultRoot();
  if (!root) throw new Error("no-vault");
  const relative = assertWritable(body.relativePath);
  const target = resolveInsideVault(root, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (body.mode === "append" && fs.existsSync(target)) {
    fs.appendFileSync(target, `\n\n${body.content}`, "utf8");
  } else if (body.mode === "append") {
    fs.writeFileSync(target, body.content, "utf8");
  } else {
    fs.writeFileSync(target, body.content, "utf8");
  }
  return { path: relative };
}

export function previewText(proposal: WriteProposal): string {
  return `${proposal.mode.toUpperCase()} ${proposal.relativePath}\n---\n${proposal.content.slice(0, 800)}`;
}
