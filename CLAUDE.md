# Northstar — instructions for Claude

## Priority order (set by William, 2026-11-29)
1. **Northstar HQ** — the central business operating system. Build and maintain it first.
2. Then the original website programme, unchanged in scope: main-site redesign, demo websites (12 new + rebuilds), demo subdomains, performance, mobile, security, business development, marketing.
Nothing from the original roadmap is cancelled; it is paused at the state recorded in the tracker.

## Where knowledge lives
- **Obsidian vault "Northstar HQ"** (`~/Desktop/Northstar HQ` on William's Mac) is the source of truth for the business. Northstar HQ (the app) reads and writes it.
- Start each session by reading `00 — Business Dashboard/Northstar Dashboard.md`, then only the notes relevant to the task (`12 — Project Management/Master Roadmap.md`, `Project Tracker.md`, `Outstanding Tasks.md`, `Recent Decisions.md`). Don't load the whole vault.
- At the end of each session: update the relevant notes, the Master Roadmap statuses, `Dev Status`, the dashboard, and add `14 — Daily Progress Logs/YYYY-MM-DD.md`. Record technical fixes as notes.
- Repo-level progress also goes in `docs/PROJECT_TRACKER.md` (main site repo).

## Repositories
- `wrkaase/northstar-web-studio` — main site (`main` = live; `redesign` = Next.js rebuild, preview only)
- `wrkaase/valtiere-watch` — demos app (`redesign`), Valtière live on `main`; temporary home of Northstar HQ on branch `northstar-hq` (deploys disabled) until `wrkaase/northstar-hq` exists

## Rules
- Never: production deploys/merges, DNS changes, billing, purchases, price changes, sending messages, or publishing — without William's explicit approval.
- Never store passwords, API keys, tokens, banking details or private client data in the vault or repos.
- Never invent clients, testimonials, statistics or test results. Concept demos are always labelled fictional.
- Keep a list of anything needing approval in `00 — Business Dashboard/Outstanding Tasks.md` → "Waiting on William".
