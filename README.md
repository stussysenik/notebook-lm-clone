# README — the what view (mutable); current state lives in progress.md, decisions in docs/journal.md

notebook — a NotebookLM clone, hand-written. Sources go in; every chunk is embedded and stored; chat answers strictly from the sources with inline `[n]` anchors; the studio builds summary, faq and study-guide artifacts from the same context. MIT — built to be forked, line by line.

- live: <https://notebook-lm-clone-senik.vercel.app> — demo mode, fresh state per cold boot
- repo: <https://github.com/stussysenik/notebook-lm-clone>

```
cp .env.example .env.local   # fill OPENAI_API_KEY; leave TURSO_* empty for offline file: db
pnpm install
pnpm dev                     # http://localhost:3000 — no key? click "seed demo": the whole loop runs offline
pnpm test && pnpm typecheck  # the gate: both green before a commit lands
pnpm db:generate             # after you edit src/core/schema.ts (migration SQL is committed)
```

## demo lane — the whole product, zero keys

No key in `.env.local`? The app runs anyway: embeddings become a deterministic hash projection, streamed answers and studio artifacts become extracts of the actually-retrieved chunks — nothing faked, citations still trace to real stored chunks. The lane exists to keep the repo provable offline: seed the demo notebook ("seed demo" button on the shelf), chat, build artifacts, all without an account. Live and demo share one storage contract; vector spaces do not mix, so re-ingest after adding a key (journal: "demo lane").

## the dep ledger — each line earns its place, or it goes

next 16 · app router, one framework for routes server actions and streaming
react 19 · the UI grammar hrm looks for
tailwind 4 · utility classes, no UI kit: the styling is hand-minimal on purpose
ai (v7) · streamText, generateObject, embedMany, UIMessage stream protocol — the plumbing a chat product runs on
@ai-sdk/react · useChat: owned conversational state
@ai-sdk/openai · one provider adapter, any OpenAI-compatible endpoint via OPENAI_BASE_URL
drizzle-orm + @libsql/client · one driver for `file:` and Turso; typed sqlite without a wrapper language
zod · one env contract; empties fail at boot not at first chat
vitest · the tests the core needs, none it doesn't
drizzle-kit · migration SQL as committed artifacts

rejected for now (return triggers in progress.md): tanstack, zustand, assistant-ui, nanoid, workspaces

## structure — one line per file

src/core · pure TypeScript, zero react/next imports; the reproducible unit tests point here
  chunk.ts · sentence-boundary chunker, MAX 1200, no overlap, deterministic
  cosine.ts · hand-rolled; identical to ai's but version-independent
  search.ts · rank: nearest-first similarity sort
  embed.ts · float32 pack/unpack + the one live/demo embedding branch
  demo.ts · hash projector, seed texts, extractive answer/artifact builders
  schema.ts · notebooks, sources, chunks (F32_BLOB(1536))
  db.ts · libsql client + drizzle + migrate-on-boot
  ingest.ts · notebook/source storage, one atomic batch per source
  chat.ts · retrieve + groundedContext (numbered slots)
  studio.ts · artifact kinds + generateObject contract
src/app · pages and routes; `dynamic = 'force-dynamic'` keeps builds hermetic
  page.tsx · shelf: create and open notebooks
  api/chat/route.ts · grounded stream: citations first, text second
  api/studio/route.ts · artifacts from the same retrieve lane
src/components/sources-pane chat-pane studio-pane theme-toggle · the three panes + the theme toggle (6 semantic tokens, re-declared under html.dark)
docs/journal.md · every decision, date, rejected path — append-only
docs/research/prompt-influence.md · the research view: behavioral attribution + prompt shaping, our slot bench
progress.md · where we are, frozen philosophies, next steps

## the trait: reproducibility

- identical input, identical chunks — same commit, same embeddings
- migrations are zit-stamped SQL files, never random state
- every commit is green: typecheck + tests pass; a person can `git checkout <any>` and it runs
- one dep added is one ledger line + one journal entry, or no commit
