export async function webSearch(query: string): Promise<{ query: string; results: { title: string; url: string; snippet: string }[] }> {
  const q = query.trim().slice(0, 200);
  if (q.length < 2) return { query: q, results: [] };

  const brave = process.env.BRAVE_SEARCH_API_KEY?.trim();
  if (brave) {
    const res = await fetch(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(q)}&count=5`, {
      headers: { accept: "application/json", "x-subscription-token": brave },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { query: q, results: [] };
    const json = (await res.json()) as {
      web?: { results?: { title?: string; url?: string; description?: string }[] };
    };
    const results = (json.web?.results ?? []).slice(0, 5).map((row) => ({
      title: row.title ?? row.url ?? "result",
      url: row.url ?? "",
      snippet: (row.description ?? "").slice(0, 240),
    }));
    return { query: q, results: results.filter((row) => row.url.startsWith("http")) };
  }

  const res = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`, {
    headers: { "user-agent": "LYRA-local-operator/1.0" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return { query: q, results: [] };
  const html = await res.text();
  const results: { title: string; url: string; snippet: string }[] = [];
  const re = /<a[^>]*class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) && results.length < 5) {
    const href = decodeDuckHref(match[1] ?? "");
    const title = (match[2] ?? "").replace(/<[^>]+>/g, "").trim();
    if (!href.startsWith("http")) continue;
    results.push({ title: title || href, url: href, snippet: "" });
  }
  return { query: q, results };
}

function decodeDuckHref(href: string): string {
  try {
    const url = new URL(href, "https://duckduckgo.com");
    const uddg = url.searchParams.get("uddg");
    return uddg ?? href;
  } catch {
    return href;
  }
}
