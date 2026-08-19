import { NextResponse } from "next/server";
import { readReady } from "@/lib/lyra/ready";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const ready = readReady();
  return NextResponse.json({
    cloudStt: ready.voice.cloudStt,
    cloudTts: ready.voice.cloudTts,
    flag: ready.voice.flag,
  });
}
