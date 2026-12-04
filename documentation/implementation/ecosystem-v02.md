# JAFARI ecosystem v0.2

Implemented scope:

- Consolidated React experience with 30 prerendered pages: home, four products, About, Engineering, Docs, Privacy and Terms in RU / KZ / EN.
- Kazakh public route code `kz`; standard metadata and chart locale `kk` / `kk-KZ`.
- Direct localized URL takes precedence; unprefixed entry follows saved language, browser preference, then English. Language switching preserves page, product, search and fragment.
- Shared J geometry for all five marks, with generated favicons, touch icons, vector exports, construction sheet and 15 localized social cards.
- New home composition, selectable ecosystem diagram, product cards, single compact header, mobile dialog, two themes plus system appearance, reduced-motion alternatives.
- Live published Charts package with three chart types, adjustable dataset, keyboard support, localized package messages, sample table and matching code snippet.
- Storage file-metadata illustration, Nano sample routing including actual browser arithmetic, and Terminal sample workflow. None connects to real infrastructure or processes an uploaded file.
- Compact product narratives, requirements accordions, source-build commands and verified upstream reference links.
- Localized SEO titles/descriptions, canonical and alternate links, sitemap, robots and 404 pages.

Validation:

- Workspace TypeScript checks passed.
- Full unit suite: 325 tests across 31 files passed.
- 41 translation/routing/shared-icon and component journey checks passed, including appearance preference synchronization.
- Static validation passed for all 30 pages: heading structure, locale attributes, parallel URLs, unique IDs, internal page/fragment links, assets and social cards.
- Production client + SSR build succeeded. Retained standalone production builds and the deploy-example CSP checks are included in the PR validation.
- ESLint and repository-wide formatting checks passed.
- Logo construction sheet inspected at 16–128 px in both themes.

Limits:

- Managed browser preview failed with a relay readiness timeout. The desktop browser tool also returned `the gaas-browser node_repl sandbox cannot be disabled`. No real-browser visual/responsive sign-off is claimed for this revision.
- Kazakh copy is complete but independent native-editor review remains outstanding.
- External product documentation is maintained upstream and may be in English, as stated on the site.
- The original standalone apps remain in source for reference. Their English content is not the current multilingual hosted route set.
