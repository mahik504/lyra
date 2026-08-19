# LYRA 1.0

MASTER PRODUCT REQUIREMENTS, ARCHITECTURE & IMPLEMENTATION PROMPT

Product: LYRA  
Version: 1.0  
Owner: MAHI  
Codename: LYRA / Orchestra Operator  
Product class: Local-first personal AI operating system / multimodal AI operator  
Primary machine: Personal Windows workstation  
Primary runtime: Localhost  
Core knowledge substrate: Orchestra + Obsidian Brain  
Primary interface: Custom holographic operator surface + conversational workspace  
Development environment: Cursor + local AI/model ecosystem + Ralph-style iterative execution loops  
Repository target: mahik504/lyra  
Source of truth: This document  
Implementation rule: Architecture and product decisions in this document outrank convenience, shortcuts, or individual feature requests unless explicitly superseded by MAHI.

## 0. EXECUTIVE PRODUCT DEFINITION

LYRA is a personal AI operating layer that sits on top of the owner's existing digital brain and workflow.

It is not a chatbot with a futuristic UI.  
It is not merely a 3D orb.  
It is not merely an Obsidian plugin.  
It is not merely an autonomous agent.

It is the combination of:

PERSONAL CONTEXT + MULTIMODAL AI + ORCHESTRATION + TOOLS + KNOWLEDGE + EXECUTION + VERIFICATION

LYRA should become the owner's main interface for:

- thinking;
- researching;
- planning;
- coding;
- project management;
- knowledge management;
- task execution;
- information retrieval;
- external platform analysis;
- controlled digital actions.

The long-term experience should resemble the practical version of a cinematic personal AI operator:

Speak, type, gesture, or ask LYRA to do something. LYRA understands the request in the context of the owner's life and projects, retrieves the right knowledge, chooses the right model and tools, reasons about the task, presents a plan when necessary, performs approved actions, verifies results, and records useful knowledge back into the owner's Brain.

The defining product loop is:

UNDERSTAND → CONTEXTUALIZE → REASON → PLAN → APPROVE → ACT → VERIFY → REMEMBER

## 1. CORE PHILOSOPHY

LYRA must follow these principles:

### 1.1 Cinematic outside, serious engineering underneath

The UI may feel futuristic and alive.  
The backend must be: structured; deterministic where possible; schema-driven; observable; permissioned; testable; recoverable; modular.

### 1.2 Context before action

LYRA should not treat every request as an isolated prompt. It must first determine whether relevant context exists in: current session; Orchestra; Obsidian; project state; previous decisions; connected tools; external sources.

### 1.3 Local-first

Private information belongs on the local machine unless the user explicitly uses an external provider.

### 1.4 User-owned knowledge

The owner's Orchestra/Obsidian Brain remains the source of truth. LYRA should not silently create a second hidden memory universe.

### 1.5 Tool-driven execution

LYRA may reason broadly but may execute narrowly. No free-form model output should directly become a system command.

### 1.6 Evidence over appearance

Animation is not proof. A beautiful orb state cannot mean “successful.” Only actual execution results and verification signals determine success.

### 1.7 Honest failure

If LYRA cannot access something, it says so. If an action is unverified, it says so. If an integration is unavailable, only that capability degrades.

### 1.8 Progressive capability

LYRA grows from: Assistant → Context-aware assistant → Personal operator → Tool orchestrator → Workflow operator → Personal AI OS

## 2. PRODUCT VISION

LYRA should become the owner's digital operating companion.

The system should understand that the owner has: projects; repositories; experiments; notes; decisions; research; tasks; ideas; plans; recurring workflows; preferences; external tools.

For example, a request such as:

“LYRA, check what's changed in AstroVerse, look at relevant research from the last few days, compare it with what I already know, tell me what matters, then update the project notes after I approve.”

must eventually be a single coherent LYRA workflow.

Not: chat → manually copy → browser → manually search → Obsidian

but: LYRA → context → research → analysis → recommendation → approval → action → verification → Brain update

## 3. PRODUCT IDENTITY

### 3.1 Name

LYRA

The product must not use:

- ULTRON as the visible assistant name;
- JARVIS as the visible assistant name;
- Marvel branding;
- inherited project branding.

“LYRA” is the product identity.

## 4. ORIGINALITY REQUIREMENT

The current visual reference may have inspired LYRA, but LYRA 1.0 must evolve into a distinct product implementation.

The following must become original LYRA work:

- product identity;
- visual system;
- orb geometry;
- orb materials;
- lighting;
- particle behavior;
- motion language;
- HUD layout;
- typography;
- information architecture;
- UI components;
- interaction states;
- assistant rail;
- chat system;
- status system;
- tool surfaces;
- approval experience;
- architecture;
- orchestration engine;
- Brain layer;
- model layer;
- tool registry;
- execution framework.

