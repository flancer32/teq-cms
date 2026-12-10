# Issue 36: publication documentation audit

## Plan

1. Compare accepted product and architecture declarations with publication and
   ordinary-template implementation and their documented usage.
2. Correct documentation ambiguity without changing the accepted model or runtime.
3. Identify repository sources for the four obsolete external project files.
4. Review the resulting changes and record verification separately.

## Checklist

- [x] Markdown is authored in Git; agents maintain explicit locale variants.
- [x] CMS-managed translation API calls, jobs and state are excluded.
- [x] Neutral Markdown selection and exact localized sources are distinguished
  from HTML language and representation negotiation.
- [x] Locale redirects for ordinary templates are distinguished from direct
  Markdown publication delivery.
- [x] External replacements are identified; repository changes do not update
  ChatGPT project attachments.
- [x] Independent review compared the implementation and existing tests with
  the documented publication and template contracts.
- [x] Local Markdown links and `git diff --check` passed.
- [ ] ADSM structural validation: blocked by the existing schema 0.8 metadata;
  the installed validator supports schema 0.9.

No runtime or test files changed, so the product test suite was not run. The
absence of translation infrastructure is supported by source and dependency
inspection, not by a dedicated negative runtime test. `adsm-ctx validate .`
reported one metadata-version error and no warnings; schema evolution is outside
this documentation audit.

## Audited files

- Accepted context: `ctx/docs/product/overview.md`, `ctx/docs/ai-intro.md`,
  `ctx/docs/architecture/{overview,decisions,constraints,publication}.md`, and
  `ctx/docs/code/publication.md`.
- Public and package documentation: `README.md`, `docs/publications.md`,
  `docs/errors.md`, `skills/teqfw-cms/SKILL.md`, and its `references/architecture.md`,
  `references/configuration.md`, and `references/verification.md`.
- Implementation and test evidence: `src/Back/Publication/{Handler,Representation,Source,Routing}.mjs`,
  `src/Back/Helper/Web.mjs`, `src/Back/Api/Adapter.mjs`,
  `src/Back/Web/Handler/Template.mjs`, and publication acceptance tests under `test/accept/`.
- Searched active Markdown documentation for legacy translation state, OpenAI,
  translation jobs, API and queue claims; historical reports and changelogs
  were excluded from current-product claims.

## Findings and changes

The issue reports obsolete descriptions in external ChatGPT project files; it
does not establish that equivalent stale files exist in the repository. The
review found no active claim that CMS runs automatic translation or stores its
state. The accepted publication, usage, and package-skill documentation already
describe the current model.

The product overview described a publication only in terms of locale-specific
sources, although site mode also accepts an unlocalized source. Its definition
now includes both. The README now spells out the absence of translation jobs and
state, the neutral Markdown source order, and the distinction between direct
publication delivery and ordinary-template locale redirects. These clarify
existing accepted and implemented behavior; they do not change product meaning.
No implementation/accepted-context conflict was identified in the reviewed
publication and template boundaries.

## External ChatGPT project refresh

Manually remove or replace each old attachment. Use the complete current files
below; each covers a broader area than its obsolete counterpart, so do not
retain the obsolete file alongside its replacement:

| Obsolete external file | Current repository source |
| --- | --- |
| `overview.md` | `ctx/docs/product/overview.md` for the authoritative product model; `README.md` for the human introduction. |
| `locale.md` | `docs/publications.md` for source layout, HTTP URLs, locale and representation selection, and ordinary-template redirects. |
| `translate_func.md` | `ctx/docs/product/overview.md` for the agent-maintained translation boundary; `docs/publications.md` for authored locale variants. |
| `product-value.md` | `README.md` and `ctx/docs/product/overview.md` for product value and boundaries. |

Use the current repository revisions, including this change, when refreshing the
attachments. `ctx/docs/architecture/publication.md` provides the detailed
authoritative engineering contract, and `skills/teqfw-cms/SKILL.md` provides the
consumer integration contract. Updating Git does not update external attachments;
their replacement requires access to the ChatGPT project.
