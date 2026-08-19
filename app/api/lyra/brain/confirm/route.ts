import { NextResponse } from "next/server";
import { confirmWrite } from "@/lib/brain/writes";
import { appendEvent } from "@/lib/events/ledger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { id?: string; sessionId?: string };
    if (!body.id) return NextResponse.json({ error: "invalid" }, { status: 400 });
    const result = confirmWrite(body.id);
    appendEvent({ type: "brain.write", sessionId: body.sessionId ?? "local", payload: { path: result.path } });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "confirm-failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