Do not merely: recolor the existing orb; rename components; replace Jarvis with Lyra; keep the same scene composition; keep the same HUD structure; keep identical CSS/layout; keep copied interaction semantics merely to appear different.

The result should feel like a new product built around the same general idea of a holographic AI interface, not a renamed copy.

## 5. UPSTREAM / LICENSE INTEGRITY

The public LYRA repository must be independent.

Do not:

- create a GitHub fork;
- keep a fork relationship;
- push to any upstream repository;
- claim authorship of third-party code that remains unchanged.

The project may be implemented as a fresh LYRA repository.

However, if code distributed in LYRA remains derived from an MIT-licensed source, the legally required MIT license/copyright notice must remain where required.

The product UI, README presentation, architecture and branding should be LYRA.

Required third-party attribution should live in appropriate: LICENSE; NOTICE; attribution documentation; without contaminating the product experience with upstream branding.

The intended public story is:

LYRA is MAHI's personal AI operator and workflow system.

Never claim that all historical code or every underlying library was originally authored by MAHI.

## 5.1 PUBLIC CLONE, PRIVATE BRAIN

LYRA is a public product. Anyone who clones `mahik504/lyra` should be able to run their **own** operator.

- The git tree contains no owner's vault, API keys, or private paths.
- First run uses `.env.local` for `ORCHESTRA_BRAIN_PATH` and model credentials.
- A starter vault lives in `templates/brain` so a clone has a working Brain shape without inheriting the author's life.
- Personalization (coding vs writing vs research) comes from that user's Brain (`Preferences.md`, projects, decisions), never from hard-coded owner identity.
- Two people running the same binary must get two different assistants if they have two different vaults.

## 6. SYSTEM ARCHITECTURE

LYRA consists of the following major layers:

```
                        ┌──────────────────────────┐
                        │        LYRA UI           │
                        │ Orb · Chat · Voice · HUD │
                        │ Gesture · Approvals      │
                        └────────────┬─────────────┘
                                     │
                        ┌────────────▼─────────────┐
                        │     SESSION CONTROLLER   │
                        └────────────┬─────────────┘
                                     │
              ┌──────────────────────┼──────────────────────┐
              │                      │                      │
      ┌───────▼────────┐    ┌────────▼────────┐    ┌────────▼────────┐
      │ ORCHESTRA       │    │ BRAIN / CONTEXT │    │ MODEL ROUTER    │
      │ Planner         │    │ Obsidian        │    │ Fast            │
      │ Policy          │    │ Retrieval       │    │ Balanced        │
      │ Executor        │    │ Memory          │    │ Reasoning       │
      │ Event Ledger    │    │ Knowledge Write │    │ Long Context    │
      └───────┬────────┘    └────────┬────────┘    │ Coding/Research │
              │                      │             └────────┬────────┘
              └──────────────┬───────┴─────────────────────┘
                             │
                    ┌────────▼─────────┐
                    │ TOOL / SKILL /   │
                    │ ADAPTER REGISTRY │
                    └────────┬─────────┘
                             │
       Web · GitHub · Obsidian · MCP · Device · Browser · Platform · Files · Skills · Android
```

The orb must never directly execute tools.

## 7. UI ARCHITECTURE

LYRA has five primary interface surfaces.

### 7.1 Orb

The visual presence.

### 7.2 Operator HUD

System state, task state and intelligence context.

### 7.3 Conversation workspace

Chat, transcript, reasoning summary, results.

### 7.4 Tool/activity surface

Execution details, events, evidence and approvals.

### 7.5 Brain/workflow surface

Context, notes, project state and knowledge actions.

The interface should remain visually light. Do not turn LYRA into a conventional SaaS dashboard.

## 8. LYRA ORB 1.0

The orb must be completely redesigned to establish a distinct LYRA visual identity.

### 8.1 Design goal

The visual language should communicate: deep-space intelligence + advanced instrumentation + personal AI presence

rather than: Marvel replica + amber hologram clone

### 8.2 Proposed palette

Primary base: `#050609` `#090B11` `#10131B`  
Primary light: `#B9F6FF`  
Secondary: `#7C5CFF`  
Intelligence highlight: `#D8C7FF`  
Success: `#75F6B2`  
Warning: `#FFC857`  
Error: `#FF5C7A`

These are starting values, not sacred constants. The final palette should be tuned visually.

### 8.3 Orb geometry

Do not simply recolor the old geometry. LYRA should have a distinct visual structure.

Potential concept:

- central intelligence nucleus;
- layered translucent shells;
- asymmetric orbital bands;
- procedural energy filaments;
- sparse point cloud;
- subtle volumetric depth;
- dynamic signal rings;
- context-dependent geometry.

Do not overload the scene. The orb should remain recognizable at a glance.

## 9. ORB STATE MACHINE

The orb must be driven by typed application state.

Minimum states:

STANDBY LISTENING THINKING PLANNING WAITING_FOR_APPROVAL ACTING VERIFYING SPEAKING SUCCESS ERROR CANCELLED DEGRADED

