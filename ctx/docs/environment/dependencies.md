# Dependency Baseline

- Path: `ctx/docs/environment/dependencies.md`
- Changed: `20261210`

The package metadata currently requires:

- `@flancer32/teq-tmpl` `<=1.0.0` from npm for development and published consumers.
- `@teqfw/web` `^2.0.0`.
- `@teqfw/di` `>=2.9.0`.
- `@teqfw/log` `>=2.0.0`.
- `@teqfw/cfg` `>=2.0.0`.
- `@teqfw/cli` `>=2.4.0` for declarative host Container policy configuration.

The package requires Node.js 20 or newer.
The package uses `mustache` and `nunjucks` as runtime template engines selected by host composition.
Development installations use `npm install` with `package-lock=false` and
`prefer-online=true`. The project does not track a lockfile; clean installs
resolve dependencies within the declared version ranges. An existing
`node_modules` tree may retain installed versions, so a
clean installation or explicit refresh is needed when fresh integration matters.
Dependency updates require compatibility verification. Published consumers
resolve runtime dependencies from the published package manifest.
This development integration policy does not establish the resolved inputs or
reproducibility of a consumer's release or deployment; those are determined at
the consumer's installation and deployment boundary.

Markdown publication uses `marked` for body rendering and `yaml` for deterministic front-matter parsing. Both are runtime dependencies because site-wide Markdown and legacy families are served through the CMS web pipeline and enumerated by the CLI. The default site mode requires no family configuration.

`@xmldom/xmldom` is a development-only dependency for strict sitemap XML parsing and entity round-trip checks. Discovery generation has no XML runtime dependency.
