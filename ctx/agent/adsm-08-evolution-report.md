# ADSM 0.8 evolution and template review

## Scope and method

Reviewed existing project documents corresponding to the installed `adsm-ctx`
templates, comparing semantic responsibilities and template markers. Adapted
project-specific content without creating unused example documents. The project's
`code/verification.md` adapts the `code/testing.md` template under its existing
name. There are no matching semantic skins. The optional GitHub template does not
apply because this repository has no `.github/` instruction boundary.

## Outcome

Added the mandatory cross-cutting verification boundary and synchronized context
routing and template versions. Existing project checks, published-package rules,
dependency ranges, development lockfile, and explicit compatibility contracts are
preserved. The obsolete completed migration checklist and historical narration were
removed from declarations; Git retains their history. Project test commands are
distinguished from bounded product verification; no durable verification
specification or empty target category was invented.

The installed generic guidance prefers fresh first-party integration by default;
this project explicitly documents a development lockfile and Git-based tmpl
dependency. This evolution does not change manifests, lockfiles, release policies,
or test scripts. Changing those policies requires a separate project decision.
No browser-specific context is present; no additional specialized skill was needed
for the structural and editorial changes. This review does not certify runtime
behavior or constitute a comprehensive product verification.

`adsm-ctx validate .` passes for schema 0.8 with zero errors and warnings.
The verification boundary currently contains no durable specifications. The
template review covers documents with corresponding installed templates and the
adapted testing document; absent optional template documents were not created.
