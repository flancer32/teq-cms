# Dependency Injection Rules

- Path: `ctx/docs/architecture/di.md`
- Changed: `20261210`

## Composition Root

TeqCMS uses `@teqfw/di` as the sole mechanism for linking modules.
The `@teqfw/cli` executable creates the container once and assembles the dependency graph.
TeqCMS contributes namespace metadata, a host configurator, a CLI lifecycle
plugin, and the `cms:generate` command descriptor through `package.json`.

TeqCMS DI-managed runtime modules declare dependencies through DI identifiers
and use no static ES imports. Composition-root code may use static imports.
This preserves late binding within TeqCMS.

TeqCMS contributes its own composition configuration and does not depend on
host application code. Runtime settings are read through package-owned typed
configuration components; TeqCMS business components do not read `process.env`
or raw CMS configuration. See [process hosting](process-host.md) for composition
and lifecycle boundaries.
