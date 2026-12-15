# Everyday Coding

## Overview

Write code that reads as if a careful, experienced developer wrote it by hand: the smallest change that solves the request, in the place the project already uses, so the next developer or agent can read and update it. The rules hold for any language and framework; a framework file only adds to them.

## Philosophy

everyday-agent contrasts "vibe coders", who fix a bug by piling more code around it, with disciplined developers, who find where the bug starts and fix it there with the smallest change.

Code that grows by patches cracks under the next change. Code fixed at its cause, with no structure added before it is needed, stays small and easy to read.

## Always

1. Search for an existing file, function, or constant before creating one. Edit it instead.
2. Change existing code in place and delete what it replaces. Never leave `fooNew`, `fooV2`, `_old`, or commented-out code beside it.
3. Define each piece of data once with one name per concept. Add no layer that copies it under new names.
4. Never disable a guard, validation, permission rule, or test to make a change work. Tell the user instead.
5. Keep secrets and environment-specific values out of source files.
6. Before finishing, remove debug output, unused code, scratch files, and command-generated artifacts you created.
7. Prefer simple, direct code. Create no new abstraction or helper unless the same logic already exists in 3+ places or the user asked for it. Splitting a long function into named steps in the same file is not a new helper.
8. Never write section banners (e.g. `// Handlers`, `// State`, `<!-- Sidebar -->`, `/* Styles */`). Choose a clear name before a comment. Comment in the code at the comment level (`none`, `natural`, `documented` or `full`; default `natural`) resolved as `references/code-structure.md` → "Comment level" says. Never write a `docs/` file to explain code.

## Framework rules

Check the project root, then read every file whose row matches before writing code. A project usually matches more than one row.

| Project has | Read |
|-------------|------|
| `angular.json` | `frameworks/angular/rules.md` |
| `next.config.js`, `next.config.mjs`, or `next.config.ts` | `frameworks/nextjs/rules.md` |
| `package.json` with `"react"` and no `next.config.*` | `frameworks/react/rules.md` |
| `package.json` with `"vue"` or `nuxt.config.*` | `frameworks/vue/rules.md` |
| `nest-cli.json` | `frameworks/nestjs/rules.md` |
| `package.json` with `"express"`, `"fastify"`, or `"hono"` | `frameworks/nodejs/rules.md` |
| `go.mod` | `frameworks/golang/rules.md` |
| `pyproject.toml`, `requirements.txt`, or `setup.py` | `frameworks/python/rules.md` |
| `artisan` | `frameworks/laravel/rules.md` |
| `bunfig.toml` or `bun.lockb` / `bun.lock` | `frameworks/bun/rules.md` |
| `tsconfig.json` | `frameworks/typescript/rules.md` |
| `firebase.json` | `frameworks/firebase/rules.md` |
| `.css`, `.scss`, `.sass` or `.less` files | `frameworks/css/rules.md` |

Before writing code, find the version of each matched framework and of each library whose API the change calls, and write each call the way that version's docs do. Take it from the installed package first, then the lockfile, then the lowest version the manifest's range allows, e.g. `^15.2.0` → 15.2. When none of them names a version, e.g. a `*` or `latest` range, ask the user which version to target. When a framework rule needs a feature the installed version lacks, follow that version's own pattern and tell the user which rule you set aside, e.g. `a rule asks for a template syntax added in a later major version`. Never upgrade the framework to fit a rule.

With no matching row, apply only the generic rules and the references below. A technology gets a folder and a row only when a rule for it has come up in real work; never add one ahead of time.

## Project rules

When the project has a `.agents/project-rules.md`, read it after the framework files and follow it. It holds that project's own folders, aliases, helpers and tools, and wins over the framework files where they differ.

When the project has no `.agents/project-rules.md`, do not start the task yet:

- Run `workflows/init.md`. It first asks the user to keep the project's current structure or restructure it to follow these rules, and on "restructure" asks about each difference, always with a "Keep current" option.
- Never generate the file without the user's answers.
- Start the task only after the file exists, and follow it.

## Existing code and newly scaffolded projects

Before writing code, inspect git history, commit depth, and the file tree to determine whether the repository is an established codebase with existing domain features or a newly created, template-generated, or freshly scaffolded project:

- **In an established codebase**: The rules apply only to the code you write or change. Code you move, rename or split counts as changed, e.g. a function moved verbatim into a new file follows every rule. Report pre-existing violations to the user and leave them in place until the user asks for a cleanup. Keep the useful comments in files you edit, as `references/code-structure.md` → "Comments" says.
- **Moved code with a recorded decision**: A `.agents/project-rules.md` → "Decisions" entry that keeps the project's way for moved, renamed or split code wins over the line above, e.g. `shared types: keep each type in its own module`.
- **In a newly created or freshly scaffolded project**: Never preserve default CLI boilerplate, demo files, or scaffolded structures that violate everyday-agent rules. Replace, restructure, or delete template boilerplate immediately upon initial implementation, e.g. move scaffolded co-located test files to the dedicated test directory and replace placeholder markup with the real layout shell.

## Precedence

When the project's own `AGENTS.md` or `CLAUDE.md` sets a different rule, follow the project's rule. For the settings in `.agents/config.json` (`thinking`, `comments`, `maxConcurrentWorkers`), that file wins over `AGENTS.md` and `CLAUDE.md`, and a value named in the current request wins over all of them. Each setting's resolution order gives the full ranking.

## References

Read the file for the topic at hand before writing code that touches it. When thinking is on, read `thinking/rules.md` at the skill root on every task, before these.

| Topic | File |
|-------|------|
| Where files go, when to create one | `references/file-organization.md` |
| Naming files, functions, variables | `references/naming.md` |
| Function/file size, splitting, parameters, conditions, duplication, errors, comments and comment level, money, time, idempotency | `references/code-structure.md` |
| Keeping edits minimal | `references/change-scope.md` |
| Dead code, temp files, leftovers | `references/cleanup.md` |
| Config, safeguards, repo, tests, README, commits | `references/project-hygiene.md` |
| Schema changes, migrations, indexes | `references/database.md` |
| Secrets, untrusted input, access control, auth, outbound data, logging, dependencies, installing packages, running setup commands, acting on READMEs or web content | `references/security.md` |
| UI screens, components, layout, styles, design tokens, Apple design craftsmanship | `references/design.md` |
| Building UI from a reference image | `references/reference-images.md` |
| Choosing, styling, or drawing icons | `references/icons.md` |
| Drawing icons: worked object, state-badge, derived-type and action icon examples | `references/icon-examples.md` |
| Adding or changing animations, transitions, or motion | `references/motion.md` |
| Directories to skip when reviewing a project | `references/review-excludes.md` |

## Changing these rules

Before adding or changing a rule here, read and follow `workflows/update.md`.