The orb must not independently invent application state. The application state is authoritative.

## 10. MOTION SYSTEM

Motion must communicate meaning.

- STANDBY: Low-energy ambient movement.
- LISTENING: Responsive energy around the core.
- THINKING: Dynamic internal activity.
- PLANNING: Structured orbit / scanning behavior.
- WAITING_FOR_APPROVAL: Focused attention state.
- ACTING: Directional progress.
- VERIFYING: Inspection / scanning motion.
- SUCCESS: Controlled confirmation.
- ERROR: Distinct visual interruption.
- CANCELLED: Graceful unwind.

Animation must: be interruptible; support reduced motion; not block interaction; not pretend to represent actual internal model cognition.

## 11. MULTIMODAL INPUT

LYRA supports:

**Voice** — push-to-talk; explicit voice session; speech recognition; TTS; interruption; text fallback.  
**Chat** — free-form conversation; structured tasks; follow-up questions; research; project operations.  
**Gesture** — Initial: orb rotation; zoom; navigation. Future: select; dismiss; approve; context gestures. Camera is opt-in.  
**Keyboard** — All critical operations must remain keyboard accessible.

## 12. MULTIMODAL CONTINUITY

A single task must survive modality changes.

Example: VOICE → CHAT → TOOL → VOICE → BRAIN UPDATE

The user should never need to repeat context simply because the interface changed.

## 13. SESSION CONTROLLER

The session controller owns: session ID; active user request; transcript; task; task state; selected model route; active tools; approvals; events; errors; cancellation.

Session context is temporary unless explicitly committed to the Brain.

## 14. RUNTIME READINESS

LYRA must expose actual runtime readiness for: Brain Model Voice Camera Web GitHub MCP Files Device Other tools

Readiness must reveal: configured; available; unavailable; permission required; degraded.

It must never expose: API keys; tokens; passwords; private paths; secret provider configuration.

## 15. GRACEFUL DEGRADATION

Each integration is independent.

Examples:

- Brain unavailable: LYRA can still chat and research, but cannot use private context.
- Model unavailable: Local demo functionality remains available.
- Voice unavailable: Chat remains available.
- Camera unavailable: Chat/voice still work.
- GitHub unavailable: Web/Brain capabilities remain intact.

No single failed dependency should blank the product.

## 16. BRAIN / ORCHESTRA SUBSYSTEM

The Brain subsystem is one of LYRA's defining features. It is not merely “an Obsidian search box.”

It includes: discovery; retrieval; context assembly; knowledge relationships; project state; writing; updating; decision capture; research capture; workflow state.

## 17. BRAIN SOURCE OF TRUTH

The private Orchestra/Obsidian environment remains the canonical knowledge source. LYRA must not silently fork the Brain. Any internal cache is secondary.

## 18. VAULT CONFIGURATION

Use environment configuration.

Example: `ORCHESTRA_BRAIN_PATH=`

Optional compatibility aliases may exist during migration. The real path must never be committed.

## 19. BRAIN ACCESS

LYRA must support: note discovery; Markdown parsing; metadata extraction; semantic retrieval where available; keyword retrieval fallback; relationship discovery; project retrieval; route retrieval; decision retrieval; task retrieval; recent-state retrieval.

Do not blindly inject the entire vault into an LLM.

## 20. SAFE FILESYSTEM BOUNDARY

Every Brain path must:

1. originate from a configured approved root;
2. be normalized;
3. reject traversal;
4. reject symlink escape where practical;
5. reject unsupported file types;
6. remain within the approved root.

The system must fail closed. A model-generated path must never be trusted.

## 21. BRAIN WORKFLOW PRIMITIVES

The Brain adapter must support first-class workflow primitives: search capture daily-plan tasks project-brief research-capture meeting-capture decision-capture project-state-update project-summary knowledge-linking

These should be callable as structured tools.

## 22. KNOWLEDGE WRITE MODEL

Default: PROPOSE → PREVIEW → CONFIRM → WRITE → VERIFY

Auto-write may exist as an explicit setting. Default: `LYRA_AUTO_WRITE=false`

Auto-write must never bypass: high-risk policy; destructive policy; external actions; protected Brain files.

## 23. MEMORY MODEL

LYRA uses two distinct classes of memory.

**Session memory** — Short-lived: active conversation; task; temporary context; tool results. Stored locally.

**Durable Brain memory** — Explicit: decisions; project updates; research; ideas; tasks; structured knowledge. Written to Orchestra/Obsidian.

These must never be conflated.

## 24. QUICK WORKFLOWS

The UI should expose useful workflow shortcuts. Initial examples: Capture Idea Plan Today Search My Brain Continue Project Review Priorities Research Topic Create Brief Review GitHub

Eventually these shortcuts should become contextual and dynamic.

## 25. CONTEXT ENGINE

