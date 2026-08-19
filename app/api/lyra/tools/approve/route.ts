import { NextResponse } from "next/server";
import { registerBuiltinTools } from "@/lib/tools/builtin";
import { executeApproved } from "@/lib/tools/executor";
import { confirmWrite } from "@/lib/brain/writes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  registerBuiltinTools();
  try {
    const body = (await request.json()) as {
      id?: string;
      sessionId?: string;
      kind?: "tool" | "write";
    };
    if (!body.id) return NextResponse.json({ error: "invalid" }, { status: 400 });
    if (body.kind === "write") {
      const result = confirmWrite(body.id);
      return NextResponse.json({ ok: true, result });
    }
    const result = await executeApproved(body.id, body.sessionId ?? "local");
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "approve-failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
