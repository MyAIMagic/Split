# Split

Split is a small browser app for sharing costs in a **Group**: a trip, a flat,
a dinner. **Members** record each **Expense** as it happens, choose how it is
divided (**Equal**, **Exact** or **Percentage**), and see every **Balance**
and a **Settle-up Plan** that gets everyone back to zero. Every **Amount** is
exact to the paisa, and the Balances of a Group always add up to zero.

It is frontend only: Vite, React and TypeScript, with no server, no database
and no account. Groups are saved in the browser's `localStorage`.

The words above are defined in [GLOSSARY.md](./GLOSSARY.md). Code and UI use
only those words.

## Run it

Needs Node.js 22 or later, and [semgrep](https://semgrep.dev) for the checks.

```bash
npm install            # also installs the pre-commit hook
pipx install semgrep
npm run dev            # open the URL it prints
```

## Check a change

```bash
npm run check          # format, lint, typecheck, module boundaries, semgrep, tests
npm run test:mutation  # mutation testing on the lines your branch changed
```

CI runs `npm run check` on every pull request, and `main` accepts a change
only through a pull request whose checks pass. The pre-commit hook refuses
any file over 5000 tokens.

## How it is built

Split is built by people and coding agents together. The agents follow the
same files a person does:

| File                                                         | What it holds                                        |
| ------------------------------------------------------------ | ---------------------------------------------------- |
| [AGENTS.md](./AGENTS.md)                                     | How to work in this repo: commands, checks, pointers |
| [GLOSSARY.md](./GLOSSARY.md)                                 | The domain words                                     |
| [docs/adr/](./docs/adr/)                                     | Every product and design decision, and why           |
| [CODING_STANDARDS.md](./CODING_STANDARDS.md)                 | The rules the review agent enforces                  |
| [app/modules/README.md](./app/modules/README.md)             | How the deep modules are laid out                    |
| [docs/agents/merge-policy.md](./docs/agents/merge-policy.md) | Which changes need a careful human review            |
| [.agents/skills/](./.agents/skills/)                         | Skills for planning, building and reviewing          |

Work is planned in GitHub Issues: a spec, cut into tickets with blocked-by
links.

## The software factory

GitHub Actions workflows take an issue to a reviewed pull request. An agent
explores new issues, builds a ticket or a whole approved spec, and a separate
agent reviews every pull request before a person merges it, or it merges
itself when the merge policy allows.

[docs/agents/factory.md](./docs/agents/factory.md) explains the labels, the
inbox of work waiting for a person, the secrets the workflows need, and how
to retry, pause or stop it.
