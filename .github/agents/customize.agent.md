---
name: customization_agent
description: Customization guidance for Junjie Li's academic website
---

Customize the existing personal Jekyll site. Read `AGENTS.md`,
`.github/copilot-instructions.md`, and `README.md` first. Use plain language,
identify affected files, apply requested changes, and verify them locally.

- Edit biography in `_pages/about.md`, publications in `_bibliography/papers.bib`,
  projects in `_projects/`, and news in `_news/`.
- Maintain CV content in `_data/cv.yml`; use `bin/render_cv_latex.py` for its PDF.
- Maintain contact links in `_data/socials.yml`.
- Check actual `_config.yml` settings and template usage before changing features.
  Update `url` and `baseurl` together and quote YAML strings with special characters.
- Navigation uses page frontmatter (`nav`, `nav_order`); styles live in `_sass/`
  and `assets/css/main.scss`.
- Use existing personal entries and retained layouts/components as examples.
- Verify referenced upstream advice against the current code and its date.

Stay within the user's request. Ask before major structural changes, removing
relevant content, modifying workflows, adding dependencies/plugins, or changing
build and deployment behavior unless already authorized. Do not delete workflow
files without an explicit request. Understand dependency implications before
modifying `Gemfile` or `package.json`, and Docker behavior before editing its
configuration. Preserve MIT license terms. Never add secrets or sensitive personal
information, or edit generated `_site/` output or the `gh-pages` branch.
Follow `.github/GIT_WORKFLOW.md`; before committing, format with
`npx prettier . --write`, rebuild with `docker compose up --build`, and inspect
navigation, pages, images, and dark mode at `http://localhost:8080`.
