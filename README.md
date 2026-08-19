# LYRA

A local-first personal AI operator. Holographic orb, conversational workspace, Orchestra / Obsidian Brain, provider-neutral models, and permissioned tools on your machine.

LYRA is not a chatbot skin. It is meant to become the main interface for thinking, research, planning, coding, knowledge, and verified actions — always with your notes as the source of truth.

**Public clone:** this repo is meant to run for *you*. It does not ship anyone else's vault, projects, or API keys. After clone you point LYRA at **your** Brain and **your** model credentials. A friend who writes content gets a content-shaped assistant because their vault says so. Someone who codes gets a coding-shaped assistant because *their* vault says so. Identity lives in notes, never in the application binary.

## What works today (M0)

- Original LYRA orb (Three.js): nucleus, shells, asymmetric bands, point cloud, typed `STANDBY` state
- Operator HUD: reads an allowlisted Brain (`START HERE.md`, `routes.md`) over a local API
- Safe vault path resolution (fail closed, no traversal)
- Demo surface without a model: orb + HUD still run if Brain or LLM is missing
- Independent repository: `mahik504/lyra`

Chat, model routing, tools, approvals, voice, and GitHub actions are specified in [`docs/PRD.md`](docs/PRD.md) and sequenced in [`docs/roadmap.md`](docs/roadmap.md). They are not claimed as shipped.

## Run

```bash
git clone https://github.com/mahik504/lyra.git
cd lyra
npm install
copy .env.example .env.local   # Windows
# cp .env.example .env.local  # macOS / Linux
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without a vault path the orb still runs. The HUD stays `BRAIN · STANDBY`.

## Configure your Brain

1. Copy [`templates/brain`](templates/brain) to a folder **outside** this repo, or point at an existing Obsidian / Orchestra vault that has `START HERE.md` and `routes.md`.
2. Set `ORCHESTRA_BRAIN_PATH` in `.env.local` to that folder.
3. Edit `Preferences.md` and project notes so LYRA learns *your* work, not the starter example.

The API never serves the rest of the vault. Do not put secrets in notes. Do not deploy this HUD against a private brain you do not intend to expose.

## Configure models (later milestones)

Keep provider IDs in `.env.local`:

```
LYRA_LLM_BASE_URL=
LYRA_LLM_API_KEY=
LYRA_MODEL_FAST=
LYRA_MODEL_BALANCED=
LYRA_MODEL_REASONING=
```

Architecture stays provider-neutral. Local-first: private notes stay on disk unless you explicitly use an external provider for a task.

## Controls

- Drag to orbit, scroll to zoom, `R` to reset, `+` / `−` to zoom
- `O` shows or hides the Brain HUD

Camera / voice stay opt-in in later milestones. Nothing listens in the background.

## Layout

- `components/orb/` — original orb surface
- `components/hud/` — Brain / operator HUD
- `lib/orb/` — Three.js scene
- `lib/lyra/state.ts` — typed orb and task states
- `lib/orchestra/` — vault whitelist + markdown parse
- `app/api/operator/` — local JSON for the HUD
- `docs/PRD.md` — source of truth
- `templates/brain/` — starter vault for clones

## License

MIT. Copyright Mahaveer Singh Gehlot. See [`LICENSE`](LICENSE) and [`NOTICE.md`](NOTICE.md).
