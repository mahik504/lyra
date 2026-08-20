# LYRA 1.1 — Roadmap

Ralph-style bounded milestones. One Agent pass takes **one task**, not a whole milestone.

Contract for every task:

- Goal
- Allowed files
- Forbidden files
- Acceptance criteria
- Max iterations
- Stop when criteria are met

Source of truth: [`PRD.md`](PRD.md). Status: [`gap-analysis.md`](gap-analysis.md).
Vault spec: `C:\projects\orchestra-brain\projects\lyra\spec.md`.

Voice is a **first-class product surface** (PRD §4).

**Frontend freeze (2026-08-19):** do not restyle `components/orb/`, `ShaderGrid`, or Stitch HTML. The Grok HUD is a harness. Heaven pass is a **new Fable 5 Plan** after this kernel is on `main`.

### Quota routing (do not burn frontier models on glue)

| Work | Model | Cursor mode |
| --- | --- | --- |
| Cinematic 3D, HUD craft, motion language | **Fable 5** (parked until frontend heaven Plan) | Agent |
| New architecture (session, tools, executor, voice pipeline) | **Plan** first, then Grok / Opus | Plan → Agent |
| Agentic loops, policy, security review | Opus | Agent after spec |
| Everyday implementation, git, tests, docs, wiring | **Grok 4.6 Extra High** | Agent |
| Polish / CI after direction exists | **Antigravity Gemini 3.7 Flash High** | packet |
| It broke | same model that wrote it, or Debug | Debug |

Kernel + agent loop may merge to `main` with the harness still on the glass. Visual keep is a later Fable 5 Plan.

## M0 — Repository / ownership

**Status: done.**

## M1 — Visual system + orb state

| Task | Status |
| --- | --- |
| M1.V Screen 1 crimson + R3F orb | Harness on `main` after kernel merge. Visual keep is Fable 5. **Do not restyle in kernel passes.** |
| M1.1 Typed store drives orb | Round A (`LyraProvider`) |
| M1.2 Token pass | Parked (frontend heaven) |
| M1.3 Honest readiness | Round A–C: chips flip only after probes |

## M2 — Session + chat (demo replies)

| Task | Status |
| --- | --- |
| M2.1 Session controller | Round A (`LyraProvider`) |
| M2.2 Chat workspace | Exists; must share session with voice |
| M2.3 Demo model | Exists; failover after M5 |

## M3 — Voice (talk)

| Task | Status |
| --- | --- |
| M3.1 Push-to-talk + indicator | Round A |
| M3.2 STT into transcript | Round A (Web Speech first) |
| M3.3 TTS + barge-in | Round A |
| M3.4 Voice probe | Round A |

## M4 — Brain retrieval + primitives

| Task | Status |
| --- | --- |
| M4.1 Path security + tests | Round B |
| M4.2 Keyword search + provenance | Round B |
| M4.3 Propose → preview writes | Round B |

## M5 — Model gateway + router

| Task | Status |
| --- | --- |
| M5.1 Provider-neutral gateway | Round B |
| M5.2 Failover to demo | Round B |
| M5.3 Brain + Preferences in context | Round B |

## M6 — Tools, policy, executor, ledger

| Task | Status |
| --- | --- |
| M6.1 Tool registry | Round C |
| M6.2 Policy + approval UI | Round C |
| M6.3 Executor + ledger | Round C (SQLite / JSONL fallback) |

## M7 — Web, GitHub, MCP foundation

| Task | Status |
| --- | --- |
| M7.1 Web with citations | Round C |
| M7.2 GitHub read; mutations behind approval | Round C |
| M7.3 MCP adapter → registry | Round C |

## M8 — Gesture (optional), device mock, polish

| Task | Status |
| --- | --- |
| M8.1 Camera gestures | Out until named |
| M8.2 Mock device adapter | Round C if time |
| M8.3 Proactive suggestions | Out until named |
| M8.4 Honest README | Round C |

Wake word, spoken morning digest, Android adapter: **after** M8, only if MAHI asks.

## Next session

Prototype 1 close is the working-operator pass (VERIFY/REMEMBER/interim STT/calc/CI). After a live `demo: false` on MAHI’s key: **new Plan**, dropdown **Fable 5**, for frontend heaven (Stitch Screen 1 + orb motion). HUD stays the harness until that Plan.

## Stop conditions (every pass)

- Acceptance criteria met
- Forbidden visual files restyled → revert
- Tests or typecheck fail → fix or stop
- Urge to “just improve” working HUD without evidence → stop
