# Agent Operating Contract

Every coding agent, orchestrator and subagent must read and follow `MASTER_AUTONOMOUS_COMPLETION_PROTOCOL.md` before substantial work.

A substantial task is part of the whole-project completion program, not an isolated slice. Maintain an executable dependency-aware master graph, use parallel specialist/subagent audits where useful, continue automatically with the next machine-solvable item after a track closes, and reserve `Task complete` for full machine-exhaustion of the project.

Repository-specific safety, secrets policy, irreversible actions and explicit owner authorization remain stricter than the master protocol.

Default execution pattern:

`AUDIT -> MASTER PLAN -> PARALLEL AUDITS -> IMPLEMENT -> HOSTILE REVIEW -> FOCUSED/FULL TESTS -> REAL RUNTIME/E2E WHERE SAFE -> EXACT-SHA SERVER CI -> CLOSURE -> RESYNC -> NEXT READY ITEM`

Never fabricate external evidence or readiness. Never expose secrets. Never perform irreversible production actions without explicit owner authorization.

## SWE-2 High acceleration program

During the temporary SWE-2 High availability window, every substantial coding workflow must also read and follow `SWE2_HIGH_ACCELERATION_PROTOCOL.md` and maintain `SWE2_HIGH_EXECUTION_QUEUE.md`. SWE-2 High is reserved for the highest-value difficult implementation packages; orchestration, read-only audit and lightweight work should be delegated appropriately. Repository-specific safety and owner authorization remain stricter.

## GENIUS Factory mission delivery V2 (2026-12-11)

Owner-approved cross-project standard. Read the [canonical factory operating model, V2 candidate at immutable SHA](https://github.com/ehjohnyk/genius-ai-intelligence-hub/blob/2babb51624c2549a431eab3318b1b87d81264961/docs/governance/AI_FACTORY_OPERATING_MODEL.md), especially section 3B. After normal reviewed integration, use the canonical main version. This supplements, never overrides, stricter local scope, access, safety, finance, verification, push, merge and deployment rules.

- Before a mission, inspect actual repo/worktree, exact HEAD, open PRs, CI jobs/logs, runtime, roadmap and ownership. Give structured outcome-first master prompts with measurable acceptance, explicit non-goals, dependencies and evidence. Use JSON for substantial multi-phase work; no routine owner confirmation.
- Audit → architecture → implement → test → independent review → fix → exact-head CI → runtime → documented delivery. Reuse-first, isolated workstreams with clear owners, deterministic regressions and frozen SHA/source; no weakening gates or paid AI/review without approval.
- Supervise CI without idle waiting: continue safe independent review, implementation or documentation and poll at safe boundaries. Never duplicate dispatch, supersede required runs, merge stale/pending/failed gates, or claim green without evidence. If local stricter CI sequencing applies, obey it. Preserve release freeze and central admission.
- At approximately 40/65/80% context consumption, or earlier when needed, record durable continuation checkpoints: workspace, branch, full SHA, changes, ownership, tests/artifacts, CI/review, blocker and next action. Push verified work and docs only under existing local permissions; do not override no-partial-push policies. Local-only work is not delivered; never commit secrets. Do not start another large phase near exhaustion.
- Reconcile existing roadmap and evidence with each delivery; report completed work, exact SHA/PR/run IDs, local vs CI vs runtime proof and unresolved blockers. No independent review claim from self-review. Do not interrupt ongoing sessions; adopt at next safe continuation. Existing owner authorization and mandatory release gates remain binding.
