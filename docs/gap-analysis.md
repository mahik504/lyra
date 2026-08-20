# LYRA 1.1 — Gap analysis

Mapped against [`PRD.md`](PRD.md) after Prototype 1 close (understand → verify → remember on the existing kernel).

This tree is original LYRA work. It does not ship another project's orb scene, hand tracker, or branding.

## Present

| PRD area | What exists | Honest limit |
| --- | --- | --- |
| Independent repo | Fresh git, origin `mahik504/lyra`, MIT, GitHub Actions `ci.yml` | Push from MAHI’s terminal after live test |
| Product identity | Name is LYRA everywhere | Visual polish still waiting on **keep**. HUD is a harness. |
| Original orb | R3F volume nucleus + Screen 1 crimson | Functional HUD only this pass (interim STT, VERIFYING/SUCCESS). No Fable restyle. |
| Session kernel | `LyraProvider` + `lib/lyra/session.ts` | One transcript for type and talk |
| Chat | `ChatWorkspace` → `POST /api/lyra/chat` | DEMO until `LYRA_LLM_*` probes LIVE. In-memory rate limit. |
| Voice | Web Speech PTT, interim under MIC OPEN, TTS, Esc barge-in | Cloud STT/TTS env is wired for READY, not a second vendor lock |
| VERIFY / SUCCESS | Orb pulses after tools return | Skipped when a write is waiting for confirm |
| REMEMBER | `/remember` and “save this to the Brain” → HITL write | `LYRA_AUTO_WRITE` stays false |
| Brain boundary | Fail-closed + symlink-aware resolve, tests | Career.md denied |
| Brain retrieval | Keyword search + provenance | Not a vector index |
| Brain writes | Propose → preview → confirm | Only inbox / capture / project progress.md |
| Models | Daily FAST\|\|BALANCED; Complex REASONING\|\|CODING\|\|BALANCED; one gateway | No key ⇒ labeled DEMO |
| Tools | Registry + HITL + web + GitHub read + calc + disk | GitHub write is preview-only |
| MCP | HTTP adapter into registry | READY only if `LYRA_MCP_HTTP_URL` set |
| Ledger | `.lyra/` SQLite or JSON | Gitignored |
| Device | Mock adapter | Not a real phone |
| Settings | `/settings` connections, OS alarm · UNAVAILABLE | No Windows alarm implementation |
| Readiness | Chips flip after probes | CAMERA stays UNAVAILABLE. No SIM ticks. |

## Missing / parked

- Frontend heaven (Fable + Stitch match) — new Plan after Prototype 1 is real
- Wake word, clap, MediaPipe, morning digest, camera gestures
- Live GitHub mutations, unrestricted shell, Android, WhatsApp, Spotify OAuth
- Valid Gemini Studio key on this PC — unreliable; Prototype 1 live path is local OmniRoute `/v1`. Clones still need their own gateway key.

## Public-product requirement

A clone must not inherit the original owner's life.

- No vault files from the owner's machine are in git.
- Starter Brain is generic (`Example Project`).
- Secrets stay in `.env.local`.
