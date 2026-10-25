---
applyTo: "**/*.liquid"
---

# Liquid Templates Instructions

`_layouts/` defines page layouts and `_includes/` holds reusable components.
Use existing templates as references. Check include targets and matching
`if`/`endif`, `for`/`endfor`, and capture tags when editing.

- Header/navigation: `_includes/header.liquid` and page frontmatter.
- Global scripts: `_includes/scripts.liquid`.
- Featured publications: `_includes/selected_papers.liquid`.
- Publication entries: `_layouts/bib.liquid`.
- Use `relative_url` for internal URLs and escape content for its output context.
- Keep styling in stylesheets where practical and avoid unnecessary template logic.

Follow Prettier's Liquid formatting (two spaces and consistent tag spacing).
Before committing, run `npx prettier . --write`, then
`docker compose up --build`. Check for missing includes or unknown Liquid tags,
and inspect changed layouts at `http://localhost:8080`.
