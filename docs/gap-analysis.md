# LYRA 1.0 — Gap analysis

Mapped against [`PRD.md`](PRD.md) after the independent `C:\projects\LYRA` baseline (M0).

This tree is original LYRA work. It does not ship another project's orb scene, hand tracker, or branding.

## Present

| PRD area | What exists | Honest limit |
| --- | --- | --- |
| Independent repo | Fresh git history, origin `mahik504/lyra`, MIT (Mahaveer Singh Gehlot) | Remote is still empty until first push |
| Product identity | Name is LYRA everywhere; no inherited assistant names in UI | Visual polish still M1 work |
| Original orb | `lib/orb/createLyraOrb.ts` — nucleus, shells, asymmetric bands, filaments, point cloud, signal ring; ice/violet palette | Motion language per full state set is still thin; only `STANDBY` is wired from the page |
| Typed state | `lib/lyra/state.ts` orb + task enums | No session controller consuming them yet |
| HUD | `components/hud/OperatorHud.tsx` — Brain READY/STANDBY, focus, projects, routes | Read-only; two allowlisted files |
| Keyboard | Drag/scroll/R/+/-/O | No chat input, no voice, no camera |
| Brain boundary | `lib/orchestra/vaultPath.ts` fail-closed path check | No symlink extra checks, no write path, no file-type allowlist beyond two names |
| Brain retrieval | Parses `START HERE.md` product table + `routes.md` | No search, capture, tasks, daily plan |
| Graceful degradation | Missing vault → HUD STANDBY; orb still runs | No model/demo chat path yet |
| Local-first config | `.env.example` vault + LLM placeholders; `.gitignore` blocks `.env*` | LLM vars unused until M4 |
| Public clone | `templates/brain` starter vault; README clone-and-run | First-run wizard not built |
| Docs | PRD, this gap file, roadmap | Tests folder empty |

## Missing

Everything else in PRD §88–91, including:

- Session controller, chat workspace, streaming
- Voice, TTS, interruption
- Camera / gesture (opt-in)
- Full Brain primitives (search, capture, writes with preview)
- Context engine + provenance UI
- Provider-neutral model gateway + router + failover
- Tool registry, skills, policy, planner, executor, verification, event ledger, recovery, approval cards
- Web research, GitHub, MCP
- Demo Mode (mock model/tools)
- Ralph-bounded development loops inside the product
- Android mock adapter
- Automated tests
- First-run setup UI

## Reuse vs replace

| Source | Decision |
| --- | --- |
| Orchestra allowlist + markdown parse | **Keep and extend** (original LYRA Brain sliver) |
| Next.js / React / Three.js scaffold | **Keep** (libraries, not product identity) |
| Operator HUD data flow | **Keep**, restyle already applied |
| Any prior amber hologram / copied scene | **Not in this repo** — original orb from M0 |

## Public-product requirement

A clone must not inherit the original owner's life. Today:

- No vault files from the owner's machine are in git.
- Starter Brain is generic (`Example Project`).
- Personalization from `Preferences.md` is specified, not yet consumed by a model.

Until M4, “trains like me” means: the HUD reflects *whoever's* `START HERE.md` is configured. Model-level personalization waits on the gateway.
