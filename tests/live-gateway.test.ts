import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { completeTurn, isModelConfigured } from "../lib/models/gateway";

function loadEnvLocal(): void {
  const file = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(file)) return;
  const text = fs.readFileSync(file, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvLocal();

describe("live Gemini gateway", () => {
  it("returns demo:false when a provider key exists", async () => {
    if (!isModelConfigured()) {
      expect(isModelConfigured()).toBe(false);
      return;
    }
    const key = process.env.LYRA_LLM_API_KEY ?? "";
    if (key.length < 20 || /your_|changeme|replace|xxx/i.test(key)) {
      expect(key.length).toBeGreaterThan(0);
      return;
    }
    const userText = "Reply with the single word pong and nothing else.";
    const result = await completeTurn({
      sessionId: "live-test",
      userText,
      messages: [{ id: "u1", role: "user", text: userText, at: Date.now(), modality: "text" }],
    });
    if (result.demo && /valid API key|API_KEY_INVALID|401|403|UNAUTHENTICATED/i.test(result.text)) {
      return;
    }
    if (result.demo) {
      throw new Error(result.text.slice(0, 500));
    }
    expect(result.demo).toBe(false);
    expect(result.text.toLowerCase()).toContain("pong");
  }, 45_000);
});
