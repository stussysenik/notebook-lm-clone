<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## doctrine — do not touch without a yes

- the four roles: README answers what, progress answers where, docs/journal.md answers why, this file answers by what rules — roles are named in each file's title line
- modes: README and progress are mutable views (mutable, freely rewritable); journal and this file are append-only — a changed mind is a new entry that marks the old one superseded; undeclared docs default to append-only
- comments are why, never what; the full record lives in docs/journal.md, cited by name; a stale comment is a bug
- the dep ledger lives in README; add a dep only with a named signal in the journal — no hidden dependencies
- the gate before a commit: pnpm typecheck and pnpm test, both green; src/core stays react/next-free
- commits: one concept a commit, imperative one-liners; main only, one branch per year

