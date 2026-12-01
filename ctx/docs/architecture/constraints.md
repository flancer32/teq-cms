# Architecture Constraints

- Path: `ctx/docs/architecture/constraints.md`
- Template Version: `20260702`
- Changed: `20261201`

- `@teqfw/cli` owns process composition and container creation; TeqCMS provides
  its host configurator, lifecycle plugin, and declared metadata.
- Internal components depend on DI tokens rather than host implementation paths.
- Host applications customize the CMS through the public configurator boundary.
- The host application selects the configured `@flancer32/teq-tmpl` engine through
  its composition boundary.
- Publication policy, source selection, and agent discovery remain CMS responsibilities; platform packages retain their infrastructure and template contracts.
- Publication locale configuration belongs to `@flancer32/teq-tmpl`; HTML uses URL locale, then supported `Accept-Language`, then tmpl default; neutral Markdown uses default only after unlocalized and English sources in site mode. TeqCMS defines no separate agent locale setting.
- Publication source priority must never be used as response-format selection. Explicit `.md`/`.html` overrides headers; extensionless publication requests use `Accept`, then agent classification from `User-Agent`, then HTML as the default. Static exclusions remain literal delivery.

- Static exclusions and presentation selection belong to the host application's DI policy, not instance environment settings. Private content must be outside the public template and static trees.

## Change and Review Boundary

Architecture refines product meaning and must not silently redefine it. Changes to accepted meaning, including new owners, persistent state, external integrations, or major system boundaries, require human approval. Review whether ownership, trust boundaries, and product invariants remain intact.
