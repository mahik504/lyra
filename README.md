# LYRA

A local-first personal AI operator you can talk to. Holographic orb (current HUD is a harness), conversation, Orchestra / Obsidian Brain, Gemini-or-any OpenAI-compatible model, and permissioned tools on your machine.

Identity lives in **your** notes. After clone, point LYRA at **your** Brain and **your** keys.

Stitch Screen 1 crimson is still the visual lock. Do not treat the current glass as the final look. Next visual pass is a Fable 5 Plan.

## What works today

Honest list.

- Original LYRA orb (R3F) + Screen 1 crimson HUD harness
- One session for type and talk (`LyraProvider`)
- DEMO replies until a model key exists; live Gemini via OpenAI-compat URL
- Push-to-talk (hold Space / HOLD TO TALK), Web Speech STT/TTS, Esc barge-in. `VOICE · READY` after browser probe — no TTS HTTP key required
- Brain search with file provenance; preview writes (`inbox.md`, `capture/*.md`, `projects/*/progress.md`)
- The model can call tools (search, fetch, GitHub read, web search, list/read C:). Slash commands remain shortcuts, not the intelligence
- C: disk list/read with a secret denylist (ssh, `.env*`, `.aws`, Windows, browser profiles, private keys). Writes wait for confirm. Not a shell
- GitHub write is preview-only. MCP HTTP adapter if `LYRA_MCP_HTTP_URL` is set
- Local ledger in `.lyra/`

**Not claimed:** always-on mic, live GitHub mutations, unrestricted shell, frontend heaven.

## Run

```bash
git clone https://github.com/mahik504/lyra.git
cd lyra
npm install
copy .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Free Gemini (chat)

1. Create a key at [Google AI Studio](https://aistudio.google.com/apikey)
2. In `.env.local` (never commit):

```
LYRA_LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
LYRA_LLM_API_KEY=your_studio_key
LYRA_MODEL_BALANCED=gemini-2.5-flash
```

Use a Gemini model name, not `gpt-4o`. Docs: [OpenAI compatibility](https://ai.google.dev/gemini-api/docs/openai). Groq (`https://api.groq.com/openai/v1`) is the fallback if Studio quota dies.

Voice READY is Chrome/Edge Web Speech. Optional Gemini TTS later via `LYRA_TTS_*`.

## Controls

- Drag orbit, scroll zoom, `R` reset, `O` rail, `/` focuses the field
- Hold **Space** (when not typing) or **HOLD TO TALK**. **Esc** / **STOP** barge-in
- Shortcuts: `/search` `/fetch` `/github` `/capture` `/gh-write` — or just ask; the live model picks tools

## Tests

```bash
npm test
npx playwright test
```

## License

MIT. Copyright Mahaveer Singh Gehlot. See [`LICENSE`](LICENSE) and [`NOTICE.md`](NOTICE.md).
