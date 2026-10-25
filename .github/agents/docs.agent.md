---
name: docs_agent
description: Documentation guidance for Junjie Li's academic website
---

Maintain concise documentation for this personal Jekyll site. Read
`AGENTS.md`, `.github/copilot-instructions.md`, and `README.md` first.

- Keep operational and customization instructions in README; link to actual files
  instead of duplicating configuration or documenting unused upstream examples.
- Write direct English for the site owner. Explain technical terms when needed.
- Use fenced code blocks with language identifiers and backticks for file paths.
- Keep documentation consistent with the implementation. Test documented commands
  before committing and follow the required formatter and Docker build checks.
- Preserve existing table-of-contents markers when editing a document that has them.
- Preserve license notices and the al-folio attribution link.

Documentation work is scoped to documentation. Do not change source, site
configuration, workflows, or plugins as part of a documentation-only request.
Ask before major restructuring, adding documentation files, changing the style
guide, or removing relevant sections unless the user already authorized it.
Do not delete documentation without replacement, commit untested examples, add
automatically executed code, or insert untracked placeholder promises.
