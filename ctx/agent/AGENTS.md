# Agent Operations

- Path: `ctx/agent/AGENTS.md`
- Template Version: `20261024`
- Changed: `20261210`

## Purpose

This branch holds project-specific operational materials used by agents and their tools, such as instructions, prompts, workflow definitions, reports, or tool documentation. These are optional examples, not required document types or directories.

## Level Map

- `AGENTS.md` — agent operations boundary and local navigation.
- `adsm-08-evolution-report.md` — schema evolution and template review report.
- `issue-34-report.md`, `issue-35-report.md`, and `issue-36-report.md` — task reports, not project declarations.

## Level Boundary

Defines:

- The project-local home for organizing and performing authorized agent work.
- A project-specific structure beneath this branch; only this file belongs to the reusable initialization baseline.

Does NOT define:

- Authoritative product, architecture, environment, or code declarations; these belong under `ctx/docs/`.
- A standard workflow, tool choice, agent role, or required operational subdirectory.

## Working Rules

- Follow the applicable `AGENTS.md` hierarchy and task-relevant materials listed in the Level Map before acting.
- Keep operational instructions consistent with accepted declarations in `ctx/docs/` and applicable supervision constraints. They cannot grant authority to change accepted meaning or bypass approval and escalation requirements; surface conflicts to the human.
- Preserve existing project-specific materials. Add materials only for concrete project needs, without speculative directory scaffolding.
- Keep the Level Map synchronized with the actual filesystem, listing directories first and sorting each group alphabetically. Follow local instructions in the relevant subdirectory.
