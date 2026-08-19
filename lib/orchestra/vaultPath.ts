import fs from "node:fs";
import path from "node:path";

export const ALLOWED_VAULT_FILES = ["START HERE.md", "routes.md"] as const;
export type AllowedVaultFile = (typeof ALLOWED_VAULT_FILES)[number];

const DENIED_RELATIVE = new Set(["memory/career.md", "memory/local-notes.md"]);

const SEARCHABLE = [
  /^START HERE\.md$/i,
  /^routes\.md$/i,
  /^Preferences\.md$/i,
  /^WORKFLOW\.md$/i,
  /^inbox\.md$/i,
  /^projects\/[^/]+\/[^/]+\.md$/i,
  /^projects\/[^/]+\/.+\.md$/i,
  /^templates\/.+\.md$/i,
  /^capture\/[^/]+\.md$/i,
];

const WRITABLE = [/^inbox\.md$/i, /^capture\/[A-Za-z0-9._-]+\.md$/i, /^projects\/[A-Za-z0-9._-]+\/progress\.md$/i];

export function getVaultRoot(): string | null {
  const raw = process.env.ORCHESTRA_BRAIN_PATH ?? process.env.ORCHESTRA_VAULT_PATH;
  if (!raw?.trim()) return null;
  return path.resolve(raw.trim());
}

export function isInsideRoot(root: string, candidate: string): boolean {
  const rootWithSep = root.endsWith(path.sep) ? root : root + path.sep;
  const a = rootWithSep.toLowerCase();
  const b = candidate.toLowerCase();
  return b === root.toLowerCase() || b.startsWith(a);
}

export function normalizeRelative(relativeName: string): string {
  const cleaned = relativeName.replace(/\\/g, "/").replace(/^\/+/, "").trim();
  if (!cleaned || cleaned.includes("\0")) {
    throw new Error("path-escape");
  }
  const parts = cleaned.split("/");
  if (parts.some((part) => part === "" || part === "." || part === "..")) {
    throw new Error("path-escape");
  }
  if (parts.some((part) => part === ".." || part.includes(":"))) {
    throw new Error("path-escape");
  }
  return parts.join("/");
}

export function resolveAllowedVaultFile(root: string, relativeName: AllowedVaultFile): string {
  if (!(ALLOWED_VAULT_FILES as readonly string[]).includes(relativeName)) {
    throw new Error("not-allowed");
  }
  return resolveInsideVault(root, relativeName);
}

export function resolveInsideVault(root: string, relativeName: string): string {
  const relative = normalizeRelative(relativeName);
  const rootResolved = path.resolve(root);
  const resolved = path.resolve(rootResolved, relative.split("/").join(path.sep));
  if (!isInsideRoot(rootResolved, resolved)) {
    throw new Error("path-escape");
  }
  let realRoot = rootResolved;
  let realFile = resolved;
  try {
    realRoot = fs.realpathSync.native(rootResolved);
  } catch {
    realRoot = rootResolved;
  }
  try {
    if (fs.existsSync(resolved)) {
      realFile = fs.realpathSync.native(resolved);
    } else {
      realFile = realpathExistingAncestor(path.dirname(resolved));
    }
  } catch {
    throw new Error("path-escape");
  }
  if (!isInsideRoot(realRoot, realFile) && !isInsideRoot(realRoot, path.dirname(realFile))) {
    throw new Error("path-escape");
  }
  return resolved;
}

function realpathExistingAncestor(start: string): string {
  let current = start;
  for (let i = 0; i < 32; i += 1) {
    try {
      if (fs.existsSync(current)) {
        return fs.realpathSync.native(current);
      }
    } catch {
      throw new Error("path-escape");
    }
    const parent = path.dirname(current);
    if (parent === current) return current;
    current = parent;
  }
  throw new Error("path-escape");
}

export function assertSearchable(relativeName: string): string {
  const relative = normalizeRelative(relativeName);
  if (DENIED_RELATIVE.has(relative.toLowerCase().replace(/\\/g, "/"))) {
    throw new Error("not-allowed");
  }
  if (!relative.toLowerCase().endsWith(".md")) {
    throw new Error("not-allowed");
  }
  if (!SEARCHABLE.some((rule) => rule.test(relative))) {
    throw new Error("not-allowed");
  }
  return relative;
}

export function assertWritable(relativeName: string): string {
  const relative = normalizeRelative(relativeName);
  if (!WRITABLE.some((rule) => rule.test(relative))) {
    throw new Error("not-allowed");
  }
  return relative;
}

export function listSearchableMarkdown(root: string): string[] {
  const found: string[] = [];
  walk(root, root, found);
  return found;
}

function walk(root: string, dir: string, found: string[]): void {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (!isInsideRoot(root, full)) continue;
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".git" || entry.name === ".obsidian") continue;
      walk(root, full, found);
      continue;
    }
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".md")) continue;
    const relative = path.relative(root, full).replace(/\\/g, "/");
    try {
      assertSearchable(relative);
      found.push(relative);
    } catch {
      // skip
    }
  }
}
