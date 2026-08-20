import { NextResponse } from "next/server";
import { readTelemetry } from "@/lib/lyra/telemetry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await readTelemetry());
}
