---
applyTo: "**/*.bib,_bibliography/**"
excludeAgent: "code-review"
---

# BibTeX Bibliography Instructions

Maintain publications in `_bibliography/papers.bib`, following existing entries.
The jekyll-scholar plugin renders entries through `_layouts/bib.liquid`;
pages use `{% bibliography %}` and can cite keys with `{% cite key %}`.

- Use unique entry keys, balanced braces/quotes, and comma-separated fields.
- Separate authors with `and`; protect title capitalization with braces and
  escape special characters using LaTeX conventions.
- Keep keys and field formatting consistent. When removing an entry, check
  references to its key in site content.
- Retained custom fields include `abstract`, `award`, `ccf`, `code`, `doi`, `html`,
  `pdf`, `poster`, `preview`, `selected`, and `slides`. Check the rendering
  template for additional fields and their behavior.
- Bare PDF filenames resolve under `assets/pdf/`; bare preview filenames resolve
  under `assets/img/publication_preview/`. Full external URLs are also supported.
- Author highlighting is configured in `_config.yml` under `scholar`.

Before committing, run the repository formatter and `docker compose up --build`.
Check for BibTeX errors and verify entries, author highlighting, PDFs, and preview
images at `http://localhost:8080/publications/`.
