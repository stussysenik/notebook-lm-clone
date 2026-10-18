# journal — the why log (append-only); a changed mind is a new entry, the old stays

## 2026-10-19 — stack: next + react + sqlite lane

Chose Next.js + React + Tailwind over Nuxt and Svelte: hiring signal first, repo second. `ai` v7 + `@ai-sdk/openai` chosen over assistant-ui: assistant-ui is a generator on top of the ai sdk; the repo's thesis is hand-written lines, and inline citations fight its runtime more than they help. TanStack, Zustand, nanoid, pnpm workspaces all rejected — no named signal yet; each has a return-trigger journaled above in progress.

## 2026-10-19 — db: drizzle + turso with the same driver

`@libsql/client` speaks `file:` and remote turso identically; reproducibility keeps dev offline (`file:./data/local.db`), deploy flips one env var. Rejected pgvector: native postgres dep breaks one-command dev. Rejected JS-side embedding JSON blobs in favor of libsql `F32_BLOB(1536)`: typed vector storage, one migration.

## 2026-10-19 — schema freeze: 1536d

`EMBEDDING_DIM = 1536` matches `text-embedding-3-small`. Switching embedding models means a migration, not a silent half-indexed database.

## 2026-10-19 — chunking: sentences whole, no overlap, hard cut

Deterministic sentence-boundary chunking, MAX 1200 chars: same input, same chunks, same tree. No overlap: retrieval cost doubles for marginal recall at notebook scale; single-sentence-oversized inputs are hard-cut. TODO-candidates above; supersede by new entry, never edit.

## 2026-10-19 — vector search in core, cosine hand-rolled

`ai` exports `cosineSimilarity`; we hand-roll anyway — the core stays ai-version independent and the test exists. JS scan over `vector_distance_cos`: notebook scale is thousands of chunks, the scan is portable across file:/Turso and offline-reproducible. Native libsql vec indexing returns when a notebook hits the scan's honest ceiling; that cost signal will name itself.

## 2026-10-19 — citations as data part

The stream writes `{ type: 'data-sources', citations }` before any text: anchors exist before the prose that cites them, the UI never reorders a rendering claim. `[n]` regex split, not a markdown parser: the answer is prose with anchors, nothing else is grammar.

## 2026-10-19 — doc modes: immutable by default

README and progress are the views, journal is the log; undeclared docs default to append-only. Enforced first by convention, later by branch rules.

## 2026-10-19 — chat history and message persistence cut from v1

The messages table, resumed streams, optimistic sync: cut. Chat dies with a refresh in v1. Cost of the cut is low, the slice is clean, the trigger for return is a first complaint about losing context.
