# Issue 35: public reachability clarification

## Analysis and plan

The issue applies to TeqCMS: the previous documentation treated `tmpl/web/` as
intrinsically public although HTTP exposure depends on the host's composition.
The requested clarification preserves publication behavior.

1. Clarify the product and architecture context, including error presentations.
2. Align the README, usage guides, and package-owned skill with those boundaries.
3. Keep implementation and tests unchanged; verify the existing HTTP happy path
   and composition using the relevant acceptance tests.
4. Review the security warning and all affected statements for consistency.

## Verification checklist

- [x] Default configured CMS routes publicly address eligible Markdown; host
  handlers and policies determine actual reachability.
- [x] TeqTmpl lookup/rendering, CMS publication and ordinary HTML routes, and
  TeqFW Web static delivery are distinguished.
- [x] Not every file is a directly retrievable raw resource; templates and
  includes may nevertheless contribute public output or be rendered by routes.
- [x] Publicly reachable content is treated as public, private data is kept out
  of publicly mapped trees, and `indexable: false` is not access control.
- [x] Existing CLI composition and site publication acceptance tests: 11 passed.
- [x] Search for the superseded unconditional wording and `git diff --check`.
- [x] No production code, test, or dependency metadata changes.

## Context validation limitation

`adsm-ctx validate .` reported 17 existing structural/schema errors and no
warnings: this project records schema 0.1.0, while the installed validator
targets 0.8, and the newer verification branch and several required routing
sections are absent. Full schema evolution is outside this issue. No matching
semantic skins exist for the changed context documents. The targeted semantic
review covers the publication and error boundaries, not a whole-project audit.
