# LYRA 1.1

MASTER PRODUCT REQUIREMENTS

Product: LYRA  
Version: 1.1 (voice-first reshape, 2026-08-19)  
Owner: MAHI  
Product class: Local-first talking AI operator  
Primary machine: Personal Windows workstation  
Primary runtime: Localhost Next.js  
Knowledge: Orchestra + Obsidian Brain (user-owned)  
Primary interface: Crimson operator HUD + R3F orb + conversation + **voice**  
Repository: `mahik504/lyra`  
Source of truth: This document  
Competitive notes (vault): `C:\projects\orchestra-brain\projects\lyra\competitive-notes.md`

Implementation rule: This document outranks convenience. Do not ship fake READY, fake models, or fake voice. Kernel (session, talk, Brain, models, tool loop, disk denylist, local ledger) is on disk. HUD/orb stay a harness until a Fable 5 frontend-heaven Plan.

## 0. What LYRA is

LYRA is a personal AI operator you can **talk to**.

It sits on the owner’s existing digital brain. It is not a chatbot skin, not a CSS orb, not an Obsidian plugin, and not a Marvel clone.

The product loop:

**Hear or read → understand → contextualize from Brain → reason → plan → approve → act → verify → remember → speak or show**

A clone of `mahik504/lyra` points at **their** vault and **their** keys. Never MAHI’s life.

### 0.1 Honest now / next / refuse

**Already on disk (localhost harness; HUD is not the Stitch lock):**

- Independent Next.js app, original R3F orb (nucleus, shells, bands), Screen 1 crimson neural-grid HUD
- Shader grid, operator chrome, SIM-labeled ticks, honest Brain READY/STANDBY
- Session kernel (`LyraProvider`): one transcript for type and talk
- DEMO conversation labeled DEMO · NOT ONLINE until `LYRA_LLM_*` is set
- Push-to-talk, Web Speech STT/TTS, barge-in; `VOICE · READY` only after probe
- Brain search + propose→preview writes; path sandbox tests
- Provider-neutral gateway (Gemini OpenAI-compat documented in `.env.example`)
- Tool registry + HITL + ledger; model tool loop (slash commands remain shortcuts)
- C: disk list/read with a secret denylist (ssh, aws, .env, Windows, browser profiles, private keys); writes need confirm. Not a shell.
- Public clone starter vault in `templates/brain`

**Next (not claimed as shipped):**

- Fable 5 / Stitch Screen 1 visual identity (harness is not heaven)
- Live Gemini on the glass until a key exists in `.env.local`
- Optional cloud TTS; wake word; digest; camera; Android

**Refuse (mistakes from the GitHub “Jarvis” set — do not build):**

- Always-on silent microphone
- Marvel / JARVIS / ULTRON product names or amber hologram clone
- Keyword `if "open youtube"` Python toys as the intelligence layer
- Fake “8 agents” that are prompt skins + keyword routing
- Committing API keys, OAuth tokens, or vault paths
- Unrestricted **shell** / OpenHands-style CodeAct as v1 (C: disk tools are not a terminal; secret paths stay denied)
- 10k+ skill dumps, MBTI/zodiac “souls”, fleet collective memory
- Overscoped README that lists FIFA widgets, astrology, and WhatsApp as if they exist
- Ice/violet as the front-desk lock (retired)

## 1. Why LYRA is better — without fake claims

Better than the reference repos on **taste, honesty, and the combination we are building**. Not better today at live voice or live tools — those are not shipped.

| They | LYRA |
| --- | --- |
| Python desktop clap-to-welcome or Wikipedia-if/else | Web operator HUD with a real 3D presence |
| Overscoped Iron Man dashboard | One visual world (Screen 1 crimson). Ghost chrome until real |
| CLI LangGraph with no talk and no taste | Talk + type on the same session, cinematic outside |
| Stanford local-agent research stack | Product, not a PyTorch-for-agents framework |
| Ultron collective memory server | One operator. Brain stays the user’s Obsidian vault |
| Awesome-list of every agent pattern | Adopt only loops we will actually run |

The honest lesson from those repos: GitHub is full of assistants that **talk without thinking** or **think without talking**. LYRA’s bar is both, with approval and a Brain that the user can open in Obsidian.