Before generating a useful answer or performing a task, LYRA should determine which context is relevant.

Potential context sources: Current conversation Current task Project state Brain notes Recent decisions Recent events GitHub Web research Connected tools User preferences

Context must be ranked. Do not overwhelm models with irrelevant material.

## 26. CONTEXT PROVENANCE

Every important retrieved fact should carry provenance internally. Examples: SOURCE: Obsidian SOURCE: GitHub SOURCE: Web SOURCE: Session SOURCE: Tool

When appropriate, the UI should expose source information.

## 27. NORMAL ASSISTANT MODE

LYRA remains a general AI assistant. It must support: Q&A; reasoning; explanations; coding; writing; rewriting; mathematics; analysis; planning; brainstorming; summarization.

Personal context augments this capability.

## 28. MODEL GATEWAY

LYRA must use a provider-neutral model gateway.

Logical routes: fast balanced reasoning long-context coding research vision local fallback

Provider model IDs remain configuration. Never hard-code a specific provider into application architecture.

## 29. MODEL ROUTING ENGINE

The router selects a logical route based on: task type; context size; latency requirements; reasoning complexity; tool requirements; vision requirements; user preference; provider availability; reliability; cost.

Initial keyword routing may exist as fallback. The long-term architecture must be intent-aware and model-independent.

## 30. MODEL FAILOVER

If the preferred route fails: Preferred model → Compatible fallback → Local/basic fallback → Honest unavailable state

Do not fabricate output from an unavailable model.

## 31. TOOL REGISTRY

Every capability must be registered.

Minimum metadata: id label description availability enabledByDefault permissions risk inputSchema outputSchema timeout cancellation verification redactionPolicy

## 32. SKILL SYSTEM

LYRA must support a local skill architecture. Skills are reusable capability packages containing: skill identity description instructions inputs outputs tools permissions risk examples

The skill system must be compatible with the owner's existing Orchestra skill library.

## 33. INSTALLING SKILLS FROM THE BRAIN

LYRA must be able to discover a designated local skills directory inside the owner's Brain/workspace.

LYRA should: discover available skills; validate skill manifests; list active skills; load permitted skills; expose skill status; reload skills safely; reject malformed skills.

## 34. SKILL SECURITY

Skills loaded from disk are not automatically trusted. The system must validate: manifest; file location; declared permissions; tool requirements; unsafe operations.

Skill execution must still pass through the same policy engine.

## 35. RALPH LOOP INTEGRATION

LYRA development should support Ralph-style iterative execution loops.

Ralph is a development/execution methodology, not an excuse for uncontrolled autonomy.

The LYRA engineering workflow should support: SPEC → TASK → IMPLEMENT → TEST → INSPECT → FIX → VERIFY → COMMIT → NEXT TASK

The loop must be: bounded; observable; resumable; logged; approval-aware for consequential operations.

## 36. RALPH TASK CONTRACT

Each autonomous development loop should define: goal scope allowed files forbidden files tests acceptance criteria maximum iterations stop conditions

Ralph must never receive unrestricted permission to: publish; delete repositories; modify unrelated projects; send messages; push externally without approval.

## 37. RALPH FOR LYRA ITSELF

LYRA should eventually be able to assist its owner in software development by: reading project context; inspecting the repository; creating a plan; modifying allowed files; running tests; reviewing diffs; summarizing changes; updating project documentation; updating Brain state.

The implementation layer must remain explicitly bounded.

## 38. WEB RESEARCH

LYRA should have a proper research toolchain.

Workflow: request → query generation → search → source ranking → source retrieval → evidence extraction → cross-source comparison → synthesis → citations → optional Brain capture

LYRA must never claim to have used the web if it did not.

## 39. GITHUB INTELLIGENCE

GitHub should eventually support: repository inspection; codebase exploration; commit analysis; branch awareness; issue analysis; PR analysis; PR review; documentation generation; project planning; release preparation; issue creation; issue update; controlled Git operations.

External mutations require policy checks.

## 40. LINKEDIN INTELLIGENCE

Potential capabilities: profile analysis; post analysis; content strategy; project positioning; portfolio narrative; competitive analysis; draft generation.

Publishing requires explicit approval.

## 41. INSTAGRAM INTELLIGENCE

Potential capabilities: public content analysis; reels analysis; trend discovery; content research; inspiration extraction; place/travel discovery; content planning.

Private account information should not be assumed accessible without authorized integration.

## 42. FILESYSTEM / LOCAL WORKSPACE

LYRA may operate on user-approved local workspace paths.

Capabilities: inspect; read; summarize; propose changes; write; organize.

Destructive actions remain protected.

## 43. MCP

MCP should be treated as a first-class extension mechanism.

The architecture should support: MCP server → capabilities → tool registry → policy → execution → verification

Do not hard-code MCP tools into the UI.

## 44. TASK MODEL

Every meaningful task should become structured.

