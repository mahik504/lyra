import { NextResponse } from "next/server";
import { runTurn } from "@/lib/lyra/turn";
import type { ChatMessage } from "@/lib/lyra/session";
import { registerBuiltinTools } from "@/lib/tools/builtin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  registerBuiltinTools();
  try {
    const body = (await request.json()) as {
      sessionId?: string;
      messages?: ChatMessage[];
      text?: string;
    };
    const text = body.text?.trim() ?? "";
    if (!text) {
      return NextResponse.json({ error: "empty" }, { status: 400 });
    }
    const result = await runTurn({
      sessionId: body.sessionId ?? "local",
      messages: Array.isArray(body.messages) ? body.messages : [],
      text,
    });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "turn-failed" }, { status: 500 });
  }
}
