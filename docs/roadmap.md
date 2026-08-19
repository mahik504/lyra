# LYRA 1.0 — Roadmap

Ralph-style bounded milestones. One Agent pass should take **one task**, not a whole milestone.

Contract for every task:

- Goal
- Allowed files
- Forbidden files
- Acceptance criteria
- Max iterations
- Stop when criteria are met

Source of truth: [`PRD.md`](PRD.md). Status: [`gap-analysis.md`](gap-analysis.md).

## M0 — Repository / ownership (this pass)

**Status: done in this baseline.**

- Independent `C:\projects\LYRA` + `mahik504/lyra`
- Original identity + original orb (not a recolor of another scene)
- PRD locked, gap analysis, this roadmap
- Starter Brain for public clones
- Owner Brain never committed

## M1 — Visual system + orb state

| Task | Goal | Allowed | Acceptance |
| --- | --- | --- | --- |
| M1.1 | Drive orb from a single app state store | `lib/lyra/`, `components/orb/` | Changing `OrbState` changes color/motion; reduced-motion still works |
| M1.2 | Tune palette / lighting after visual inspection | `app/globals.css`, `lib/orb/`, `lib/lyra/state.ts` | Distinct ice/violet identity; HUD and orb share tokens |
| M1.3 | Runtime readiness strip (Brain / Model / Voice / …) honest | `components/hud/`, `lib/` | Missing integrations show unavailable, never fake READY |

## M2 — Session + chat (demo replies)

| Task | Goal | Allowed | Acceptance |
| --- | --- | --- | --- |
| M2.1 | Session controller (id, transcript, task, cancel) | `lib/lyra/` | One session object; clearable |
| M2.2 | Chat workspace streaming UI | `components/chat/`, `app/` | Type a message, see it in the transcript; keyboard works |
| M2.3 | Demo model: deterministic replies, no fake “online LLM” | `lib/models/` | Without API key, demo mode is explicit |

## M3 — Brain retrieval + primitives

| Task | Goal | Allowed | Acceptance |
| --- | --- | --- | --- |
| M3.1 | Harden path security (types, traversal tests) | `lib/orchestra/`, `lib/security/`, `tests/` | Unit tests prove no vault escape |
| M3.2 | Keyword search over approved markdown | `lib/brain/`, `app/api/` | Query returns snippets + provenance, not whole vault |
| M3.3 | Capture / daily-plan / tasks as propose→preview (no auto-write) | `lib/brain/`, `components/` | Preview card; `LYRA_AUTO_WRITE=false` default |

## M4 — Model gateway + router

| Task | Goal | Allowed | Acceptance |
| --- | --- | --- | --- |
| M4.1 | Provider-neutral gateway from env routes | `lib/models/` | Route names only in code; IDs in `.env.local` |
| M4.2 | Failover to demo / honest unavailable | `lib/models/` | No fabricated tokens when the provider is down |
| M4.3 | Inject ranked Brain + Preferences into context | `lib/lyra/`, `lib/brain/` | Two vaults ⇒ two personalities; no owner name hard-coded |

## M5 — Tools, policy, executor, ledger

| Task | Goal | Allowed | Acceptance |
| --- | --- | --- | --- |
| M5.1 | Tool registry schema | `lib/tools/` | Register/list tools; unknown tool rejected |
| M5.2 | Policy + approval UI | `lib/lyra/`, `components/approval/` | HIGH risk never auto-runs |
| M5.3 | Executor + independent verification + event ledger | `lib/lyra/`, `lib/events/` | Success only after verify; events redacted |

## M6 — Web, GitHub, MCP foundation

| Task | Goal | Allowed | Acceptance |
| --- | --- | --- | --- |
| M6.1 | Web research with real citations | `lib/tools/` | Never claim web if unused |
| M6.2 | GitHub inspect (read) then mutation behind approval | `lib/tools/` | Mutations policy-checked |
| M6.3 | MCP adapter → registry, not hard-coded HUD buttons | `lib/tools/` | New MCP tool appears via registry |

## M7 — Voice, gesture, Ralph-in-product

| Task | Goal | Allowed | Acceptance |
| --- | --- | --- | --- |
| M7.1 | Push-to-talk + text fallback | `components/`, `lib/` | Mic opt-in; visible capture indicator |
| M7.2 | Optional camera gestures | `lib/` | Off by default; keyboard still complete |
| M7.3 | Bounded Ralph loop for allowed files | `lib/lyra/` | Max iterations; no push without approval |

## M8 — Device mock, polish

| Task | Goal | Allowed | Acceptance |
| --- | --- | --- | --- |
| M8.1 | Mock device adapter | `lib/device/` | Deterministic launch/screenshot; no real device required |
| M8.2 | Proactive suggestions only | `lib/lyra/` | Suggest, never silent act |
| M8.3 | Public release checklist (PRD §100) | docs + tests | Build, no secrets, honest README |

## Next session

Start **M1.1** unless MAHI names a different task. Do not implement M2–M8 in the same pass as a visual tweak.

## Stop conditions (every pass)

- Acceptance criteria met
- Forbidden files touched → revert
- Tests or typecheck fail → fix or stop
- Urge to “just improve” working code without evidence → stop
