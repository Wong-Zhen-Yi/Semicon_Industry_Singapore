# Repository Guidelines

## Project Structure & Module Organization

This repository contains a Windows Electron research terminal. The npm workspace lives in `apps/desktop/`: `electron/` contains the main process, preload bridge, IPC services, and shared contracts; `src/` contains the React 19 renderer, pages, components, styles, and API client. Reviewed industry records are stored in `data/*.json`. Root-level `scripts/` validate or regenerate those records. Keep live RSS discovery separate from reviewed facts, and follow `CURATION.md` when updating data.

## Build, Test, and Development Commands

Run commands from the repository root:

- `npm install` installs root and workspace dependencies.
- `npm run dev` starts electron-vite and the Electron window.
- `npm run typecheck` runs strict TypeScript checks without emitting files.
- `npm test` runs the Vitest suite in happy-dom.
- `npm run validate:data` checks JSON references, evidence, coordinates, and record floors.
- `npm run build` creates production Electron bundles.
- `npm run check` runs validation, typechecking, tests, and build; use it before submitting changes.
- `npm run smoke --workspace singapore-semiconductor-terminal-desktop` runs the Electron smoke test after a build.

Do not run `npm run generate:seed` casually: it overwrites the curated files in `data/`.

## Coding Style & Naming Conventions

Use TypeScript/TSX with two-space indentation, single quotes, and no semicolons, matching existing files. TypeScript is strict; remove unused locals and parameters. Name React components and domain types in `PascalCase`, functions and variables in `camelCase`, and tests `*.test.ts` or `*.test.tsx`. Use `@/` for renderer imports and `@shared/` for shared Electron contracts. Add visual tokens to `src/styles/theme.css`; there is no Tailwind config file.

## Testing Guidelines

Vitest discovers tests under `apps/desktop/electron/**/*.test.ts` and `apps/desktop/src/**/*.test.tsx`. Place tests beside the code they cover and use behavior-focused `describe`/`it` names. Dataset changes must pass both `npm run validate:data` and UI tests because renderer tests use the real reviewed dataset. Run one case with `npm test --workspace singapore-semiconductor-terminal-desktop -- src/pages/Pages.test.tsx -t "test name"`.

## Commit & Pull Request Guidelines

History currently contains only `Initial commit`, so no mature convention exists. Use short, imperative subjects such as `Add facility source validation`, and keep each commit focused. Pull requests should explain the user-visible change, identify data sources or linked issues, list verification performed, and include screenshots for UI changes. Review the diff for unintended generated-data changes before committing.
