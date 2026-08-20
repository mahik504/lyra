import { NextResponse } from "next/server";
import { readReady } from "@/lib/lyra/ready";
import { registerBuiltinTools } from "@/lib/tools/builtin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  registerBuiltinTools();
  return NextResponse.json(await readReady());
}
