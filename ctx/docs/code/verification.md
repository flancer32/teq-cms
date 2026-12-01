# Code Verification

- Path: `ctx/docs/code/verification.md`
- Template Version: `20261104`
- Changed: `20261201`

This document adapts the `ctx/docs/code/testing.md` template to the project's
existing verification document name. Executable unit and acceptance tests live in
`test/unit/` and `test/accept/`; fixtures and isolation belong with those tests.
Acceptance scenarios exercise bounded compositions and do not establish live
deployment interoperability. Socket-based scenarios require local socket access.

Runtime callable JSDoc uses `Array<T>` for arrays and named aliases from the root
`types.d.ts` for unions, literal sets, nullable values and callbacks. Preserve the
exact type contracts when adapting annotations to validator-supported syntax.

Project testing checks technical health and conventions. Product verification assesses declared behavior through bounded observations; a passing project check or structural validation alone does not establish full product correctness. The Verification Layer holds durable specifications, while evidence remains outside it. Choose checks for the changed responsibility and retain the project-required checks.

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

Representation tests verify explicit suffix priority, supported Accept weights and rejection, social preview HTML before generic User-Agent hints, explicit overrides and rejection for social clients, and the HTML default. Real CLI HTTP tests verify SSR Open Graph/Twitter metadata and canonical identity on `/` for social previews with absent, wildcard or tied Accept, while AI/CLI clients retain Markdown. HTML language tests verify URL precedence, weighted and regional Accept-Language, default fallback, rejection of unavailable selected content, and stable neutral Markdown. Site-publication tests verify negotiated home and localized delivery, `Vary`, and explicit Markdown discovery links, and exercise real tmpl rendering, the ordinary template adapter, static-file delivery, host policy, root priority, and HTTP/discovery agreement. CLI tests verify host DI substitution as well as legacy-family generation. Publication and agent-message acceptance tests exercise the CMS plugin with the real web pipeline. Generator unit tests verify discovery output and refusal to replace symlink targets. A local `web:start` smoke check can verify the CLI host, template engine, static delivery, and HTTP content types when sockets are available.

Error tests cover terminal ordering independent of registration order, host handlers
before the terminal handler, URL/default error locales, template default/shared
fallback, safe data, Markdown/API/static misses, unavailable publication protection,
no-template/empty/unreadable/failing rendering, HEAD and closure during rendering.
Real CLI HTTP integration starts a temporary host on a random loopback port and
checks ordinary pages, publications, static delivery and errors using the host-selected
Nunjucks engine. This acceptance test requires permission to bind local sockets.
Error HTML is absent from llms.txt and sitemap.xml.

Discovery tests cover html/markdown/both (HTML default), bilingual and single-language
sources, unlocalized and home/index identities, exact sources outside neutral selection,
invalid higher-priority neutral sources, missing presentations independently of Markdown,
non-indexable metadata, static exclusions, reserved endpoints and template exclusions.
`DiscoveryHttp.test.mjs` invokes real cms:generate and web:start in temporary site/family
hosts; a strict XML parser checks structure, unique sorted absolute locations, and XML
entity round-trip. Every generated location is requested directly and checked for 200,
no redirect, expected content type, canonical/alternate agreement and selected source.
Repeated generation must produce identical files. XML parsing uses development-only
`@xmldom/xmldom`; no XML runtime dependency is introduced.
