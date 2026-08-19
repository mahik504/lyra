/** Deterministic DEMO replies. Not an online model. */

export function demoReply(input: string): string {
  const text = input.trim();
  if (!text) {
    return "DEMO. Type a line or hold to talk. No live model is connected.";
  }
  const lower = text.toLowerCase();
  if (lower.includes("help") || lower.includes("what can")) {
    return "DEMO. Brain search, typed chat, and push-to-talk are local. Models, MCP, and live tools stay unavailable until you set keys in .env.local. This transcript is deterministic.";
  }
  if (lower.includes("who are you") || lower.includes("lyra")) {
    return "DEMO. I am LYRA's placeholder voice. Configure LYRA_LLM_BASE_URL and LYRA_LLM_API_KEY for a live model. Until then this is not an online LLM.";
  }
  return `DEMO echo: ${text}\n\nNo provider key is in use. This reply is scripted.`;
}
