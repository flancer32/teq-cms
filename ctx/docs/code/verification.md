# Code Verification

- Path: `ctx/docs/code/verification.md`
- Template Version: `20261104`
- Changed: `20261210`

Executable unit and acceptance tests live in `test/unit/` and `test/accept/`;
fixtures and isolation belong with those tests. Acceptance scenarios exercise
bounded compositions and do not establish live deployment interoperability.
Socket-based scenarios require local socket access.

Project testing checks technical health and conventions. Product verification assesses declared behavior through bounded observations; a passing project check or structural validation alone does not establish full product correctness. The Verification Layer holds durable specifications, while evidence remains outside it. Choose checks for the changed responsibility and retain the project-required checks.

Before a check, identify its target, applicable environment, prerequisites, and
the evidence sufficient to assess the change. Record failures and coverage limits;
do not infer live deployment readiness from acceptance tests or context validation.
The Verification Layer may contain only its routing boundary when no durable
specifications have been adopted. Add a specification under its primary target
when needed; observations and reports remain outside that layer.

The current project checks are:

- `npm run test:unit` — unit tests.
- `npm run test:accept` — acceptance tests.
- `npm test` — type checking, then unit and acceptance tests through the built-in Node.js test runner.
- `npm run typecheck` — JavaScript type checking for the
  runtime, package type map, and linked TeqFW dependency contracts.
- `npm run validate:esm` — structural validation of TeqFW
  ESM modules under `src/`.
- `teqfw-platform .` — source-to-unit-test topology validation.
- `adsm-ctx validate .` — cognitive-context structure validation.

## Test responsibilities

- Unit tests isolate decisions such as representation negotiation, source and
  discovery selection, and error handling. They help localize failures to the
  tested area but do not by themselves establish the root cause or full pipeline integration.
- Acceptance tests exercise publication, agent contact, error responses, and
  discovery through bounded compositions. Real CLI HTTP scenarios additionally
  exercise host composition, rendering, static delivery, and discovery-to-HTTP
  agreement; they require loopback socket access and do not establish live
  deployment interoperability.
- [Publication verification requirements](publication.md#required-verification)
  identify the mandatory behavioral contracts and boundary cases. Discovery
  checks use development-only `@xmldom/xmldom` to assess XML structure and
  entity round-tripping; discovery has no XML runtime dependency.
