# Agent Guidelines for Junjie Li's Website

This repository is a personal Jekyll academic website based on al-folio.
Read [`.github/copilot-instructions.md`](.github/copilot-instructions.md) first.
Use [README.md](README.md) for content locations, Docker preview, CV generation,
and deployment. Follow [.github/GIT_WORKFLOW.md](.github/GIT_WORKFLOW.md) for Git practices.

## Required Validation

Always use Docker for local development. Before every commit:

```bash
# First time only
npm install --save-dev prettier @shopify/prettier-plugin-liquid
npx prettier . --write
docker compose up --build
```

Open `http://localhost:8080` and check navigation, pages, images, and dark mode.
Use `docker compose pull` to update the image and `docker compose down` to stop it.

## Configuration and Scoped Guidance

Update `url` and `baseurl` together in `_config.yml`:

- Personal site: `url: https://L-Jun-Jie.github.io` and empty `baseurl:`.
- Project site: `url: https://username.github.io` and `baseurl: /repo-name/`.
- Quote YAML strings containing special characters, such as `title: "My: Cool Site"`.

Consult the relevant instructions before editing:

- [Customization](.github/agents/customize.agent.md)
- [Documentation](.github/agents/docs.agent.md)
- [Markdown content](.github/instructions/markdown-content.instructions.md)
- [YAML configuration](.github/instructions/yaml-configuration.instructions.md)
- [BibTeX](.github/instructions/bibtex-bibliography.instructions.md)
- [Liquid](.github/instructions/liquid-templates.instructions.md)
- [JavaScript](.github/instructions/javascript-scripts.instructions.md)
