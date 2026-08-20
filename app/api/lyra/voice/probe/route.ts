import { NextResponse } from "next/server";
import { readVoiceFlags } from "@/lib/lyra/ready";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const voice = readVoiceFlags();
  return NextResponse.json({
    cloudStt: voice.cloudStt,
    cloudTts: voice.cloudTts,
    flag: voice.flag,
  });
}