Required fields: id sessionId intent originalRequest context steps requiredTools riskLevel approvalState executionState expectedResult verificationMethod createdAt updatedAt

Each step: stepId description tool inputs risk status result verification timestamp

## 45. ORCHESTRA STATE MACHINE

Minimum task state:

RECEIVED UNDERSTANDING CONTEXTUALIZING PLANNING WAITING_FOR_APPROVAL EXECUTING VERIFYING COMPLETED PARTIAL_SUCCESS FAILED CANCELLED UNKNOWN

UI, logs and orb consume this single state machine.

## 46. ACTION RISK MODEL

Initial standardized risk model: LOW MEDIUM HIGH UNSUPPORTED

Each action additionally defines: reversible requiresApproval timeout verificationRequired externalEffect

## 47. PERMISSION MODEL

Capabilities may require: READ WRITE EXECUTE PUBLISH DELETE EXTERNAL DEVICE

Permissions are evaluated before execution.

## 48. APPROVAL MODEL

Medium/high/consequential actions should produce an approval request.

Possible options: Approve once Approve similar actions for session Revise Cancel

High-risk actions must always require explicit approval.

## 49. EXECUTOR

The executor receives only validated tasks.

It must: 1. validate capability; 2. validate inputs; 3. enforce permissions; 4. enforce risk policy; 5. enforce timeout; 6. execute adapter; 7. collect result; 8. run verification; 9. emit events.

## 50. VERIFICATION ENGINE

Verification must be independent from execution.

If verification cannot occur: STATUS = UNKNOWN / UNVERIFIED — never fake success.

## 51. EVENT LEDGER

LYRA must maintain an append-only session event stream.

Events should include: timestamp; session ID; task ID; tool; status; risk; error; verification state.

Sensitive data must be redacted.

## 52. RECOVERY SYSTEM

Every failed task should expose: Retry Revise Stop Inspect

The user should understand: what failed; what already happened; whether retry is safe.

## 53. PARTIAL SUCCESS

LYRA must support partial completion. Do not classify the entire task as simple success or failure.

## 54. DEMO MODE

Demo Mode must remain permanently available.

It should provide: mock model; mock tools; mock device; deterministic outcomes; predictable failures; simulated evidence.

This is useful for: development; testing; presentations; offline demos.

## 55. ANDROID / DEVICE OPERATOR

Device control is a future LYRA capability.

Architecture should start with: Mock Device → Controlled Android Adapter → Expanded device ecosystem

Initial narrow actions: launch app; navigation; text entry; screenshot; state inspection.

No arbitrary uncontrolled device automation.

## 56. EXTERNAL SIDE EFFECT POLICY

LYRA must treat these as consequential: send; publish; delete; purchase; upload; account changes; credential changes; financial actions; security changes.

These require approval.

## 57. NO ALWAYS-ON SURVEILLANCE

LYRA must not silently: listen; record; inspect camera; access private accounts; perform background actions.

Capture indicators must be visible.

## 58. PERSONAL WORKFLOW ENGINE

LYRA must understand workflow concepts such as: priorities; projects; deadlines; blockers; next actions; decisions; unfinished work; stale notes; recurring processes.

Example: “What should I work on today?” must derive from: current Brain state; active projects; task state; recent decisions; deadlines.

## 59. PROJECT AWARENESS

Projects are first-class entities.

LYRA should understand projects present in the connected Brain (examples for the original owner may include AstroVerse, YUMIT, Odyss, LYRA, Evocentric, and future projects). A clone's Brain defines a different set.

Each project may contain: purpose; status; repository; stack; milestones; blockers; decisions; research; next steps; related notes; recent changes.

## 60. PROJECT WORKFLOW

A project workflow should eventually support: Inspect → Understand → Research → Plan → Build → Test → Review → Document → Update Brain

## 61. BRAIN-TO-TOOL CONTEXT

LYRA should be able to use Brain context when interacting with tools. This is the difference between a generic AI and a personalized operator.

## 62. RESEARCH-TO-BRAIN PIPELINE

Research should become reusable knowledge.

Pipeline: Research → Evidence → Synthesis → Sources → Draft note → Approval → Brain

## 63. SESSION MEMORY VS BRAIN MEMORY

Session memory: temporary; contextual; local; clearable.

Brain memory: durable; editable; user-owned; inspectable.

Never silently promote temporary conversations into permanent memory.

## 64. CONTEXT WINDOW MANAGEMENT

The system must avoid dumping entire Brain folders or repositories into prompts.

Use: retrieval; summarization; chunking; prioritization; recency; task relevance.

## 65. SKILL / WORKFLOW DISCOVERY

At startup LYRA should be able to inspect approved local skill locations.

The user should be able to see: Installed Skills Available Skills Disabled Skills Invalid Skills

A skill can be enabled/disabled without modifying the core.

## 66. SKILL UPDATE MODEL

The system should support safe local skill updates.

