import { NextResponse } from "next/server";
import { previewText, proposeWrite, type WriteMode } from "@/lib/brain/writes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      sessionId?: string;
      relativePath?: string;
      content?: string;
      mode?: WriteMode;
    };
    if (!body.relativePath || !body.content) {
      return NextResponse.json({ error: "invalid" }, { status: 400 });
    }
    const proposal = proposeWrite(
      body.relativePath,
      body.content,
      body.mode === "replace" ? "replace" : "append",
      body.sessionId ?? "local",
    );
    return NextResponse.json({
      id: proposal.id,
      preview: previewText(proposal),
      relativePath: proposal.relativePath,
      mode: proposal.mode,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "preview-failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
