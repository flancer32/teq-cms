# Architecture Documentation

- Path: `ctx/docs/architecture/AGENTS.md`
- Template Version: `20261118`
- Changed: `20261201`

## Purpose

Defines the architecture documentation level.

Documents at this level translate product intent into stable engineering structure, behavior, state ownership, integration boundaries, architectural constraints, durable decisions, and supervision rules.

## Level Map

- `AGENTS.md` — level definition.
- `constraints.md` — architectural restrictions and boundaries.
- `decisions.md` — current decisions and rationale.
- `di.md` — dependency-injection boundaries.
- `errors.md` — error response architecture.
- `overview.md` — architectural overview.
- `process-host.md` — CLI host and lifecycle composition.
- `publication.md` — publication, routing, and discovery contracts.

## Level Boundary

Defines:

- Major architectural areas, system boundaries, and integration surfaces.
- Internal behavior, state ownership, and authority distribution.
- Durable architectural constraints, decisions, and supervision rules.

Does NOT define:

- Product meaning such as roles, domain entities, or use-case outcomes.
- Deployment procedures, operational workflow routing, or environment-specific runbooks.
- Source-level implementation details such as files, classes, tables, DTOs, or endpoint definitions.

## Local Rules

- Preserve project-specific nested architecture subdirectories such as runtime, state, integration, or lifecycle areas when they improve maintainability.
