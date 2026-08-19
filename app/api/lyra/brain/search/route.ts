import { NextResponse } from "next/server";
import { searchBrain } from "@/lib/brain/search";
import { registerBuiltinTools } from "@/lib/tools/builtin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  registerBuiltinTools();
  const url = new URL(request.url);
  const q = url.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) {
    return NextResponse.json({ hits: [] });
  }
  try {
    return NextResponse.json({ hits: searchBrain(q, 8) });
  } catch {
    return NextResponse.json({ hits: [], error: "search-failed" }, { status: 400 });
  }
}
