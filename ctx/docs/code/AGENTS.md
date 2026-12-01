# Code Documentation

- Path: `ctx/docs/code/AGENTS.md`
- Template Version: `20260708`
- Changed: `20261201`

## Purpose

Defines the code documentation level.

Documents at this level map architecture into implementation constraints, source organization expectations, tests, and code-level invariants.

## Level Map

- `AGENTS.md` — level definition.
- `language.md` — project language policy.
- `publication.md` — publication implementation contracts.
- `verification.md` — project checks and test coverage.

## Level Boundary

Defines:

- Implementation mapping from architecture to code.
- Code-level invariants and source constraints.
- Test and validation expectations for implementation work.

Does NOT define:

- Product meaning, architecture ownership, or deployment environment facts.
- Runtime operations outside code-level constraints.
- Agent workflow behavior outside this documentation level.

## Local Rules

- Preserve project-specific nested code subdirectories such as modules, packages, or test areas when they improve maintainability.
