import { searchBrain } from "@/lib/brain/search";
import { listDisk, readDiskFile, writeDiskFile } from "@/lib/disk/guard";
import { webSearch } from "./webSearch";
import { evaluateCalc } from "./calc";
import { registerTool } from "./registry";
import { z } from "zod";

const brainSearchInput = z.object({
  query: z.string().min(2).max(200),
});

const webFetchInput = z.object({
  url: z.string().url(),
});

const githubReadInput = z.object({
  owner: z.string().min(1).max(80),
  repo: z.string().min(1).max(80),
  path: z.string().max(240).optional(),
});

function assertHttpUrl(url: string): URL {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("url-not-allowed");
  }
  return parsed;
}

async function webFetch(url: string): Promise<{ url: string; title: string; snippet: string }> {
  const parsed = assertHttpUrl(url);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(parsed.toString(), {
      signal: controller.signal,
      redirect: "follow",
      headers: { "user-agent": "LYRA-local-operator/1.0" },
    });
    const text = await res.text();
    const title = text.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() ?? parsed.hostname;
    const snippet = text
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 500);
    return { url: parsed.toString(), title, snippet };
  } finally {
    clearTimeout(timer);
  }
}

async function githubRead(owner: string, repo: string, filePath?: string): Promise<unknown> {
  const token = process.env.GITHUB_TOKEN ?? process.env.LYRA_GITHUB_TOKEN;
  const headers: Record<string, string> = {
    accept: "application/vnd.github+json",
    "user-agent": "LYRA-local-operator/1.0",
  };
  if (token) headers.authorization = `Bearer ${token}`;
  const url = filePath
    ? `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${filePath
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`
    : `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    return { error: `github-${res.status}`, owner, repo, path: filePath ?? null };
  }
  const data = (await res.json()) as Record<string, unknown>;
  if (typeof data.content === "string" && data.encoding === "base64") {
    const decoded = Buffer.from(data.content, "base64").toString("utf8").slice(0, 4000);
    return { html_url: data.html_url, path: data.path, content: decoded };
  }
  return {
    full_name: data.full_name,
    description: data.description,
    html_url: data.html_url,
    default_branch: data.default_branch,
  };
}

let registered = false;

export function registerBuiltinTools(): void {
  if (registered) return;
  registered = true;

  registerTool({
    name: "brain_search",
    description: "Search the local Obsidian Brain for markdown snippets with file provenance.",
    risk: "low",
    inputSchema: brainSearchInput,
    execute: async (input) => {
      const parsed = brainSearchInput.parse(input);
      return { hits: searchBrain(parsed.query, 5) };
    },
  });

  registerTool({
    name: "web_fetch",
    description: "Fetch a public HTTP(S) URL and return title plus a short snippet. Citation is the URL.",
    risk: "low",
    inputSchema: webFetchInput,
    execute: async (input) => {
      const parsed = webFetchInput.parse(input);
      return webFetch(parsed.url);
    },
  });

  registerTool({
    name: "github_read",
    description: "Read a public GitHub repository or a file path. Mutations are not available through this tool.",
    risk: "low",
    inputSchema: githubReadInput,
    execute: async (input) => {
      const parsed = githubReadInput.parse(input);
      return githubRead(parsed.owner, parsed.repo, parsed.path);
    },
  });

  registerTool({
    name: "github_write_comment",
    description: "Would post on GitHub. Always requires approval. Not executed in v1 besides preview.",
    risk: "high",
    inputSchema: z.object({
      owner: z.string(),
      repo: z.string(),
      body: z.string().max(500),
    }),
    execute: async () => ({
      blocked: true,
      note: "GitHub mutations stay preview-only in v1. Nothing was posted.",
    }),
  });

  registerTool({
    name: "web_search",
    description: "Search the public web. Returns titles, URLs, and short snippets. Never invent citations.",
    risk: "low",
    inputSchema: z.object({ query: z.string().min(2).max(200) }),
    execute: async (input) => webSearch(z.object({ query: z.string().min(2).max(200) }).parse(input).query),
  });

  registerTool({
    name: "calc",
    description: "Evaluate a numeric expression using + - * / and parentheses only.",
    risk: "low",
    inputSchema: z.object({ expression: z.string().min(1).max(80) }),
    execute: async (input) => evaluateCalc(z.object({ expression: z.string().min(1).max(80) }).parse(input).expression),
  });

  registerTool({
    name: "list_dir",
    description: "List a directory on the C: drive. Secret paths (ssh, .env, Windows, browser profiles) are denied.",
    risk: "low",
    inputSchema: z.object({ path: z.string().min(1).max(500) }),
    execute: async (input) => {
      const parsed = z.object({ path: z.string().min(1).max(500) }).parse(input);
      return listDisk(parsed.path);
    },
  });

  registerTool({
    name: "read_file",
    description: "Read a UTF-8 file on C: (64KB cap). Secret paths are denied. Not a shell.",
    risk: "low",
    inputSchema: z.object({ path: z.string().min(1).max(500) }),
    execute: async (input) => {
      const parsed = z.object({ path: z.string().min(1).max(500) }).parse(input);
      return readDiskFile(parsed.path);
    },
  });

  registerTool({
    name: "write_file",
    description: "Write a UTF-8 file on C:. Always requires operator confirm. Secret paths denied. Not a shell.",
    risk: "high",
    inputSchema: z.object({
      path: z.string().min(1).max(500),
      content: z.string().max(200000),
    }),
    execute: async (input) => {
      const parsed = z.object({ path: z.string().min(1).max(500), content: z.string().max(200000) }).parse(input);
      return writeDiskFile(parsed.path, parsed.content);
    },
  });
}