Workflow: Detect change → Validate manifest → Show change summary → Load → Test → Activate

Do not blindly execute arbitrary changed skill files.

## 67. CONFIGURATION

Use `.env.local` for secrets/local paths.

Example:

```
ORCHESTRA_BRAIN_PATH=
LYRA_LLM_BASE_URL=
LYRA_LLM_API_KEY=
LYRA_MODEL_FAST=
LYRA_MODEL_BALANCED=
LYRA_MODEL_REASONING=
LYRA_MODEL_LONG_CONTEXT=
LYRA_MODEL_CODING=
LYRA_MODEL_RESEARCH=
LYRA_LLM_TIMEOUT_MS=30000
LYRA_AUTO_WRITE=false
LYRA_AUTO_EXTERNAL_ACTIONS=false
```

Do not commit real values.

## 68. SECRET POLICY

Never store API keys, passwords, OAuth tokens, private cookies, or security codes inside: Brain notes; session logs; screenshots; source code; event payloads.

Use local environment/approved secret storage.

## 69. PRIVACY MODEL

The UI should make it understandable: LOCAL EXTERNAL MODEL WEB GITHUB DEVICE BRAIN

The system should make external data movement visible where practical.

## 70. CHAT UX

The conversation surface should support: streaming; markdown; code; citations; source references; tool events; approval cards; Brain write previews; task progress.

Responses should remain concise by default. Detailed execution information should be progressive disclosure.

## 71. CHAT + TASK MODE

Not every message is a task.

LYRA should distinguish:

- Conversation: “What is gradient descent?”
- Task: “Review this repository and tell me what is wrong.”
- Action: “Create a GitHub issue.”

The orchestration layer should determine which mode applies.

## 72. QUICK COMMANDS

Potential future command surface: /brain /research /github /project /tasks /plan /remember /status

These are optional convenience layers, not the only interface.

## 73. PERSONALIZATION ENGINE

LYRA may learn: preferred output style; common projects; preferred models; preferred workflows; recurring task patterns; project naming conventions; tool preferences.

Personalization must remain inspectable. The Brain is the inspectable store.

## 74. PROACTIVE INTELLIGENCE

Later LYRA can proactively surface: unfinished work; stale notes; important repository changes; deadlines; research updates; blockers.

But it should initially: suggest, don't silently act.

## 75. DEVELOPMENT ASSISTANT MODE

LYRA should eventually become a development partner.

Capabilities: repository analysis; architecture reasoning; code review; planning; debugging; test generation; documentation; GitHub operations; Brain updates.

## 76. RALPH DEVELOPMENT WORKFLOW

Cursor/LYRA development should use bounded iterative loops.

Required loop: READ SPEC → SELECT TASK → IMPLEMENT → RUN TESTS → INSPECT DIFF → VERIFY → UPDATE PROJECT BRAIN → COMMIT

Every iteration should have acceptance criteria. No infinite autonomous loops. Each loop must have a maximum iteration/attempt limit.

## 77. GIT WORKFLOW

The repository must be an independent mahik504/lyra.

Do not push to upstream repositories.

Git history should document LYRA development from the new repository baseline.

Commit messages should describe real work.

Avoid: fake history; misleading authorship; Co-authored-by claims that are not desired by the owner; mass autogenerated noise.

## 78. REPOSITORY STRUCTURE

Target conceptual structure:

```
lyra/
├── app/
│   ├── api/
│   └── ...
├── components/
│   ├── orb/
│   ├── hud/
│   ├── chat/
│   ├── approval/
│   ├── tools/
│   └── brain/
├── lib/
│   ├── orchestra/
│   ├── brain/
│   ├── lyra/
│   ├── models/
│   ├── tools/
│   ├── skills/
│   ├── security/
│   ├── events/
│   └── device/
├── public/
├── tests/
├── docs/
└── ...
```

The exact structure may change if a better architecture is discovered.

## 79. CODE QUALITY

Code must be: TypeScript-first; typed; modular; testable; minimal; readable; production-oriented.

Avoid: unnecessary comments; fake abstractions; premature frameworks; giant components; hidden global state.

Existing code comments should not be mass-removed merely to make the project appear cleaner.

## 80. NO FAKE FEATURES

Never ship: fake tool statuses; fake connected devices; fake model availability; fake research; fake success; fake intelligence activity; fake analytics.

The UI reflects real state only.

## 81. TESTING MATRIX

Unit: state machine; parsers; tool registry; policy; Brain path security; skill validation; model routing; event serialization; verification.

Integration: Obsidian; model gateway; web; GitHub; MCP; mock device.

End-to-end: request → context → plan → approval → execute → verify → Brain update

Failure paths: unavailable model; unavailable Brain; unavailable tool; timeout; malformed output; approval rejection; cancellation; partial success; verification failure; invalid skill.

## 82. SECURITY TESTING

