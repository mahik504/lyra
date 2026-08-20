import { NextResponse } from "next/server";
import { runTurn } from "@/lib/lyra/turn";
import type { ChatMessage, OperatorMode } from "@/lib/lyra/session";
import { registerBuiltinTools } from "@/lib/tools/builtin";
import { allowChat, clientIp } from "@/lib/lyra/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  registerBuiltinTools();
  if (!allowChat(clientIp(request))) {
    return NextResponse.json({ error: "rate-limited" }, { status: 429 });
  }
  try {
    const body = (await request.json()) as {
      sessionId?: string;
      messages?: ChatMessage[];
      text?: string;
      mode?: OperatorMode;
    };
    const text = body.text?.trim() ?? "";
    if (!text) {
      return NextResponse.json({ error: "empty" }, { status: 400 });
    }
    const mode = body.mode === "complex" ? "complex" : "daily";
    const result = await runTurn({
      sessionId: body.sessionId ?? "local",
      messages: Array.isArray(body.messages) ? body.messages : [],
      text,
      mode,
    });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "turn-failed" }, { status: 500 });
  }
}
