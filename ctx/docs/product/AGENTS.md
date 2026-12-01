# Product Documentation

- Path: `ctx/docs/product/AGENTS.md`
- Template Version: `20260708`
- Changed: `20261201`

## Purpose

Defines the product documentation level.

Documents at this level describe the system as a product: its meaning, purpose, scope, domain language, user roles, product boundaries, and product-level invariants.

## Level Map

- `AGENTS.md` — level definition.
- `overview.md` — product identity, scope, model, and invariants.

## Level Boundary

Defines:

- Product identity, scope, and explicit exclusions.
- Product language, roles, and authority boundaries.
- Product-level user goals, expected outcomes, and durable invariants.

Does NOT define:

- Architectural structure, system decomposition, or integration boundaries.
- Execution environment, deployment topology, or code-level implementation constraints.
- Agent workflow behavior, repository operations, or methodological rules above this level.

## Local Rules

- Preserve project-specific nested product subdirectories such as domain, roles, glossary, or use-case areas when they improve maintainability.