Must prove: no vault escape; no traversal; no secret leakage; no hidden microphone/camera activation; no unauthorized external execution; no high-risk execution without approval; no arbitrary skill execution; no unsupported tool call.

## 83. PERFORMANCE REQUIREMENTS

LYRA must keep the interface responsive during: model calls; web research; Brain search; file operations; tool execution.

Never block the UI on slow external work. The orb should maintain smooth interaction under normal workstation conditions.

## 84. ACCESSIBILITY

Core workflow must work without: camera; microphone; gestures; animation.

Support: keyboard; screen-readable status text; focus states; reduced motion; clear approval controls.

## 85. DEMO EXPERIENCE

A recruiter or developer should be able to see a coherent demonstration:

Open LYRA → Orb activates → LYRA recognizes Brain + Model → User speaks → LYRA understands project context → LYRA researches → LYRA presents plan → User approves → LYRA executes → LYRA verifies → LYRA proposes Brain update → User confirms → Brain updated

This should feel like a real product, not a collection of disconnected demos.

## 86. FIRST-RUN EXPERIENCE

First launch should support: local readiness check; Brain configuration; model configuration; optional microphone; optional camera; demo mode.

No hidden permissions. No silent external connections.

## 87. OFFLINE / DEGRADED EXPERIENCE

Without Brain: General AI + local functionality  
Without model: UI + demo mode + available deterministic tools  
Without internet: Brain + local tools + cached/current session  
Without camera: Voice/chat  
Without voice: Chat

## 88. V1.0 SCOPE

LYRA 1.0 should aim to include:

**Core** — original orb; original UI; chat; voice; gestures; keyboard; session controller; typed state machine.

**Brain** — Orchestra connection; Obsidian retrieval; search; project context; capture; tasks; daily planning; project briefs; research capture; decision capture; controlled writes.

**Intelligence** — provider-neutral model gateway; logical model routing; context engine; structured task planning.

**Tools** — web research; GitHub; files; MCP foundation; skill registry.

**Execution** — policy; approval; executor; verification; event ledger; recovery.

**Developer workflow** — Ralph-style bounded loops; skill loading; project-aware development assistance.

## 89. V1.0 SHOULD BE DEMO-COMPLETE EVEN WITHOUT ANDROID

Android/device control must not be a release blocker. The product must have Mock execution first.

## 90. V1.0 NON-GOALS

Do not attempt: universal computer control; unrestricted browser autonomy; uncontrolled background automation; multi-user SaaS; cloud memory; smart-home ecosystem; industrial control; robotics; financial automation; safety-critical automation; arbitrary destructive actions.

## 91. ACCEPTANCE CRITERIA

LYRA 1.0 is considered complete only when:

1. The new LYRA visual identity is clearly distinct from the reference interface.
2. The orb is visually original enough to represent LYRA rather than a recolored inherited interface.
3. Chat works independently.
4. Voice works when supported and degrades cleanly.
5. Gesture interaction remains optional and useful.
6. The Brain can be connected without exposing it publicly.
7. Brain search is functional.
8. Brain write operations use preview/confirmation by default.
9. The system supports workflow primitives.
10. The model gateway is provider-neutral.
11. The tool registry is explicit.
12. The task model is structured.
13. The state machine drives UI and orb.
14. Tool execution passes policy checks.
15. High-risk actions require approval.
16. Tool results are independently verified where possible.
17. The event ledger records the task lifecycle.
18. Failure and partial success are visible.
19. Missing integrations degrade gracefully.
20. Local skills can be discovered and validated.
21. Ralph-style development loops can operate within bounded scopes.
22. Web research can produce source-backed results.
23. GitHub can be treated as a first-class tool boundary.
24. The project can update the Brain safely.
25. The public repository is an independent mahik504/lyra project.
26. Required third-party licensing is handled correctly.
27. No secrets or private Brain content are committed.
28. No fake integrations are shown as connected.
29. The complete end-to-end task loop works using deterministic/mock tools.
30. A real-world workflow is genuinely useful to the owner.
31. A third party can clone the repo, configure their own Brain and API keys, and run a personalized operator without inheriting the original owner's data.

## 92. NORTH-STAR EXAMPLE

A mature LYRA interaction should look like this:

“LYRA, check what changed in AstroVerse since I last worked on it, look for important recent research related to the problems I'm facing, compare that with my existing notes and experiments, tell me what I should do next, and update the project context after I approve.”

LYRA should then: Understand request → Identify project → Retrieve project context → Inspect recent local Brain state → Inspect GitHub → Research web → Cross-check sources → Reason → Build recommendation → Create execution plan → Show evidence → Ask approval → Perform approved Brain/tool actions → Verify → Record project knowledge → Summarize outcome

This is the benchmark for the product.

## 93. WHAT LYRA MUST NEVER BECOME

LYRA must never become:

