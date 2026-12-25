# Junjie Li Academic Website

Source for [Junjie Li's academic website](https://L-Jun-Jie.github.io), built with
Jekyll and based on [al-folio](https://github.com/alshedivat/al-folio).
The site contains an academic profile, publications, projects, news, and CV.

## Content and Customization

- Biography and profile: `_pages/about.md`, `assets/img/me.jpg`
- Publications: `_bibliography/papers.bib` (supports optional `ccf = {A|B|C}` venue badges), with PDFs in `assets/pdf/` and previews in `assets/img/publication_preview/`
- Projects: `_projects/`, rendered by `_pages/projects.md`
- Experience: `_data/experience.yml`, rendered by `_pages/experience.md`
- News: `_news/`
- CV: `_data/cv.yml`, rendered by `_pages/cv.md`
- Social and contact links: `_data/socials.yml`
- People, alternative names, and homepage links: `_data/people.yml`
- Site metadata and feature settings: `_config.yml`
- Layouts and components: `_layouts/`, `_includes/`
- Styles: `_sass/`, `assets/css/main.scss`

Use existing entries as examples when editing content. Navigation is controlled by
page frontmatter (`nav` and `nav_order`). Quote YAML strings containing special
characters, and preserve consistent indentation.

Keep `url` and `baseurl` consistent in `_config.yml`. This personal site uses
`url: https://L-Jun-Jie.github.io` and an empty `baseurl:`. A project site would use
its repository path as `baseurl`, such as `/repo-name/`.

## People Links

Manage names and their destinations in `_data/people.yml`. Each person has a stable
ID, a `name`, a `url`, and optional `aliases` for Chinese names or other spellings.
The same registry is used by the website and the CV PDF generator.

Use the reusable Liquid component in Markdown or templates:

```liquid
{% include person.liquid id="yong_lai" %}
{% include person.liquid id="junjie_li" text="Junjie Li (李浚杰)" %}
```

Registered names in rendered page text are also linked automatically, including
publication authors, news, CV entries, headings, and the footer. Existing links,
code/BibTeX, scripts, image descriptions, and page metadata are preserved. A name
inside an element marked `data-no-person-links` is left alone. Add a person to the
registry before using their ID; a misspelled ID causes a clear build error.

To update a homepage URL, edit its single registry entry and rebuild the site.
Regenerate the CV PDF with `python3 bin/render_cv_latex.py` to update PDF links too.
Internal links such as `/` respect `baseurl`; PDF links use the site's full URL.
Run the component's checks inside the Jekyll container with
`bundle exec ruby test/people_test.rb`.

## Local Preview and Validation

Use Docker for local development:

```bash
docker compose pull
docker compose up
```

Open `http://localhost:8080`. Rebuild after changing dependencies or Docker settings:

```bash
docker compose up --build
```

Before every commit, format the repository, rebuild with Docker, and check
navigation, pages, images, and dark mode in the browser:

```bash
# First time only
npm install --save-dev prettier @shopify/prettier-plugin-liquid
npx prettier . --write
docker compose up --build
```

Stop containers with `docker compose down`. If styles or images are missing,
check asset paths and the paired `url`/`baseurl` settings. YAML or Liquid errors
are reported in the Docker build output. Build output and installed dependencies
are ignored by Git; see [the Git workflow](.github/GIT_WORKFLOW.md) before committing.

## Visitor Map

The homepage uses the MapMyVisitors image widget, with a link to detailed visitor
statistics. Its image and statistics URLs are configured under `visitor_map` in
`_config.yml`; set `enabled: false` to hide it. The image version works with the
site's existing Content Security Policy and adapts to mobile and dark mode.

The provider records views of the embedded map, including local previews; this is
a homepage counter, not analytics for every page. Counts start when the widget is
installed and do not recover earlier visits. If the image service is unavailable,
the statistics link remains accessible.

## Visual Enhancements

- AOS adds a small, one-time fade to News, publications, and the project grid.
  Set `enable_scroll_animations: false` in `_config.yml` to disable it.
- PhotoSwipe opens paper thumbnails in a full-page image viewer on About and
  Publications. The pages opt in with `images.photoswipe: true`; ordinary image
  links remain usable without JavaScript. Other zoomable images retain Medium Zoom.
- Bootstrap tooltips label social icons and publication actions on hover or
  keyboard focus. Set `enable_ui_tooltips: false` to disable these hints; this is
  separate from the theme's `enable_tooltips` heading-link feature.
- The homepage's expandable Constraint Playground lets visitors combine four
  conditions on integer pairs from 0 to 5, inspect satisfying assignments, and
  find a unique solution. It runs entirely in the browser. Set
  `enable_constraint_playground: false` to hide it.
- News entries with `celebrate: true` get a small celebration button. Its label
  can be customized with `celebrate_label`. Confetti loads only on the first
  click, and reduced-motion visitors receive a text response. Set
  `enable_news_celebration: false` to disable the buttons.

The interactions respect reduced-motion preferences. Shared control and thumbnail
styles live in `_sass/_interaction-polish.scss`. AOS 2.3.4 and PhotoSwipe 5.4.4 are
served locally from `assets/vendor/`, with their MIT licenses included. The files
come from the corresponding published npm packages; keep versions and the library
URLs in `_config.yml` in sync when updating them.
The celebration effect uses locally served Canvas Confetti 1.9.4 with its ISC
license. Check the playground's solver with
`node --test test/constraint-model.test.mjs`.

## CV PDF

The website CV and PDF use `_data/cv.yml` as the content source. Regenerate the
LaTeX source, PDFs, and preview image with:

```bash
python3 bin/render_cv_latex.py
```

The script requires Python with PyYAML and either `latexmk` with XeLaTeX or
`tectonic`. Install `pdftoppm` to regenerate the preview image. It updates
`_cv/cv.tex`, `_cv/cv.pdf`, `assets/pdf/cv.pdf`, and `assets/img/cv-preview.png`.

## Deployment and Citations

The deployment workflow publishes the built site to GitHub Pages when site changes
are pushed to the main branch. Review the workflow result after deployment;
README-only changes do not trigger a site build.

The scheduled `update-citations.yml` workflow runs `bin/update_scholar_citations.py`
to refresh `_data/citations.yml` for the configured Scholar profile. The file is
generated rather than maintained by hand.

The theme's license and copyright notices are preserved in [LICENSE](LICENSE).
