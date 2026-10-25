---
applyTo: "_news/**/*.md,_pages/**/*.md,_posts/**/*.md,_projects/**/*.md"
---

# Markdown Content Instructions

Use existing personal content as the reference. `_pages/` holds static pages,
`_news/` holds announcements, and `_projects/` holds research projects.

- Start content files with YAML frontmatter. Preserve their layout, permalink,
  navigation settings, and any template-specific fields unless intentionally changed.
- News uses `layout: post`, `title`, and an ISO date (`YYYY-MM-DD`).
- Pages and projects use `layout: page`; projects use `importance` for sorting
  and the fields consumed by `_pages/projects.md` for icons and links.
- If adding a blog post, use `_posts/YYYY-MM-DD-title.md`, with `layout: post`,
  `title`, and `date`. Confirm a listing page is configured if one is needed.
- Use descriptive filenames and image alt text. Check asset paths exist.
- Retained includes such as `figure.liquid`, `video.liquid`, and `bib_search.liquid`
  can be used where appropriate; check their parameters in the source.
- Preserve balanced Liquid tags and valid YAML. Quote special-character strings.

Before committing, run `npx prettier . --write` and `docker compose up --build`.
Inspect the changed pages, links, and images at `http://localhost:8080`.
