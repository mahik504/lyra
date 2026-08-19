import { NextResponse } from "next/server";
import { listTools } from "@/lib/tools/registry";
import { registerBuiltinTools } from "@/lib/tools/builtin";
import { registerMcpTools } from "@/lib/tools/mcp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  registerBuiltinTools();
  const mcp = await registerMcpTools();
  return NextResponse.json({ tools: listTools(), mcp });
}
