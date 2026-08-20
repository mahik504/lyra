import type { ActivityState } from "./session";

const READING = new Set(["web_fetch", "read_file", "github_read", "brain_search", "list_dir"]);

export function activityFromTools(tools: string[], opts?: { speaking?: boolean; watching?: boolean }): ActivityState {
  if (opts?.speaking) return "SPEAKING";
  if (opts?.watching) return "WATCHING";
  if (tools.includes("web_search")) return "SEARCHING";
  if (tools.some((name) => READING.has(name))) return "READING";
  if (tools.length > 0) return "WORKING";
  return "STANDBY";
}
