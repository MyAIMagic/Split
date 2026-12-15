Split is a group-expense splitter: Vite + React + TypeScript, frontend only.
No server, no database.

## Commands

| Task       | Command                                                                   |
| ---------- | ------------------------------------------------------------------------- |
| Install    | `npm install` (also installs the pre-commit hook), `pipx install semgrep` |
| Dev server | `npm run dev`                                                             |
| Check all  | `npm run check`                                                           |
| Tests      | `npm run test` (`npm run test:watch` while you work)                      |
| Mutation   | `npm run test:mutation` (grades the lines you changed)                    |
| Format     | `npm run format`                                                          |

## Verification checks

Do these checks in this order before you report a change to `app/` as complete:

1. `npm run typecheck`
2. `npm run lint:boundaries`
3. `npm run test`
4. `npm run test:mutation`

Or run the first three, plus formatting and lint, with `npm run check`. CI
runs the same command on every pull request.

`npm run lint:oxlint` lints the whole repository with oxlint (`.oxlintrc.json`).

The pre-commit hook refuses any file over 5000 tokens, including one you only touched, so editing a large file means splitting it in the same change.

## Conventions

- Use only the words in [GLOSSARY.md](./GLOSSARY.md), in code and in the UI.
- Decisions live in an ADR in `docs/adr/`, not in a comment.
- Import a module only through `app/modules/<module>/index.ts`. Modules are
  deep modules: see [app/modules/README.md](./app/modules/README.md) before
  adding or importing one.
- The review agent enforces [CODING_STANDARDS.md](./CODING_STANDARDS.md).

## Agent docs

- `docs/agents/merge-policy.md`: which changes need a careful human review,
  and when auto-merge is allowed.

### About agent-browser

agent-browser lets you drive a real browser through the app from the
terminal: open a page, click, and read the DOM back. Use it to check a change
that `typecheck` and `test` cannot see, and to answer a question about the
page yourself rather than asking the person you are working for. See
`docs/agents/agent-browser.md`.

## Agent skills

### Issue tracker

Issues and specs live in this repo's GitHub Issues (gh CLI). See `docs/agents/issue-tracker.md`.
