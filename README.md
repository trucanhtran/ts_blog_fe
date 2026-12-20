# TS — Today Story (web)

Front-end for **Today Story (TS)**, a Pinterest-style social network for sharing real-life experiences (travel, food, beauty, home…). Next.js App Router + TypeScript + Tailwind CSS, with ESLint, Prettier, Vitest and Husky. Talks to the Rails API in [`ts_blog_api`](https://github.com/trucanhtran/ts_blog_api).

---

## Quick start

```bash
cp .env.example .env.local   # optional — defaults work with mock data
npm install
npm run dev                  # http://localhost:3001
```

| Port | Service                                    |
| ---- | ------------------------------------------ |
| 3001 | This app (`npm run dev` / `npm run start`) |
| 3000 | `ts_blog_api` (Rails) — `/api/v1/...`      |

### Environment variables

| Variable                | Default                        | Purpose                                                               |
| ----------------------- | ------------------------------ | --------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`   | `http://localhost:3000/api/v1` | Base URL for axios (`src/lib/axios.ts`)                               |
| `NEXT_PUBLIC_USE_MOCKS` | `true`                         | `false` = call the real API; otherwise every screen uses `src/mocks/` |
| `NEXT_PUBLIC_APP_URL`   | `https://ts-blog.com`          | `metadataBase` for Open Graph / Twitter tags                          |

---

## Design system (Sprint 0)

Tokens live in `src/theme/tokens.ts` and are exposed as Tailwind colours in `tailwind.config.ts`.

| Token          | Hex                   | Tailwind                     | Use                                           |
| -------------- | --------------------- | ---------------------------- | --------------------------------------------- |
| brand          | `#FF6688`             | `bg-brand`                   | Primary buttons, selected chips, accents      |
| on-brand       | `#331122`             | `text-on-brand`              | **Text on pink** (6.0:1). Never white on pink |
| brand-strong   | `#CC1155`             | `text-brand-strong`          | Pink links/text on white (5.6:1), focus ring  |
| brand-deep     | `#AA1144`             | `text-brand-deep`            | Text on the pink tint (6.6:1)                 |
| tint           | `#FFEFF3`             | `bg-tint`                    | Soft pink surfaces                            |
| ink / muted    | `#1F1F1F` / `#5F5F5F` | `text-ink` / `text-muted`    | Body text / secondary text                    |
| line / surface | `#E7E5E4` / `#F4F4F3` | `border-line` / `bg-surface` | Dividers / inputs, chips                      |

- Font: **Be Vietnam Pro** (400/500/600/700, latin + vietnamese) via `next/font`.
- Logo: `src/components/brand/Logo.tsx` — note card with a folded corner + sparkles (`LogoMark` tones `pink` / `dark` / `plain`; ≤32px uses the single-sparkle version). Favicon: `src/app/icon.svg`.
- Touch targets are at least 44px (buttons, chips, tab bar).

### Building blocks

| Path                                  | What                                                               |
| ------------------------------------- | ------------------------------------------------------------------ |
| `src/components/layout/AppShell.tsx`  | Desktop left rail + sticky top bar; mobile header + bottom tab bar |
| `src/components/ui/`                  | `Button`/`ButtonLink`, `Chip`, `Avatar`, `NoteCard`, `MasonryGrid` |
| `src/lib/masonry.ts`                  | Pure shortest-column placement (uses cover width/height)           |
| `src/hooks/useFeed.ts`                | Cursor-paginated feed (`next_cursor`), reset on tab/topic change   |
| `src/lib/notes.ts`, `src/lib/auth.ts` | API calls (`/posts`, `/auth/*`, `/me`) + normalisation             |
| `src/types/`                          | `Note`, `Author`, `Paginated<T>` — the API contract                |
| `src/mocks/notes.ts`                  | Mock feed with the same `{ data, meta: { next_cursor } }` envelope |

Routes: `/` (home feed), and placeholders for `/explore`, `/create`, `/notifications`, `/me`, `/notes/[id]` (built in later sprints). `/home` redirects to `/`.

## Sprint 1: auth, notes, likes, comments

| Route / path                                      | What                                                                                        |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `/login`, `/signup` (`src/app/(auth)/`)           | Card over a dimmed masonry; `?next=` is honoured (same-site paths only, `lib/paths.ts`)     |
| `/create`                                         | Signed-in only (`RequireAuth`); images upload at once (`POST /uploads`), then `POST /posts` |
| `/notes/[id]`                                     | Full page on a direct visit                                                                 |
| `src/app/(main)/@modal/(.)notes/[id]`             | The same note as a modal over the feed (intercepting + parallel routes)                     |
| `/me`                                             | Your profile (`/u/<username>`), or sign in / sign up when signed out                        |
| `src/components/providers/AuthProvider.tsx`       | `useAuth()`: token in `localStorage.token`, `GET /me` on load, a 401 clears the session     |
| `src/components/note/LikeButton.tsx` + `LikeIcon` | The like control (sparkle from the logo). Swap the icon here only                           |
| `src/hooks/useNoteLike.ts`                        | Optimistic like/unlike with rollback; signed-out users go to `/login?next=…`                |
| `src/lib/noteEvents.ts`                           | Likes and deletes in the detail view update the feed's cards                                |

Real-API mode (`NEXT_PUBLIC_USE_MOCKS=false`) only calls `GET /posts` for "Dành cho bạn"; the "Đang theo dõi" and "Gần bạn" tabs show "Sắp có" until the API serves them.

Mock mode signs in with any email and a password of 8+ characters (signing up as username `taken` shows the 422 path). Mock likes, comments and new notes live in memory until the tab reloads.

## Sprint 2: profile and search

| Route / path                                   | What                                                                                         |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `/u/[username]`                                | Profile: avatar, bio, note and like counts; tabs "Note" and (your own) "Đã thích"            |
| `src/components/profile/EditProfileDialog.tsx` | `PATCH /me`: name, username, bio, avatar (uploaded with `POST /uploads`); sends changes only |
| `/explore`                                     | Topic chips and notes by topic (`?topic=`)                                                   |
| `/explore?q=…&tab=notes\|people\|topics`       | Search: notes (`GET /posts?q=`, with the total), people (`GET /users?q=`), topics            |
| `src/lib/search.ts`                            | Case- and accent-insensitive matching and highlighting ("da lat" marks "Đà Lạt")             |

The API ignores accents as well, so results and highlights agree. Topics are matched in the
browser (there are ten). Following people, collections ("Lưu") and the search filters in the
wireframe come in later sprints. On mobile, sign out is on your own profile.

### Generated API client

Real-API calls go through `@ts-blog/api-client`, a typed client generated from the API's
OpenAPI spec (`swagger/v1/swagger.yaml` in `ts_blog_api`, browsable at
http://localhost:3000/api-docs). It is installed from `vendor/ts-blog-api-client-1.0.0.tgz`;
`src/lib/apiClient.ts` creates the API classes on the shared axios setup, and the data
functions in `src/lib/` (`notes`, `auth`, `comments`, `topics`, `uploads`) call them.

After an API change, rebuild the client in `ts_blog_api` and reinstall it here:

```bash
make openapi-pack-typescript                                     # in ts_blog_api
cp clients/ts-blog-api-client-1.0.0.tgz ../ts_blog_fe/vendor/      # in ts_blog_api
npm install ./vendor/ts-blog-api-client-1.0.0.tgz                 # in ts_blog_fe
```

Install the tarball by path: the version stays 1.0.0, so a plain `npm install` keeps the old
client. Installing it by path updates its integrity hash in `package-lock.json`, so commit that
too (`npm ci` refuses a tarball that does not match). In Docker, run the same command with
`docker compose exec dev`, then restart the dev server: webpack caches the old client.

---

## Tech Stack & Versions

| Category        | Technology   | Version | Description                                                             |
| --------------- | ------------ | ------- | ----------------------------------------------------------------------- |
| **Runtime**     | Node.js      | ≥ 22    | Required for local dev; Docker uses Node 22 Alpine                      |
| **Framework**   | Next.js      | 15.x    | App Router, Turbopack for dev                                           |
| **UI**          | React        | 19.x    | React DOM 19                                                            |
| **Language**    | TypeScript   | 5.x     | Strict mode, path alias `@/*`                                           |
| **Styling**     | Tailwind CSS | 3.x     | PostCSS + Autoprefixer                                                  |
| **Linting**     | ESLint       | 9.x     | Flat config; Next.js + TypeScript + Prettier                            |
| **Formatting**  | Prettier     | 3.x     | Integrated with ESLint                                                  |
| **Testing**     | Vitest       | 2.x     | Unit tests; jsdom, React Testing Library                                |
| **Git hooks**   | Husky        | 9.x     | Pre-commit: lint + test                                                 |
| **Container**   | Docker       | -       | Multi-stage Dockerfile; Node 22 Alpine                                  |
| **HTTP client** | Axios        | 1.x     | Configured in `src/lib/axios.ts`; base URL via `NEXT_PUBLIC_API_URL`    |
| **i18n**        | next-intl    | 3.x     | Messages in `src/i18n/messages/`; `useTranslations` / `getTranslations` |

---

## Requirements

- **Local development:** Node.js ≥ 22, npm
- **Docker:** Docker Engine + Docker Compose

---

## Commands (detailed)

### Install dependencies

```bash
npm install
```

Installs all dependencies and runs `prepare`, which sets up Husky git hooks (e.g. pre-commit).

---

### Development server

```bash
npm run dev
```

- Starts the Next.js dev server with **Turbopack**.
- App: **http://localhost:3001** (the Rails API uses 3000)
- Hot reload on file changes.

**If a new route returns 404:** stop the dev server, run `rm -rf .next && npm run dev`, or try `npm run dev:no-turbopack`.

---

### Production build

```bash
npm run build
```

- Builds the app for production (output: `.next`).
- Uses `output: "standalone"` for Docker/self-hosting.

---

### Run production build locally

```bash
npm run start
```

- Serves the app from the result of `npm run build`.
- Use after running `npm run build`; typically used in Docker or staging.

---

### Linting

```bash
npm run lint
```

- Runs ESLint (Next.js core-web-vitals + TypeScript + Prettier rules).
- Fails the script if there are errors.

```bash
npm run lint:fix
```

- Same as `lint` but applies auto-fixes where possible (e.g. some ESLint and Prettier fixes).

---

### Formatting

```bash
npm run format
```

- Runs Prettier and **overwrites** files under `src/**` (`.ts`, `.tsx`, `.js`, `.jsx`, `.json`, `.css`, `.md`) to match `.prettierrc`.

```bash
npm run format:check
```

- Runs Prettier in **check-only** mode (no writes). Useful in CI to ensure code is formatted.

---

### Tests

```bash
npm run test
```

- Runs Vitest once (no watch). Used in CI and by the Husky pre-commit hook.
- Tests are under `src/**/*.{test,spec}.{ts,tsx}`.

```bash
npm run test:watch
```

- Runs Vitest in watch mode; re-runs tests when files change.

---

### Docker (dev only)

Một service: build từ **Dockerfile** (target `dev`), mount source để hot reload.

**Chạy:**

```bash
docker compose up
```

- Cài dependency + chạy dev server. Hot reload, thêm file không cần build. **http://localhost:3001** — Dừng: `Ctrl+C`.

**Chạy nền:**

```bash
docker compose up -d
```

**Dừng:**

```bash
docker compose down
```

| Lệnh                         | Mô tả                 |
| ---------------------------- | --------------------- |
| `docker compose up`          | Chạy dev (foreground) |
| `docker compose up -d`       | Chạy dev nền          |
| `docker compose down`        | Dừng và xóa container |
| `docker compose logs -f dev` | Xem log dev           |

**Production:** Khi cần build image để deploy thì dùng Dockerfile: `docker build -t ts-blog-fe . && docker run -p 3001:3001 ts-blog-fe`.

---

## Git hooks (Husky)

On `git commit`, the **pre-commit** hook runs `npm run lint` — ESLint must pass, otherwise the commit is aborted. Run `npm test` yourself before pushing.

Hooks are installed when you run `npm install` (via the `prepare` script).

## CI (GitHub Actions)

`.github/workflows/ci.yml` runs on every pull request and every push to `master`, on Node 22:
`npm ci`, ESLint with no warnings allowed, Prettier check, type-check, Vitest and a production
build (mock mode). Run the same locally before opening a PR:

```bash
npm run lint -- --max-warnings=0 && npm run format:check && npm run typecheck && npm test && npm run build
```

Vercel still deploys `master` through its Git integration; merge only when CI is green.

---

## Project structure (overview)

| Path                             | Purpose                                                 |
| -------------------------------- | ------------------------------------------------------- |
| `src/app/`                       | App Router: root layout, `(main)` group inside AppShell |
| `src/components/`                | Brand, layout (AppShell), UI kit, feed, icons           |
| `src/hooks/`                     | Client hooks (`useFeed`)                                |
| `src/lib/axios.ts`               | Axios instances: baseURL, bearer token interceptor      |
| `src/lib/apiClient.ts`           | Generated API client (`@ts-blog/api-client`), see below |
| `src/lib/api.ts`                 | `apiGet/Post/Put/Patch/Delete`, `getApiErrorMessage`    |
| `src/mocks/`                     | Mock data matching the API envelopes                    |
| `src/theme/tokens.ts`            | Design tokens (colours)                                 |
| `src/types/`                     | API contract types                                      |
| `src/i18n/`                      | i18n config, request, messages (en, vi)                 |
| `src/test/`                      | Test setup (e.g. Vitest + Testing Library)              |
| `public/`                        | Static assets                                           |
| `Dockerfile`                     | Multi-stage build; Node 22 Alpine; standalone output    |
| `docker-compose.yml`             | Defines `dev` service on port 3001                      |
| `eslint.config.mjs`              | ESLint flat config                                      |
| `.prettierrc`, `.prettierignore` | Prettier config and ignore list                         |
| `.husky/pre-commit`              | Pre-commit hook: lint                                   |
| `.vscode/`                       | Suggested editor settings (format on save, ESLint)      |

---

## i18n (next-intl)

- **Config:** `src/i18n/config.ts` — `locales`, `defaultLocale` (vi).
- **Request:** `src/i18n/request.ts` — `getRequestConfig` loads messages for the active locale.
- **Messages:** `src/i18n/messages/en.json`, `vi.json` — namespaced keys (e.g. `home.title`, `common.loading`).
- **Usage:** Server: `getTranslations('home')` from `next-intl/server`. Client: `useTranslations('home')` from `next-intl`. Root layout wraps with `NextIntlClientProvider` and `getMessages()`.
- **Import:** `import { defaultLocale, type Locale } from '@/i18n';`

---

## Deploy (Vercel, free)

The web app deploys to Vercel's Hobby plan as is (Next.js preset, default build command). The
API, database and image storage are set up first: see `DEPLOY.md` in ts_blog_api for the whole
free setup (Render + Neon + Supabase Storage + Vercel). Project environment variables:

| Variable                | Value                                 |
| ----------------------- | ------------------------------------- |
| `NEXT_PUBLIC_API_URL`   | `https://<api>.onrender.com/api/v1`   |
| `NEXT_PUBLIC_USE_MOCKS` | `false`                               |
| `NEXT_PUBLIC_APP_URL`   | `https://<project>.vercel.app`        |

`NEXT_PUBLIC_*` values are inlined at build time: redeploy after changing them. The API only
accepts requests from the origins in its `CORS_ORIGINS`, so add the Vercel domain there.

---

## Configuration summary

- **ESLint:** Next.js, TypeScript, Prettier (plugin + config-prettier); `prettier/prettier` as warning.
- **Prettier:** Semicolons, double quotes, 2-space indent, trailing commas (ES5), print width 100, LF line endings.
- **VS Code:** Format on save, default formatter Prettier, ESLint fix on save. Install extensions: ESLint, Prettier.

---

## Quick reference: all npm scripts

| Script                 | Description                                    |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Start dev server (Turbopack) on port 3001      |
| `npm run build`        | Production build                               |
| `npm run start`        | Serve production build on port 3001            |
| `npm run lint`         | Run ESLint                                     |
| `npm run lint:fix`     | Run ESLint with auto-fix                       |
| `npm run typecheck`    | TypeScript check (`tsc --noEmit`)              |
| `npm run format`       | Prettier: format files in `src`                |
| `npm run format:check` | Prettier: check only (CI)                      |
| `npm run test`         | Run tests once                                 |
| `npm run test:watch`   | Run tests in watch mode                        |
| `npm run prepare`      | Install Husky hooks (runs after `npm install`) |
