import fs from "node:fs";
import path from "node:path";

export class DiskDeniedError extends Error {
  constructor(message = "disk-denied") {
    super(message);
    this.name = "DiskDeniedError";
  }
}

const DENY_PREFIXES = [
  "c:\\windows",
  "c:\\program files",
  "c:\\program files (x86)",
  "c:\\programdata\\microsoft\\windows",
];

const DENY_FRAGMENTS = [
  "\\.ssh\\",
  "\\.gnupg\\",
  "\\.aws\\",
  "\\.azure\\",
  "\\google\\chrome\\user data",
  "\\microsoft\\edge\\user data",
  "\\appdata\\roaming\\mozilla\\firefox\\profiles",
  "\\microsoft\\credentials",
  "\\microsoft\\protect",
  "\\microsoft\\vault",
];

const DENY_BASENAMES = new Set([
  "ntuser.dat",
  "ntuser.dat.log1",
  "sam",
  "system",
  "security",
  "career.md",
  ".git-credentials",
  ".netrc",
  "_netrc",
]);

function winNorm(abs: string): string {
  return path.resolve(abs).replace(/\//g, "\\").toLowerCase();
}

export function diskRoot(): string {
  const raw = process.env.LYRA_DISK_ROOT?.trim();
  if (raw) return path.resolve(raw);
  return "C:\\";
}

export function isDeniedPath(absPath: string): boolean {
  const n = winNorm(absPath);
  const base = path.basename(n);
  if (base.startsWith(".env")) return true;
  if (base.endsWith(".pem") || base.endsWith(".kdbx")) return true;
  if (/^id_(rsa|dsa|ecdsa|ed25519)(\.|$)/.test(base) && !base.endsWith(".pub")) return true;
  if (DENY_BASENAMES.has(base)) return true;
  if (n.endsWith("\\career.md") || n.endsWith("/career.md")) return true;
  if (/(^|\\)\.(ssh|gnupg|aws|azure)($|\\)/.test(n)) return true;
  if (DENY_PREFIXES.some((prefix) => n === prefix || n.startsWith(`${prefix}\\`))) return true;
  if (DENY_FRAGMENTS.some((frag) => n.includes(frag))) return true;
  if (n.includes("\\system32\\config\\sam") || n.includes("\\system32\\config\\system")) return true;
  return false;
}

export function assertOnCDrive(absPath: string): void {
  const n = winNorm(absPath);
  if (n.startsWith("\\\\") || absPath.startsWith("//")) {
    throw new DiskDeniedError("disk-denied");
  }
  if (!n.startsWith("c:\\")) {
    throw new DiskDeniedError("disk-denied");
  }
}

export function resolveDiskPath(input: string): string {
  const trimmed = input.trim();
  if (!trimmed || trimmed.includes("\0")) throw new DiskDeniedError("disk-denied");
  if (trimmed.startsWith("\\\\") || trimmed.startsWith("//")) throw new DiskDeniedError("disk-denied");
  const resolved = path.resolve(trimmed);
  assertOnCDrive(resolved);
  if (isDeniedPath(resolved)) throw new DiskDeniedError("disk-denied");

  try {
    if (fs.existsSync(resolved)) {
      const real = fs.realpathSync.native(resolved);
      assertOnCDrive(real);
      if (isDeniedPath(real)) throw new DiskDeniedError("disk-denied");
    } else {
      const parent = path.dirname(resolved);
      if (fs.existsSync(parent)) {
        const realParent = fs.realpathSync.native(parent);
        assertOnCDrive(realParent);
        if (isDeniedPath(realParent)) throw new DiskDeniedError("disk-denied");
      }
    }
  } catch (error) {
    if (error instanceof DiskDeniedError) throw error;
    throw new DiskDeniedError("disk-denied");
  }

  const root = winNorm(diskRoot());
  if (!winNorm(resolved).startsWith(root) && root !== "c:\\") {
    throw new DiskDeniedError("disk-denied");
  }
  return resolved;
}

export function listDisk(dirPath: string, limit = 80): { path: string; entries: { name: string; dir: boolean }[] } {
  const abs = resolveDiskPath(dirPath);
  const stat = fs.statSync(abs);
  if (!stat.isDirectory()) throw new DiskDeniedError("not-a-directory");
  const names = fs.readdirSync(abs, { withFileTypes: true }).slice(0, limit);
  const entries = names
    .map((entry) => {
      const child = path.join(abs, entry.name);
      if (isDeniedPath(child)) return null;
      return { name: entry.name, dir: entry.isDirectory() };
    })
    .filter((row): row is { name: string; dir: boolean } => row !== null);
  return { path: abs, entries };
}

export function readDiskFile(filePath: string, maxBytes = 64_000): { path: string; text: string; truncated: boolean } {
  const abs = resolveDiskPath(filePath);
  const stat = fs.statSync(abs);
  if (!stat.isFile()) throw new DiskDeniedError("not-a-file");
  const buf = fs.readFileSync(abs);
  const slice = buf.subarray(0, maxBytes);
  if (slice.includes(0)) {
    return { path: abs, text: "[binary omitted]", truncated: true };
  }
  return { path: abs, text: slice.toString("utf8"), truncated: buf.length > maxBytes };
}

export function writeDiskFile(filePath: string, content: string): { path: string; bytes: number } {
  const abs = resolveDiskPath(filePath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const payload = content.slice(0, 200_000);
  fs.writeFileSync(abs, payload, "utf8");
  return { path: abs, bytes: Buffer.byteLength(payload) };
}
