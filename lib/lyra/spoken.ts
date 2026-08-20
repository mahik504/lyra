const SPEAK_LINE = /\nSPEAK:\s*(.+)\s*$/i;
const MAX_SPOKEN_WORDS = 28;

export function clipSpoken(text: string, maxWords = MAX_SPOKEN_WORDS): string {
  const cleaned = text.replace(/^SPEAK:\s*/i, "").replace(/\s+/g, " ").trim();
  if (!cleaned) return "";
  const words = cleaned.split(" ");
  if (words.length <= maxWords) return words.join(" ");
  return words.slice(0, maxWords).join(" ");
}

export function summarizeForVoice(text: string): string {
  const stripped = text
    .replace(/^DEMO[^\n]*\n?/i, "")
    .replace(/\nSPEAK:\s*.+$/i, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!stripped) return "Ready.";
  const sentence = stripped.split(/(?<=[.!?])\s+/)[0] ?? stripped;
  return clipSpoken(sentence);
}

/** Full chat log stays long. Voice never reads the whole dump. */
export function splitSpoken(full: string): { text: string; spoken: string } {
  const match = full.match(SPEAK_LINE);
  if (match?.[1]) {
    return {
      text: full.replace(SPEAK_LINE, "").trim(),
      spoken: clipSpoken(match[1]),
    };
  }
  return { text: full.trim(), spoken: summarizeForVoice(full) };
}
