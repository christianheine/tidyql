# TidyQL

A local-first SQL formatter for the browser. Paste SQL, get it formatted to your preferences. Nothing is sent to a server — formatting and settings live entirely in your browser.

## Features

- **16 SQL dialects** (Standard, PostgreSQL, MySQL, BigQuery, Snowflake, T-SQL, …) via [sql-formatter](https://github.com/sql-formatter-org/sql-formatter)
- **CodeMirror 6** editor with SQL syntax highlighting for both input and output
- **Configurable formatting** — keyword/data-type/function/identifier casing, indent style, tab width, line wrap, logical-operator placement, etc.
- **Live preview** — settings apply instantly in a side panel that sits next to the formatted output
- **Light / dark theme** with persisted preference
- **Local persistence** — both your input and your formatting preferences are stored in `localStorage` only
- Copy to clipboard or download as `.sql`

## Stack

- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- Tailwind CSS v4 (class-based dark mode via `@custom-variant`)
- Radix UI primitives (Select, Switch)
- Zustand with `persist` middleware
- CodeMirror 6 + `@codemirror/lang-sql`
- `sql-formatter`

## Develop

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm typecheck    # tsc --noEmit
pnpm lint
pnpm build
```

> Heads up: when changing top-level Tailwind v4 at-rules (`@custom-variant`, `@theme`) in `app/globals.css`, restart `pnpm dev` — Turbopack HMR doesn't pick them up.

## Project layout

```
app/                 # Next.js App Router (page, layout, globals.css)
components/
  sql-editor.tsx     # CodeMirror 6 wrapper, swaps theme via Compartment
  settings-sidebar.tsx
  ui/                # Button, Select, Switch, Dialog primitives
lib/
  store.ts           # Zustand settings store + dialect list
  theme.ts           # Theme store + useApplyTheme hook
  format.ts          # Pure formatter wrapper
  utils.ts           # cn() helper
```

LocalStorage keys: `tidyql:settings`, `tidyql:theme`, `tidyql:input`.

## Deploy to Vercel

Two options.

### A. CLI (fastest)

```bash
pnpm dlx vercel@latest login
pnpm dlx vercel@latest        # first run: links + deploys a preview
pnpm dlx vercel@latest --prod # deploys to production
```

The first invocation interactively asks for the scope (your account or team) and project name, writes a `.vercel/` directory with the link, and triggers a preview build. Subsequent runs reuse the link.

### B. GitHub import (recommended for ongoing work)

1. Push this repo to GitHub.
2. On [vercel.com/new](https://vercel.com/new), import the repository.
3. Accept the auto-detected settings — Vercel detects Next.js and uses `pnpm install` + `pnpm build` automatically. No environment variables are needed (the app is fully client-side).
4. Every push to `main` becomes a production deploy; every other branch / PR gets a preview URL.

That's it — there is no backend, no database, no API routes, and no env vars to set.
