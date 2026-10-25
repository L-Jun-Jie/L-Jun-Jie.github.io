---
applyTo: "_scripts/**/*.js"
---

# JavaScript Scripts Instructions

`_scripts/` contains Jekyll-processed frontend scripts. Files may have YAML
frontmatter specifying a generated `/assets/js/` permalink; `.liquid.js` files
mix Liquid with JavaScript. Use the actual script and `_includes/scripts.liquid`
as references before changing script loading or behavior.

- Preserve valid Liquid and valid generated JavaScript, including comma placement.
- Escape generated values for JavaScript; apply `relative_url` to internal links.
- Resolve third-party library URLs through `_config.yml` settings already used by
  the consuming script. Preserve conditional loading for optional integrations.
- Follow existing manual formatting. `_scripts/` is excluded by `.prettierignore`;
  do not run Prettier directly on it. Run `npx prettier . --write` for other files.

Before committing, rebuild with `docker compose up --build`. Check generated
scripts under `_site/assets/js/`, confirm Liquid has been resolved, and inspect
browser console/network errors. Test the affected interaction in Chrome and Firefox.
