# Publication Code Map

- Path: `ctx/docs/code/publication.md`
- Changed: `20261210`

This map refines the required [publication contract](../architecture/publication.md).

- `src/Back/Config.mjs` projects CMS publication, discovery, and agent-message settings.
- `src/Back/Publication/Source.mjs` validates and reads publication sources; `readHtml()` selects the HTML source and `hasRoute()` detects authored routes.
- `src/Back/Publication/Catalog.mjs` enumerates sources and exposes presentation and representation inventories to HTTP and discovery consumers.
- `src/Back/Publication/Enricher.mjs` defines the host HTML render data extension; `Blocks.mjs` projects explicitly requested keyed sections.
- `src/Back/Discovery/Policy.mjs` defines the host standalone HTML discovery extension.
- `src/Back/Publication/Representation.mjs` selects the HTTP representation independently of source selection.
- `src/Back/Publication/Handler.mjs` orchestrates route interpretation, source and representation selection, HTTP response metadata, and rendering through `Fl32_Tmpl_Back_Service_Render$`. It uses `Helper/Web.extractLocale()` for HTML language selection and registers before ordinary template and static handlers.
- `src/Back/Discovery/Generator.mjs` generates discovery files through `cms:generate` using the catalog inventory.
- `src/Back/Cli/Plugin.mjs` registers CMS web handlers; publication and static failures delegate to `Web/Error/Respond`. `Web/Error/Policy` is the replaceable error-presentation contract. See [error responses](../architecture/errors.md).
- `src/Back/Publication/Policy.mjs` defines the replaceable host policy contract; `Routing.mjs` validates policy and shares route interpretation across consumers.
- `src/Back/Web/Handler/StaticRoute.mjs` delegates static-only URLs to the standard static handler.
- `src/Back/Web/Handler/AgentMessage.mjs` receives agent messages; `src/Back/Agent/Inbox.mjs` stores them.

The public DI contracts for metadata consumers are `Fl32_Cms_Back_Publication_Source$` and `Fl32_Cms_Back_Publication_Catalog$`. Catalog entries contain source, metadata, Markdown, and derived HTML as separate fields.

## Required verification

Tests must cover the following contracts, including the listed boundary cases:

- **Representation and language:** URL, weighted and regional `Accept-Language`, default and changed non-English default with English sources; missing or invalid selected languages; language cache variation; stable agent Markdown; suffix precedence over conflicting headers; Accept preference and rejection; agent hints and HTML default; representation cache variation; the six neutral/localized extensionless, `.md`, and `.html` forms.
- **Source identity and availability:** neutral HTML including unlocalized-only sites; unlocalized source precedence and corruption; exact locale HTML; neutral source preference with a non-English tmpl default; absence of both candidate sources; absent or unmaintained HTML default; agreement between exact Markdown and presentation input; representation availability and links.
- **Routing and presentation:** site publication without registration; root and nested index identities, slash-dependent candidate order, canonical URLs, selected-source failures, ordinary HTML directory fallback, and tiered home delivery; static exclusion boundaries without template fallback; unsupported or chained suffixes; safe source access; reserved locale prefixes; missing and empty presentations and presentation fallback; legacy-family compatibility.
- **Extensions:** undated and strictly validated dated sources; enrichment isolation, reserved keys, errors and HTML-only invocation; named blocks, locale keys, fences, malformed or duplicate keys and unchanged whole-body/raw output.
- **Discovery:** explicit standalone HTML, accurate available alternates and independent sitemap/llms preferences; guaranteed Markdown discovery links; alias-independent canonical links and discovery without duplicates; agreement between discovery and HTTP publication.
- **Composition and privacy:** real CLI substitution of host policy; the real CMS plugin and web pipeline order; private inbox boundaries.

[Code verification](verification.md) describes the test levels and their evidence limits; the [architecture contract](../architecture/publication.md) defines the behavior being verified.
