---
name: ts-review
description: Review the current branch's changes in ts_blog_fe against the project's security, convention and clean-code rules in AGENTS.md before a pull request is opened or merged. Use when asked to review a diff, a branch or a PR in this repository.
---

# Review a ts_blog_fe change

Review the change, not the whole codebase. Report problems; do not rewrite the code unless asked.

## 1. Collect the change

```bash
git fetch origin master
git diff --stat origin/master...HEAD
git diff origin/master...HEAD
git log --oneline origin/master..HEAD
```

If a PR number is given, use `gh pr diff <number>` and `gh pr view <number>` instead.
Read every changed file in full where the diff alone does not show enough context, and read
`AGENTS.md` sections 5–8.

## 2. Check, in this order

**Correctness**
- Does the change do what the Jira issue (`TS-<n>` in the branch name) asks, in both mock mode
  and real-API mode? Loading, empty and error states; signed-out users; slow API (cold start);
  pagination end; optimistic updates rolled back on failure.
- Mocks in `src/mocks/` match the API envelopes for every new data call.

**Security** (AGENTS.md §6). Any finding here is blocking.
- No secrets or tokens in code or committed env files; only public values in `NEXT_PUBLIC_*`.
- The bearer token is only read and sent by `src/lib/axios.ts`; never logged, put in a URL or
  sent elsewhere.
- No `dangerouslySetInnerHTML` with user content; redirect targets are same-site paths
  (`lib/paths.ts`); external links use `rel="noopener noreferrer"`.
- Actions are offered only to users allowed to take them; 401/403/404 handled.
- New dependencies are needed, maintained, and the lockfile is committed.

**Conventions** (AGENTS.md §5)
- Data access goes through `src/lib/<resource>.ts` and the generated client, never axios in
  components; API types are mapped to app types.
- `"use client"` only where needed; named arrow components with `<Name>Props`; import groups
  with comment headers; `@/` alias; `import type` for types.
- Every user-facing string in `src/i18n/messages/vi.json` and `en.json`.
- Tailwind and design tokens only, `cn()` for class merging, `src/components/ui` reused.
- Accessibility: roles, labels, focus, touch target size, `alt` text.
- Branch `ts-<n>-<slug>`, commit subjects and PR title start with `TS-<n>`.

**Clean code** (AGENTS.md §7)
- Names, component and function size, duplication with existing helpers, `any`, dead or
  commented-out code, `console.log`, TODOs without a Jira key, magic values.

**Tests**
- New behaviour is tested with React Testing Library by role/label, including error and empty
  states; mocks at the `src/lib` boundary.

## 3. Run the checks

```bash
npm run lint -- --max-warnings=0 && npm run format:check && npm run typecheck && npm test && npm run build
```

If a check cannot run (for example Node is broken on the machine), say which ones you could
not run instead of claiming they pass.

## 4. Report

Write the report in the user's language (Vietnamese for the owner), with code identifiers as is:

1. **Verdict**: ready to merge / needs changes / blocked.
2. **Blocking**: security problems, bugs, failing checks. Each with `file:line`, what is wrong,
   a concrete failure scenario and the fix.
3. **Should fix**: convention and clean-code problems, missing tests, missing translations.
4. **Nits**: optional polish, kept short.
5. **Checks run**: each command and its result.

Do not report formatting issues Prettier already enforces unless lint is failing. If nothing is
wrong in a section, say so in one line.
