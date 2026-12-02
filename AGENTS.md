<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## UI conventions — HeroUI v3

- Use `@heroui/react` v3 components for all interactive UI across the project, including filters, search, selects, sort controls, pagination, tables, modals, alert dialogs, buttons, checkboxes, and form fields.
- Do not hand-roll equivalents (native `<select>`, custom modal shells, `window.confirm`) when a HeroUI v3 component exists.
- Read the installed component docs in `node_modules/@heroui/react/docs/components/` before using a component; the API differs from HeroUI v1/v2.
- Keep the flat enterprise visual style: white surfaces, slate borders, soft `shadow-sm`, indigo accents, no decorative animation.

