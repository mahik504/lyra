const YT =
  /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtu\.be\/)([A-Za-z0-9_-]{11})/i;

export function extractYoutubeId(text: string): string | null {
  const match = text.match(YT);
  return match?.[1] ?? null;
}

export function youtubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

export function youtubeEmbedUrl(id: string): string {
  return `https://www.youtube.com/embed/${id}`;
}

export function extractYoutubeWatchUrl(text: string): string | null {
  const id = extractYoutubeId(text);
  return id ? youtubeWatchUrl(id) : null;
}

export function findYoutubeUrl(...chunks: Array<string | null | undefined>): string | null {
  for (const chunk of chunks) {
    if (!chunk) continue;
    const hit = extractYoutubeWatchUrl(chunk);
    if (hit) return hit;
  }
  return null;
}
