# Modules

Each folder in `app/modules/` is a **deep module**: a lot of behaviour behind a small interface.

```
app/modules/
  <name>/
    index.ts          ← the entry point (public). Import this from outside.
    lib/              ← implementation: private, free to import each other.
    tests/            ← tests + fixtures: private, test through the entry point.
```

**Import only through a module's entry point, `index.ts`.** Every other file in the module is private.

**Don't write barrel files.** Keep `index.ts` small: export what callers need, not a whole subtree.

## The rules

Enforced by dependency-cruiser (`.dependency-cruiser.cjs`). Run `npm run lint:boundaries`, or `npm run check` for every check.

1. **Entry-point boundary.** Code outside a module (`app/`, other modules) imports only that module's `index.ts`, never any other file in it.
2. **Intra-module freedom.** A module's own files import each other freely.
3. **Tests through the entry point.** Files in `<module>/tests/` import any module's `index.ts` and their own `tests/` fixtures, never any module's internals, not even their own. Nothing outside `tests/` may import from it.

Modules are flat: one level of folders under `app/modules/`. A module may not contain another module.

Every module has a `tests/` folder with at least one test: `npm run lint:modules` checks this.
