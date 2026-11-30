# Northstar — shared instructions for all coding agents (Codex, Claude, others)

Read this file first. `CLAUDE.md` contains the same rules for Claude.

## Who works on what (set by William, 2026-11-30)
| Agent | Owns | Branches it may push |
|---|---|---|
| **Claude** | **Northstar HQ** (business operating system) | `northstar-hq` (in `wrkaase/valtiere-watch` until `wrkaase/northstar-hq` exists), later `main`/feature branches of `wrkaase/northstar-hq` |
| **Codex** | **Original website roadmap**: main site, demos, subdomains, portfolio, performance, mobile, SEO/security, business templates | `codex/site` (main site repo), `codex/demos` (demos repo), and short-lived `codex/<topic>` branches |

- `redesign` (both website repos) is the **integration branch**. Codex merges its branches into `redesign` by pull request after CI is green. Claude no longer pushes website work to `redesign`.
- **Nobody** pushes or merges to `main` in any repo. `main` is production. Only William approves production.
- Never edit another agent's branch. To ask the other agent for something, add a task to its queue (`docs/agents/CLAUDE_QUEUE.md` or `docs/agents/CODEX_QUEUE.md`).

## Coordination files (main site repo, branch `redesign`)
- `docs/agents/MASTER_TRACKER.md` — the master project tracker (all workstreams, status, approvals).
- `docs/agents/CODEX_QUEUE.md` / `docs/agents/CLAUDE_QUEUE.md` — task queues. Format: `- [ ] C-001 — task` (open), `- [x]` (done, with date + commit). Only the owner ticks its own tasks; anyone may add tasks to either queue.
- `docs/agents/CODEX_HANDOFF.md` — everything Codex needs to continue the website roadmap.
- `docs/agents/LOG.md` — append one line per work session: date, agent, branch, what changed.
- The Obsidian vault "Northstar HQ" (on William's Mac) mirrors these files under `12 — Project Management/Agents/`; Northstar HQ's Dev Center shows both queues. Repo files are the shared source for agents that can't see the vault.

## Hard rules (both agents)
- Never, without William's explicit approval: production deploys or merges to `main`, DNS changes, Vercel/Cloudflare/GitHub/Tally settings changes, billing, purchases, paid services, price changes, sending messages/outreach, publishing.
- Never commit passwords, API keys, tokens, `.env*` files, banking details or private client data.
- Never invent clients, testimonials, awards, statistics, previous projects or test results. Report real measured numbers only.
- Every concept demo is fictional and labelled as a Northstar concept project (badge + footer line). Demo forms never send data.
- Don't change published prices ($199 / $399 / $39 per month). Pricing recommendations stay drafts until approved.
- Keep the Tally form integration (form `LD7Xpz`) working.
- Don't delete other people's work; don't force-push shared branches.
- Anything needing approval → add it to "Waiting on William" in `MASTER_TRACKER.md`, then move on to independent work.

## This repo
Demos app. Coordination files (tracker, queues, Codex handoff) live in `wrkaase/northstar-web-studio` → branch `redesign` → `docs/agents/`.
