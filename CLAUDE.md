# Northstar — instructions for Claude

Shared rules for every agent are in `AGENTS.md` (read it). This file adds Claude-specific notes.

## Priority and ownership (William, 2026-11-30)
1. **Claude builds and maintains Northstar HQ** — the central business operating system. Branch `northstar-hq` (repo `wrkaase/valtiere-watch` until `wrkaase/northstar-hq` exists).
2. **Codex (OpenAI) continues the original website roadmap** on `codex/*` branches, integrated into `redesign` by PR. Claude does not push website work to `redesign` any more; it adds requests to `docs/agents/CODEX_QUEUE.md` instead.
3. HQ's Dev Center shows both agents' queues and progress.
Nothing from the original roadmap is cancelled — scope is unchanged, it just moved to Codex.

## Where knowledge lives
- **Obsidian vault "Northstar HQ"** (`~/Desktop/Northstar HQ` on William's Mac) is the source of truth for the business. Northstar HQ (the app) reads and writes it.
- Start each session with `00 — Business Dashboard/Northstar Dashboard.md`, then only what the task needs (`12 — Project Management/Master Roadmap.md`, `Agents/`, `Outstanding Tasks.md`, `Recent Decisions.md`). Don't load the whole vault.
- End of session: update relevant notes, Master Roadmap, `Dev Status`, dashboard, `14 — Daily Progress Logs/YYYY-MM-DD.md`, `docs/agents/CLAUDE_QUEUE.md` and `docs/agents/LOG.md`.

## Repositories
- `wrkaase/northstar-web-studio` — main site (`main` = live; `redesign` = integration; `codex/site` = Codex)
- `wrkaase/valtiere-watch` — demos app (`main` = Valtière live; `redesign` = integration; `codex/demos` = Codex); `northstar-hq` = Claude (deploys disabled)

## Rules
Same as `AGENTS.md`: no production, DNS, billing, purchases, price changes, messages or publishing without William's approval; no secrets in repos or vault; nothing fabricated; demos labelled fictional; approvals listed under "Waiting on William".

## This repo
Demos app. Coordination files (tracker, queues, Codex handoff) live in `wrkaase/northstar-web-studio` → branch `redesign` → `docs/agents/`.
