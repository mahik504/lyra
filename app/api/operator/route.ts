import { NextResponse } from "next/server";
import { loadOperatorContext } from "@/lib/orchestra/loadContext";
import { EMPTY_CONTEXT } from "@/lib/orchestra/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(loadOperatorContext());
  } catch {
    return NextResponse.json(EMPTY_CONTEXT);
  }
}
