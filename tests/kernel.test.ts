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
import { splitSpoken, clipSpoken } from "../lib/lyra/spoken";
import { extractYoutubeId, extractYoutubeWatchUrl } from "../lib/media/youtube";
import { activityFromTools } from "../lib/lyra/activity";
import { runTurn } from "../lib/lyra/turn";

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

describe("spoken vs text", () => {
  it("splits a SPEAK line and keeps the long answer", () => {
    const full =
      "Here is a long research dump with citations and steps.\nSPEAK: Short spoken recap.";
    const split = splitSpoken(full);
    expect(split.text).toContain("research dump");
    expect(split.spoken).toBe("Short spoken recap.");
    expect(split.spoken.length).toBeLessThan(split.text.length);
  });

  it("never reads a long dump verbatim", () => {
    const dump = Array.from({ length: 80 }, (_, i) => `word${i}`).join(" ");
    const split = splitSpoken(dump);
    expect(split.spoken.split(" ").length).toBeLessThanOrEqual(28);
    expect(clipSpoken(dump).split(" ").length).toBeLessThanOrEqual(28);
  });
});

describe("youtube watch", () => {
  it("extracts a video id from watch and short urls", () => {
    expect(extractYoutubeId("https://www.youtube.com/watch?v=dQw4w9wgGcQ")).toBe("dQw4w9wgGcQ");
    expect(extractYoutubeWatchUrl("see youtu.be/dQw4w9wgGcQ now")).toContain("dQw4w9wgGcQ");
  });
});

describe("activity", () => {
  it("maps search tools to SEARCHING", () => {
    expect(activityFromTools(["web_search"])).toBe("SEARCHING");
    expect(activityFromTools(["read_file"])).toBe("READING");
    expect(activityFromTools([], { watching: true })).toBe("WATCHING");
  });
});

describe("direct intents", () => {
  it("does not fake phone pairing", async () => {
    const result = await runTurn({
      sessionId: "test-device",
      messages: [],
      text: "pick up the phone",
    });
    expect(result.text.toLowerCase()).toContain("not built");
    expect(result.spoken.toLowerCase()).toContain("not built");
  });

  it("embeds a pasted YouTube url", async () => {
    const result = await runTurn({
      sessionId: "test-watch",
      messages: [],
      text: "/play https://www.youtube.com/watch?v=dQw4w9wgGcQ",
    });
    expect(result.watchUrl).toContain("dQw4w9wgGcQ");
    expect(result.activity).toBe("WATCHING");
    expect(result.spoken).not.toBe(result.text);
  });

  it("proposes a Brain write for /remember", async () => {
    const result = await runTurn({
      sessionId: "test-remember",
      messages: [],
      text: "/remember save the wifi note",
    });
    expect(result.pendingApproval).toBeTruthy();
    expect(result.pendingApproval?.kind).toBe("write");
    expect(result.pendingApproval?.title).toBe("capture/lyra.md");
    expect(result.text.toLowerCase()).toContain("waiting");
  });

  it("packs the last turn when remember has no body", async () => {
    const result = await runTurn({
      sessionId: "test-remember-pack",
      messages: [
        { id: "u1", role: "user", text: "wifi is orchard-lantern", at: 1, modality: "text" },
        { id: "l1", role: "lyra", text: "I can save that if you confirm.", at: 2, modality: "text" },
      ],
      text: "save this to the Brain",
    });
    expect(result.pendingApproval?.preview).toContain("orchard-lantern");
  });

  it("asks for a note when /remember is empty", async () => {
    const result = await runTurn({
      sessionId: "test-remember-empty",
      messages: [],
      text: "/remember",
    });
    expect(result.pendingApproval).toBeNull();
    expect(result.text.toLowerCase()).toContain("what to remember");
  });
});

describe("calc", () => {
  it("evaluates numbers and parentheses without eval", async () => {
    registerBuiltinTools();
    const ok = await runTool("calc", { expression: "(1+2)*3" }, "test-calc");
    expect(ok.ok).toBe(true);
    expect(ok.result).toMatchObject({ value: 9 });
  });

  it("rejects division by zero and non-math text", async () => {
    registerBuiltinTools();
    const zero = await runTool("calc", { expression: "1/0" }, "test-calc-zero");
    expect(zero.ok).toBe(false);
    expect(zero.error).toBe("calc-div-zero");
    const bad = await runTool("calc", { expression: "process.exit()" }, "test-calc-bad");
    expect(bad.ok).toBe(false);
  });
});

describe("model routes", () => {
  it("picks Daily FAST then Complex REASONING", async () => {
    const { modelRouteId } = await import("../lib/models/gateway");
    const env = {
      LYRA_MODEL_FAST: "daily-fast",
      LYRA_MODEL_BALANCED: "shared-balanced",
      LYRA_MODEL_REASONING: "complex-think",
      LYRA_MODEL_CODING: "complex-code",
    };
    expect(modelRouteId("daily", env)).toBe("daily-fast");
    expect(modelRouteId("complex", env)).toBe("complex-think");
  });
});

describe("chat rate limit", () => {
  it("caps bursts from one client", async () => {
    const { allowChat } = await import("../lib/lyra/rateLimit");
    const ip = `test-${Date.now()}-${Math.random()}`;
    expect(allowChat(ip, 60_000, 3)).toBe(true);
    expect(allowChat(ip, 60_000, 3)).toBe(true);
    expect(allowChat(ip, 60_000, 3)).toBe(true);
    expect(allowChat(ip, 60_000, 3)).toBe(false);
  });
});
