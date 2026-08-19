import type { ToolRisk } from "@/lib/lyra/session";

export function needsApproval(risk: ToolRisk): boolean {
  if (risk === "high") return true;
  if (risk === "medium") return process.env.LYRA_AUTO_EXTERNAL_ACTIONS !== "true";
  return false;
}

export function assertNotHighAuto(risk: ToolRisk): void {
  if (risk === "high") {
    throw new Error("high-risk-requires-approval");
  }
}