## 2. Competitive synthesis (folded)

Full write-up: vault `projects/lyra/competitive-notes.md`. Summary:

| Repo | What it is | Steal | Ignore |
| --- | --- | --- | --- |
| [hectorg2211/jarvis](https://github.com/hectorg2211/jarvis) | Double-clap → Spotify/Chrome + ElevenLabs welcome. One script. | Quality TTS, mic device probe, cooldown | Clap as the product; hardcoded personal URLs; no agent |
| [open-jarvis/OpenJarvis](https://github.com/open-jarvis/OpenJarvis) | Stanford local-first agent stack. Ollama, skills, ReAct, scheduled digest **with TTS** | Local default + cloud when needed; skill manifests; ReAct; latency as a real constraint; spoken digest as a *later* workflow | Cloning the research platform; 13k skill sync; unrestricted CodeAct; “Jarvis” persona/honorific as identity |
| [kishanrajput23/Jarvis-Desktop-Voice-Assistant](https://github.com/kishanrajput23/Jarvis-Desktop-Voice-Assistant) | Student `speech_recognition` + `pyttsx3` + Wikipedia | Voice as the surface people actually want | Keyword matching; no LLM; Marvel gif README; PyAudio hell as architecture |
| [modelscope/ultron](https://github.com/modelscope/ultron) | FastAPI Memory/Skill/Harness hubs. No voice, no HUD | Session vs durable memory; provenance; PII redaction; skill validation | ULTRON name; MBTI/zodiac; 82k skill index; fleet shared brain; self-train SFT |
| [devansh2506/JARVIS-A-Multi-Agentic-Personal-Assistant](https://github.com/devansh2506/JARVIS-A-Multi-Agentic-Personal-Assistant) | LangGraph supervisor + email/calendar/search. HITL before send. CLI | Tool-as-node; human-in-the-loop before send; one supervisor not eight personalities | “Multi-agent” marketing for three tools; no UI; no voice; Google OAuth as v1 |
| [anuragnepal1999/JARVIS](https://github.com/anuragnepal1999/JARVIS) | Always-listening Linux HUD, edge-tts, Claude, “8 agents” | Talk-without-clicking as north star; barge-in (stop TTS); spoken replies | Marvel clone; always-on mic; hardcoded API key in `jarvis_voice.py`; keyword “agents”; FIFA/CR7 dashboard; “Daddy’s home” |
| [Jenqyang/Awesome-AI-Agents](https://github.com/Jenqyang/Awesome-AI-Agents) | Landscape list | ReAct, HITL, inspectable memory, verification, provider-neutral tools | Cloning AutoGPT/OpenHands/browser-use; installing the list |

### 2.1 Matrix (LYRA target vs them)

| Axis | Toys (hector / kishan) | Anurag HUD | Devansh LangGraph | OpenJarvis | Ultron | **LYRA** |
| --- | --- | --- | --- | --- | --- | --- |
| Voice | Clap or Google STT + pyttsx3 | Always-on Google STT + edge-tts; F9 barge-in | None | Digest TTS (Cartesia/OpenAI), not a talk loop | None | **Hard requirement.** Push-to-talk default. STT + TTS. Barge-in. Visible indicator. Chat fallback. Not always-listening. |
| Agentic loop | None | Keyword route to prompt skins | Supervisor + tools | ReAct / CodeAct / scheduled | Memory/skill server, not an operator | One planner + tool registry + approval. No fake multi-agent theater. |
| Memory | None / notepad | JSON facts on disk | LangGraph checkpointer | Local traces + memory docs | Collective HOT/WARM/COLD | Session vs Brain. Vault is inspectable. No silent second memory. |
| Desktop vs web | Python script | Linux + HTML overlay | CLI | CLI + desktop GUI | Dashboard server | **Web HUD on localhost.** Not Electron v1. |
| UI | None / print | Iron Man clone | None | Utilitarian | Admin hubs | Crimson operator + R3F orb. Stitch 2D, R3F 3D. |
| Models | None | Claude Haiku hardcoded | Groq/Gemini in README vs Groq in code | Ollama local-first | DashScope/OpenAI-compatible | Provider-neutral env routes. Demo until a key exists. |
| Security | .env for TTS | **API key in source**; always-on mic | OAuth files on disk | Connectors + doctor | PII redaction (good) | Fail-closed vault paths. No committed secrets. Mic opt-in. |

## 3. Identity

Name: **LYRA**. Never ULTRON, JARVIS, or Marvel branding in the UI.

Visual lock: Stitch Screen 1 crimson neural grid (`#050609`, `#FF0000`, `#210e0b`, `#ffdad4`). Ice/violet is retired as primary. Orb is original R3F + bloom, not a CSS planet and not an inherited amber hologram. shadcn is not on the operator surface. Life OS (email, WhatsApp Cloud API, devices) lives behind **Settings**, not on the front desk.

Public clone: `.env.local` for `ORCHESTRA_BRAIN_PATH` and credentials. Starter vault in `templates/brain`. Two vaults ⇒ two assistants.

## 4. Voice — first-class product surface

**LYRA must be able to talk.** This is not a backlog nicety and not “M7 if we have time.”

A recruiter or owner demo that cannot hear LYRA speak is an incomplete operator demo, even if the HUD looks finished.

### 4.1 Required behavior (v1 talk)

1. **Push-to-talk** (hold key or hold control) starts capture. Explicit “voice session” button is allowed. Always-listening is **off** by default and is not a v1 goal.
2. **STT** turns audio into the same transcript the chat box uses. One session. Modality change must not drop context.
3. **TTS** speaks assistant replies when voice session is on. Chat-only remains available if mic or TTS is missing.
4. **Barge-in:** user can stop speech immediately (key and/or control). Orb leaves `SPEAKING`.
5. **Visible capture indicator** whenever the mic is open. No silent listen.
6. **Orb states:** `LISTENING` while capturing, `SPEAKING` while TTS plays, driven by app state not by the scene inventing cognition.
7. **Readiness:** `VOICE` is UNAVAILABLE until a probe succeeds. Chrome/Edge **Web Speech** is enough for READY (no cloud TTS key). Never paint READY when the browser has neither STT nor TTS.
8. **Latency:** do not block the HUD. Stream partial transcript if the STT backend allows it. Prefer time-to-first-audio on TTS over waiting for the full reply.
9. **Provider-neutral:** STT/TTS IDs live in `.env.local` (same pattern as LLM routes). Web Speech API may be a local fallback; cloud TTS (ElevenLabs-class quality) is allowed as config, not as a hardcoded vendor in architecture.
10. **Degrade:** no mic → chat. no TTS → text. no model → DEMO text (and DEMO speech only if we generate from the same deterministic demo strings — still labeled DEMO).

### 4.2 Voice non-goals (v1)

- Wake-word always-on (“Hey LYRA”) as the default
- Clap detection as the product
- Camera lip-read
- Shipping a British butler persona named Jarvis
- Recording conversations to a hidden store

Wake word and a spoken morning briefing (OpenJarvis digest pattern) are **later**, after push-to-talk works.

### 4.3 Suggested env (not committed)

```
LYRA_STT_PROVIDER=
LYRA_STT_API_KEY=
LYRA_TTS_PROVIDER=
LYRA_TTS_API_KEY=
LYRA_TTS_VOICE_ID=
LYRA_VOICE_ENABLED=false
```

Default `LYRA_VOICE_ENABLED=false` until the user opts in.

## 5. Surfaces

1. **Orb** — presence, state-driven  
2. **Operator HUD** — system + Brain chrome  
3. **Conversation** — type and talk, one transcript  
4. **Tool/activity** — evidence, events, approvals (ghost until M5+)  
5. **Brain/workflow** — notes, capture, project state  
6. **Settings** (later) — keys, vault path, voice, life OS

The orb never executes tools.

## 6. Architecture

```
UI (Orb · Chat · Voice · HUD · Approvals)
        │
Session controller (id, transcript, task, cancel, modality)
        │
Orchestra / policy     Brain (Obsidian)     Model router
        │
Tool / skill registry  →  adapters (web, GitHub, files, MCP)
```

Loop: UNDERSTAND → CONTEXTUALIZE → REASON → PLAN → APPROVE → ACT → VERIFY → REMEMBER

### 6.1 Agentic loop (v1)

- One **supervisor** (session + planner), not eight named personalities.
- Tools are registered with schema, risk, timeout, verification, redaction.
- Medium/high actions: propose → preview → confirm.
- Sub-agents, if any, are **tools** (email send, calendar write) with HITL — Devansh pattern — not Cosplay departments.
- No unrestricted CodeAct / shell in v1. Disk tools may read under C:\ except a secret denylist; writes wait for confirm.

### 6.2 Memory

| Class | Where | Rule |
| --- | --- | --- |
| Session | Local, clearable | Transcript, tool results, voice utterances |
| Durable Brain | Orchestra/Obsidian | Decisions, projects, capture — user can open the file |
| Cache | Optional, secondary | Never a silent second brain |

Do not dump the vault into the model. Ranked retrieval + provenance.

### 6.3 Models

Provider-neutral routes: fast / balanced / reasoning / long-context / coding / research / local fallback. IDs in env. Failover to demo or honest unavailable. Never fabricate tokens.

## 7. Orb and motion

States: STANDBY LISTENING THINKING PLANNING WAITING_FOR_APPROVAL ACTING VERIFYING SPEAKING SUCCESS ERROR CANCELLED DEGRADED

Motion communicates those states. Interruptible. Reduced motion supported. Animation is not proof of intelligence.

## 8. Brain / Orchestra

Fail-closed path sandbox. Allowlisted files until search exists. Writes: PROPOSE → PREVIEW → CONFIRM. `LYRA_AUTO_WRITE=false` default. Skills from disk are untrusted until validated. Compatible with the owner’s Orchestra notes; not a vector cloud (Layer 2 n8n/Vapi remains out of orchestra-brain).

## 9. Policy and honesty

- No fake integrations  
- No always-on surveillance  
- Secrets never in Brain notes, logs, or git  
- Partial success is a first-class outcome  
- Demo mode stays permanently available and **labeled**

## 10. V1.0 scope (implementable)

**Must:** original orb + Screen 1 HUD; chat; **talk (STT/TTS/barge-in)**; keyboard; session; typed state; Brain connect + search + preview writes; provider-neutral model; tool registry; one real tool path (start with web or files); policy + approval; verify; event ledger; honest readiness; public clone story.

**Must not block v1:** Android device control, camera gestures, LinkedIn/Instagram “intelligence”, Ralph-inside-the-product, WhatsApp, smart home, unrestricted browser agent.

**Non-goals:** universal computer control; multi-user SaaS; cloud memory; robotics; financial automation; Marvel replica.

## 11. Acceptance (talking operator)

v1 is not complete without:

1. Distinct LYRA visual identity (not a recolored inherited HUD)  
2. Chat works with no mic  
3. **With mic permission and TTS configured, the user can speak a request and hear a reply** (demo strings if no LLM — still labeled DEMO)  
4. Barge-in stops speech  
5. Voice degrades to chat when unavailable  
6. Brain connect without exposing the vault in git  
7. High-risk actions need approval  
8. No fake READY  
9. A third party can clone, set their Brain and keys, and run their own operator  

North-star workflow (after tools exist): “Check AstroVerse, compare with my notes, recommend next, update Brain after I approve” — spoken or typed.

## 12. Implementation order

Do not rewrite the app. Audit, then one story per Agent pass.

1. Keep visual lock (Screen 1 + R3F). Fable heaven is a later Plan.  
2. Finish session object if chat is still loosely wired.  
3. **Voice talk loop on the existing DEMO session** (this is the next product capability, not a polish pass).  
4. Brain search + preview writes.  
5. Model gateway + failover.  
6. Tool registry + policy + executor + ledger.  
7. Web research with citations, then GitHub read, then MCP adapter.  
8. Optional camera gestures.  
9. Mock device.  
10. Public README honesty pass.

Cursor: do not dump this whole PRD into an implement chat. One user story per pass.

## 13. Public positioning

LYRA — a local-first talking AI operator: holographic HUD, user-owned Obsidian Brain, permissioned tools.

README must say what works today. Do not market voice, tools, or live models as shipped until they are.

## 14. Final loop

UNDERSTAND · CONTEXTUALIZE · REASON · PLAN · APPROVE · ACT · VERIFY · REMEMBER · **SPEAK**
