export function isDeviceLinkAsk(text: string): boolean {
  return /\b(on my phone|on my laptop|from my phone|from my laptop|dial|pick up the phone|answer the (?:phone|call))\b/i.test(
    text,
  );
}

export function isPlayAsk(text: string): boolean {
  return (
    /^\/play\b/i.test(text) ||
    /\b(play|watch)\b.{0,48}\b(youtube|video|song|track|music|spotify)\b/i.test(text) ||
    /\b(youtube|video|song).{0,24}\b(play|watch)\b/i.test(text) ||
    /\bopen youtube\b/i.test(text)
  );
}

export function isSongAsk(text: string): boolean {
  return /\b(song|spotify|track|playlist|music)\b/i.test(text);
}

export function playQuery(text: string): string {
  return text
    .replace(/^\/play\s+/i, "")
    .replace(/\b(play|watch|open youtube|this video|this song|on youtube)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isRememberAsk(text: string): boolean {
  return (
    /^\/remember\b/i.test(text) ||
    /\b(save this to (the )?brain|remember this|remember that|save (this|that) (to|in) (the )?vault)\b/i.test(text)
  );
}

const REMEMBER_PHRASE =
  /\b(save this to (the )?brain|remember this|remember that|save (this|that) (to|in) (the )?vault)\b/gi;

export function rememberNote(text: string): string {
  const slash = text.match(/^\/remember\s+([\s\S]+)/i);
  return (slash?.[1] ?? text.replace(/^\/remember\s*/i, "")).trim();
}

export function rememberBody(text: string, messages: { role: string; text: string }[]): string {
  const slash = text.match(/^\/remember\s+([\s\S]+)/i);
  if (slash?.[1]?.trim()) return slash[1].trim();

  const extra = text
    .replace(/^\/remember\s*/i, "")
    .replace(REMEMBER_PHRASE, " ")
    .replace(/^[:\-–,\s]+/, "")
    .replace(/\s+/g, " ")
    .trim();
  if (extra.length > 8) return extra;

  const prior = messages.filter((message) => message.text !== text);
  const lastLyra = [...prior].reverse().find((message) => message.role === "lyra")?.text;
  const lastUser = [...prior].reverse().find((message) => message.role === "user")?.text;
  return [lastUser ? `YOU: ${lastUser}` : "", lastLyra ? `LYRA: ${lastLyra}` : ""].filter(Boolean).join("\n").trim();
}
