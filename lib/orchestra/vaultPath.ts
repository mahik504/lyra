import path from "node:path";

export const ALLOWED_VAULT_FILES = ["START HERE.md", "routes.md"] as const;
export type AllowedVaultFile = (typeof ALLOWED_VAULT_FILES)[number];

export function getVaultRoot(): string | null {
  const raw = process.env.ORCHESTRA_BRAIN_PATH ?? process.env.ORCHESTRA_VAULT_PATH;
  if (!raw?.trim()) return null;
  return path.resolve(raw.trim());
}

export function resolveAllowedVaultFile(root: string, relativeName: AllowedVaultFile): string {
  if (!(ALLOWED_VAULT_FILES as readonly string[]).includes(relativeName)) {
    throw new Error("not-allowed");
  }
  const rootResolved = path.resolve(root);
  const resolved = path.resolve(rootResolved, relativeName);
  if (!isInsideRoot(rootResolved, resolved)) {
    throw new Error("path-escape");
  }
  if (path.basename(resolved) !== relativeName) {
    throw new Error("path-escape");
  }
  return resolved;
}

function isInsideRoot(root: string, candidate: string): boolean {
  const rootWithSep = root.endsWith(path.sep) ? root : root + path.sep;
  const a = rootWithSep.toLowerCase();
  const b = candidate.toLowerCase();
  return b === root.toLowerCase() || b.startsWith(a);
}