- another generic ChatGPT wrapper;
- another AI dashboard template;
- another “agent” that only calls APIs;
- a fake JARVIS clone;
- a pretty orb with no useful functionality;
- an unsafe autonomous system;
- a second disconnected note-taking system;
- a giant collection of half-working integrations;
- a hard-coded clone of one person's life that cannot be used by anyone else.

## 94. WHAT MAKES LYRA DIFFERENT

LYRA is differentiated by the combination:

Personal Brain + Context-aware AI + Multimodal interface + Model routing + Tool ecosystem + Workflow understanding + Execution + Verification + Human approval + Developer workflow

Not any single component alone.

## 95. FINAL DEVELOPMENT COMMANDMENT

When deciding whether to add a feature, ask:

Does this make LYRA better at:

1. understanding the owner;
2. understanding the owner's context;
3. reasoning about real work;
4. executing useful actions;
5. improving the owner's workflow;
6. preserving user control;
7. maintaining trustworthy knowledge?

If not, it probably does not belong in LYRA 1.0.

## 96. CURSOR IMPLEMENTATION DIRECTIVE

Cursor must treat this entire document as the master implementation contract.

Do not begin by rewriting the entire application blindly.

First:

1. audit the current implementation;
2. map existing functionality against this specification;
3. identify what is reusable;
4. identify what must be refactored;
5. identify what must be replaced;
6. identify missing architecture;
7. produce a gap analysis;
8. produce an implementation sequence;
9. then implement incrementally.

Do not destroy working functionality simply to create visual differences.

Preserve useful infrastructure. Replace inherited visual identity where necessary. Refactor toward clean module boundaries.

## 97. IMPLEMENTATION PRIORITY

The implementation order should be:

01. Repository / ownership cleanup  
02. LYRA identity  
03. Original visual system  
04. New orb architecture  
05. Typed global state  
06. Session controller  
07. Chat foundation  
08. Brain boundary + security  
09. Brain retrieval/context  
10. Brain workflow primitives  
11. Model gateway  
12. Model router  
13. Tool registry  
14. Skill registry  
15. Policy engine  
16. Task planner  
17. Executor  
18. Verification  
19. Event ledger  
20. Recovery  
21. Web research  
22. GitHub  
23. MCP  
24. Voice  
25. Gesture integration  
26. Developer/Ralph workflow  
27. Android mock  
28. Android adapter  
29. Proactive workflow intelligence  
30. Final polish

## 98. BUILD STRATEGY

Every significant phase should follow:

PLAN → IMPLEMENT → TYPECHECK → TEST → RUN → VISUAL INSPECTION → FUNCTIONAL INSPECTION → SECURITY CHECK → UPDATE BRAIN → COMMIT

No giant uncontrolled rewrite.

## 99. RALPH LOOP STRATEGY FOR IMPLEMENTATION

For each feature:

TASK → Acceptance criteria → Allowed scope → Implementation → Verification → Diff inspection → Regression test → Commit

Stop when acceptance criteria are met. Do not continue modifying working code merely to “improve” it without evidence.

## 100. PUBLIC RELEASE QUALITY

Before publishing LYRA:

- run tests;
- run production build;
- inspect UI;
- inspect repository;
- inspect Git history;
- inspect .gitignore;
- inspect environment handling;
- inspect Brain path handling;
- inspect license;
- inspect README;
- inspect screenshots/demo;
- confirm no secrets;
- confirm no vault files;
- confirm no fake integrations;
- confirm attribution obligations are fulfilled.

## 101. PUBLIC REPOSITORY POSITIONING

The repository should present LYRA as:

LYRA — A personal local-first AI operator built around a multimodal holographic interface, Orchestra orchestration, and an Obsidian-powered personal knowledge system.

The README should focus on:

- what LYRA does;
- how the architecture works;
- how local privacy works;
- how the Brain integration works;
- what capabilities are real;
- what is currently supported;
- how to run it;
- how the tool/skill system works.

Do not market unsupported future capabilities as if they already exist.

## 102. FINAL PRODUCT STATEMENT

LYRA 1.0 is:

A local-first multimodal personal AI operating layer that connects conversation, voice, gesture, reasoning, web research, software tools, project knowledge, and execution to the owner's Orchestra + Obsidian Brain.

The interface is cinematic.  
The intelligence is contextual.  
The knowledge is user-owned.  
The actions are permissioned.  
The tools are modular.  
The state is observable.  
The outcomes are verified.  
The workflow is continuous.  
The product is personal.

## 103. NORTH STAR

The ultimate purpose of LYRA is not to imitate JARVIS.

The purpose is to make the useful parts of that interaction model real:

A persistent personal intelligence layer that understands the owner's context, communicates naturally, coordinates tools, helps execute meaningful work, and continuously improves the owner's workflow and knowledge system.

## 104. FINAL LYRA LOOP

UNDERSTAND  
CONTEXTUALIZE  
REASON  
PLAN  
APPROVE  
ACT  
VERIFY  
REMEMBER  
IMPROVE

That is LYRA 1.0.
