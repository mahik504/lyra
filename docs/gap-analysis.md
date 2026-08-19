# LYRA 1.1 — Gap analysis

Mapped against [`PRD.md`](PRD.md) after the backend-first program (HUD frozen).

This tree is original LYRA work. It does not ship another project's orb scene, hand tracker, or branding.

## Present

| PRD area | What exists | Honest limit |
| --- | --- | --- |
| Independent repo | Fresh git, origin `mahik504/lyra`, MIT | First push from MAHI’s terminal still pending |
| Product identity | Name is LYRA everywhere | Visual polish still waiting on **keep**. HUD is a harness. |
| Original orb | R3F nucleus, shells, bands; Screen 1 crimson | Driven by `LyraProvider` orb state. Do not restyle this round. |
| Session kernel | `components/lyra/LyraProvider.tsx` + `lib/lyra/session.ts` | One transcript for type and talk |
| Chat | `ChatWorkspace` → `POST /api/lyra/chat` | DEMO until `LYRA_LLM_*` is set |
| Voice | Web Speech PTT, TTS, Esc barge-in, probe | Cloud STT/TTS env is wired for READY, not a second vendor lock |
| Brain boundary | Fail-closed + symlink-aware resolve, tests | Career.md denied |
| Brain retrieval | Keyword search + provenance | Not a vector index |
| Brain writes | Propose → preview → confirm | Only inbox / capture / project progress.md |
| Models | AI SDK OpenAI-compatible + fetch failover | No key ⇒ labeled DEMO |
| Tools | Registry + HITL + web_fetch + github_read | GitHub write is preview-only |
| MCP | HTTP adapter into registry | READY only if `LYRA_MCP_HTTP_URL` set |
| Ledger | `.lyra/` SQLite or JSON | Gitignored |
| Device | Mock adapter | Not a real phone |
| Readiness | Chips flip after probes | CAMERA stays UNAVAILABLE |

## Missing / parked

- Frontend heaven (Fable + Stitch match) — new Plan after kernel merge
- Wake word, morning digest, camera gestures
- Live GitHub mutations
- Valid Gemini Studio key in `.env.local` (live `demo: false` on the glass)

## Public-product requirement

A clone must not inherit the original owner's life.

- No vault files from the owner's machine are in git.
- Starter Brain is generic (`Example Project`).
- Secrets stay in `.env.local`.
