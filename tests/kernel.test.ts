import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  assertSearchable,
  assertWritable,
  normalizeRelative,
  resolveInsideVault,
} from "../lib/orchestra/vaultPath";
import { registerBuiltinTools } from "../lib/tools/builtin";
import { getTool } from "../lib/tools/registry";
import { runTool } from "../lib/tools/executor";
import { isDeniedPath, resolveDiskPath } from "../lib/disk/guard";
import { needsApproval } from "../lib/tools/policy";
import { redactText, redactUnknown } from "../lib/events/redact";

describe("vaultPath", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "lyra-vault-"));

  it("rejects parent traversal", () => {
    expect(() => normalizeRelative("../secrets.md")).toThrow("path-escape");
    expect(() => normalizeRelative("projects/../../etc/passwd")).toThrow("path-escape");
  });

  it("rejects absolute and career files", () => {
    expect(() => normalizeRelative("C:/Windows/notepad.md")).toThrow();
    expect(() => assertSearchable("memory/career.md")).toThrow("not-allowed");
  });

  it("allows sandbox markdown and writable capture", () => {
    expect(assertSearchable("START HERE.md")).toBe("START HERE.md");
    expect(assertSearchable("projects/demo/idea.md")).toBe("projects/demo/idea.md");
    expect(assertWritable("inbox.md")).toBe("inbox.md");
    expect(assertWritable("capture/note.md")).toBe("capture/note.md");
    expect(() => assertWritable("START HERE.md")).toThrow("not-allowed");
  });

  it("stays inside the vault root", () => {
    fs.writeFileSync(path.join(root, "START HERE.md"), "# hi");
    const resolved = resolveInsideVault(root, "START HERE.md");
    expect(resolved.startsWith(root)).toBe(true);
  });

  it("rejects a new file whose parent junction leaves the vault", () => {
    const vault = fs.mkdtempSync(path.join(os.tmpdir(), "lyra-vault-in-"));
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), "lyra-vault-out-"));
    const capture = path.join(vault, "capture");
    try {
      fs.symlinkSync(outside, capture, "junction");
    } catch {
      return;
    }
    expect(() => resolveInsideVault(vault, "capture/note.md")).toThrow("path-escape");
  });
});

describe("tools", () => {
  it("rejects unknown tools", async () => {
    registerBuiltinTools();
    expect(getTool("not_a_tool")).toBeUndefined();
    const result = await runTool("not_a_tool", {}, "test-session");
    expect(result.ok).toBe(false);
    expect(result.error).toBe("unknown-tool");
  });

  it("never auto-runs high risk writes", async () => {
    registerBuiltinTools();
    const result = await runTool(
      "write_file",
      { path: "C:\\projects\\LYRA\\.lyra\\should-not-write.txt", content: "nope" },
      "test-session",
    );
    expect(result.pending).toBeDefined();
    expect(result.pending?.risk).toBe("high");
  });
});

describe("disk denylist", () => {
  it("blocks Windows, env files, and ssh", () => {
    expect(isDeniedPath("C:\\Windows\\System32\\cmd.exe")).toBe(true);
    expect(isDeniedPath("C:\\Program Files\\Git\\cmd\\git.exe")).toBe(true);
    expect(isDeniedPath("C:\\projects\\demo\\.env.local")).toBe(true);
    expect(isDeniedPath("C:\\Users\\someone\\.ssh")).toBe(true);
    expect(isDeniedPath("C:\\Users\\someone\\.ssh\\id_rsa")).toBe(true);
    expect(() => resolveDiskPath("C:\\Windows\\notepad.exe")).toThrow("disk-denied");
    expect(() => resolveDiskPath("C:\\projects\\LYRA\\.env.local")).toThrow("disk-denied");
  });

  it("blocks credential stores and private keys outside .ssh", () => {
    expect(isDeniedPath("C:\\Users\\someone\\.aws\\credentials")).toBe(true);
    expect(isDeniedPath("C:\\Users\\someone\\.aws")).toBe(true);
    expect(isDeniedPath("C:\\Users\\someone\\AppData\\Roaming\\Microsoft\\Credentials\\abc")).toBe(true);
    expect(isDeniedPath("C:\\projects\\id_rsa")).toBe(true);
    expect(isDeniedPath("C:\\projects\\id_ed25519")).toBe(true);
    expect(isDeniedPath("C:\\projects\\vault.kdbx")).toBe(true);
    expect(isDeniedPath("C:\\Users\\someone\\.git-credentials")).toBe(true);
    expect(isDeniedPath("C:\\projects\\id_rsa.pub")).toBe(false);
  });

  it("allows a normal projects path shape", () => {
    expect(isDeniedPath("C:\\projects\\LYRA\\README.md")).toBe(false);
  });
});

describe("policy", () => {
  it("never auto-runs high risk", () => {
    expect(needsApproval("high")).toBe(true);
    expect(needsApproval("low")).toBe(false);
  });
});

describe("redact", () => {
  it("strips tokens and secret keys", () => {
    expect(redactText("token sk-abcdefghijklmnopqrstuvwxyz")).toContain("[redacted]");
    expect(redactText("Gemini AIzaSyDummyKeyValue1234567890abcd")).toContain("[redacted]");
    expect(redactText("Bearer ya29.secret-token")).toContain("[redacted]");
    expect(redactUnknown({ apiKey: "secret", ok: true })).toEqual({ apiKey: "[redacted]", ok: true });
  });
});
