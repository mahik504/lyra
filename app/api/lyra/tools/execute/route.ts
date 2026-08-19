import { NextResponse } from "next/server";
import { registerBuiltinTools } from "@/lib/tools/builtin";
import { runTool } from "@/lib/tools/executor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  registerBuiltinTools();
  try {
    const body = (await request.json()) as {
      sessionId?: string;
      name?: string;
      input?: unknown;
    };
    if (!body.name) return NextResponse.json({ error: "invalid" }, { status: 400 });
    const result = await runTool(body.name, body.input ?? {}, body.sessionId ?? "local");
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "execute-failed" }, { status: 500 });
  }
}
