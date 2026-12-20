# AGENTS.md: ts_blog_fe

Guidance for AI coding assistants (Claude Code, Codex, Cursor, Copilot…) and new contributors.
Read this file first. It is short on purpose; `README.md` holds the details.

## 1. The project

**Today Story (TS)** is a photo-first social app: people post short notes with up to 9 photos,
browse them in a Pinterest-style masonry feed, like, comment and search (accent-insensitive:
"da lat" finds "Đà Lạt"). The UI is in **Vietnamese**, pink brand colour, mobile-first.

| Part | Repository | Production |
|---|---|---|
| Web app (this repo) | `trucanhtran/ts_blog_fe` | https://ts-blog-fe.vercel.app (Vercel, deploys `master`) |
| JSON API | `trucanhtran/ts_blog_api` | https://ts-blog-api.onrender.com/api/v1 (Render; sleeps when idle, ~50 s cold start) |

More context, in Confluence (space SD): "Today Story — System architecture", "Product
overview" and "Deployment & operations runbook". Tasks live in Jira project **TS**. The API
repo has its own `AGENTS.md` with the backend rules.

## 2. Stack

Next.js 15 (App Router, `output: standalone`, Turbopack in dev) · React 19 · TypeScript (strict,
alias `@/*`) · Tailwind CSS 3 · next-intl (vi default, en) · axios · `@ts-blog/api-client`
(generated from the API's OpenAPI spec) · Vitest + React Testing Library · ESLint 9 + Prettier 3
· Husky (pre-commit runs lint). Node ≥ 22.

## 3. Commands

```bash
npm install                 # also installs the Husky hooks
npm run dev                 # http://localhost:3001 (mock data unless NEXT_PUBLIC_USE_MOCKS=false)
npm run lint                # ESLint + Prettier rules
npm run typecheck           # tsc --noEmit
npm test                    # Vitest
npm run build               # production build, as Vercel runs it
npm run format              # Prettier write
```

Before every PR, run what CI (`.github/workflows/ci.yml`) runs:
`npm run lint -- --max-warnings=0 && npm run format:check && npm run typecheck && npm test && npm run build`.
CI runs on every pull request and push to `master`; merge only when it is green.
The API runs on port 3000 (see ts_blog_api); set `NEXT_PUBLIC_USE_MOCKS=false` and
`NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1` in `.env.local` to use it.

## 4. Code map

| Path | What lives there |
|---|---|
| `src/app/` | Routes. `(main)` = pages inside the AppShell; `(auth)` = login/signup; `@modal/(.)notes/[id]` shows a note as a modal over the feed |
| `src/components/<feature>/` | Feature components: `feed`, `note`, `create`, `search`, `profile`, `account`, `auth`, `layout`, `brand`, `icons` |
| `src/components/ui/` | Design-system primitives (`Button`, `Chip`, `NoteCard`, `MasonryGrid`, `TextField`, `Avatar`…), exported from `index.ts` |
| `src/hooks/` | Client hooks (`useFeed`, `useNote`, `useNoteLike`, `useComments`) |
| `src/lib/` | Data access (`notes`, `auth`, `comments`, `topics`, `uploads`…), `apiClient.ts` (generated client), `axios.ts` (token + 401 handling), `api.ts` (`getApiErrorMessage`), `env.ts`, `token.ts`, `cn.ts`, `format.ts` |
| `src/mocks/` | Mock data with the same envelopes as the API; used when `USE_MOCKS` |
| `src/types/` | App types (`Note`, `Paginated<T>`, `ApiErrorBody`…) |
| `src/i18n/messages/{vi,en}.json` | Every user-facing string |
| `src/theme/tokens.ts`, `tailwind.config.ts` | Design tokens (colours, spacing) |
| `src/test/` | Test setup and helpers (`render.tsx`, `fixtures.ts`, `navigation.ts`) |
| `vendor/ts-blog-api-client-*.tgz` | The generated API client package |

## 5. Conventions

**Data and API**
- Components never call axios or the generated client directly. Data goes through a function in
  `src/lib/<resource>.ts`, which maps API types (`ApiPost`) to app types (`Note`) and switches
  to `src/mocks/` when `USE_MOCKS` is true. Add the mock alongside every new call.
- Use the generated client from `@/lib/apiClient`. After an API change, rebuild the client in
  ts_blog_api and reinstall the tarball by path (README → "Generated API client"); commit
  `package-lock.json` with it.
- Lists use the cursor envelope `Paginated<T>` (`data`, `meta.next_cursor`); show API errors
  with `getApiErrorMessage`.

**React and Next.js**
- Server components by default; add `"use client"` only for state, effects, events or browser
  APIs, and keep that boundary as low in the tree as possible.
- Components are `PascalCase.tsx` exporting a named arrow-function component with a
  `<Name>Props` interface. Hooks are `useX.ts`. Tests sit next to the file as `*.test.ts(x)`.
- Imports are grouped with comment headers in this order: `// import next` (framework, React,
  next-intl), `// import component`, `// import hooks`, `// import lib`, `// import theme`,
  `// import mocks`, `// import types`. Use the `@/` alias, `import type` for types.
- Styling: Tailwind classes and design tokens only (no inline colours or hard-coded hex values);
  merge classes with `cn()`. Reuse `src/components/ui` before creating a new primitive.
- Text: every user-facing string goes in `src/i18n/messages/vi.json` and `en.json`
  (`useTranslations` / `getTranslations`); never hard-code Vietnamese or English in JSX.
- Accessibility: semantic elements, labelled controls (`aria-label` on icon buttons), visible
  focus, 44 px touch targets, `alt` text on images. The existing components are the reference.
- Formatting is Prettier (double quotes, semicolons, width 100, trailing commas es5); do not
  hand-format against it.

**Language**: code, comments, commit messages, PRs and Jira issues in English; UI text in
Vietnamese through i18n.

## 6. Security rules (must follow)

- **Secrets never reach the browser.** Only `NEXT_PUBLIC_*` variables are exposed, and they hold
  public values only (API URL, app URL, mock flag). No API keys or tokens in code, env files
  committed to git, logs, issues or AI chats.
- **Auth token:** the bearer token lives in `localStorage` under `token` and is attached only by
  the axios interceptor (`src/lib/axios.ts`). Never log it, put it in a URL, or send it to any
  host other than `API_URL`. A 401 clears the session (`authEvents`).
- **XSS:** never use `dangerouslySetInnerHTML` with user content; render text as text (React
  escapes it). Highlighting search matches goes through `HighlightedText`.
- **Redirects:** `?next=` and other redirect targets must be same-site paths (`lib/paths.ts`);
  never redirect to a URL taken from user input.
- **Links and images from users:** external links get `rel="noopener noreferrer"`; images come
  only from the API's image URLs.
- **Authorization is the API's job**, but the UI must not offer actions the user cannot take
  (edit/delete only on your own notes) and must handle 401/403/404 gracefully.
- **Dependencies:** add a package only when needed, prefer well-maintained ones, and commit the
  lockfile. Do not disable ESLint rules to silence warnings without a comment explaining why.

## 7. Clean code rules

- Small components and functions with one job and clear names; extract a hook when logic is
  shared or a component grows past what fits on a screen.
- No `any` (use `unknown` and narrow), no unused exports, dead code, commented-out code or
  `console.log`. TODOs carry a Jira key: `// TODO(TS-42): ...`.
- Constants for limits and magic values; reuse existing helpers (`cn`, `formatCount`,
  `getApiErrorMessage`, `src/lib/search.ts`) instead of re-implementing them.
- Keep a change focused on its Jira issue; unrelated refactors get their own issue and PR.
- Tests cover behaviour the user sees (React Testing Library queries by role/label), including
  loading, empty and error states. Mock at the `src/lib` boundary, not inside components.

## 8. Workflow

1. Every change has a Jira issue in project **TS**. Issue titles start with their number:
   `32 Add AGENTS.md, coding rules and a review skill for AI assistants`.
2. Branch from the latest `master`: `ts-<number>-<short-slug>` (e.g. `ts-26-follow-users`).
3. Commit subjects start with the key: `TS-26 Add the Follow button`.
4. PR title: `TS-<number> <summary>`; the body says what changed, how it was tested (screens,
   mock and real-API mode) and links the Jira issue. Run the checks in §3, then the `ts-review`
   skill (`.claude/skills/ts-review`) before asking for a merge.
5. Merge with a merge commit. Vercel deploys `master`; check the production deployment is Ready
   and the change works on https://ts-blog-fe.vercel.app, then move the Jira issue to **Launch**.

Never push to `master` directly, never force-push shared branches, and never change Vercel
settings or environment variables without the owner's explicit go-ahead.
