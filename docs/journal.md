# journal — the why log (append-only); a changed mind is a new entry, the old stays

## 2026-10-19 — ship: vercel preview, three deployment lessons

repo public at github.com/stussysenik/notebook-lm-clone. The cloud loop verified end to end on the live url (create → ingest → chat stream with [n]. three lessons, return triggers for every future deploy:
1. deployment protection: hobby projects wall apps behind a vercel sso redirect by default — patched off via REST (PATCH /v9/projects, ssoProtection: null); return trigger: any new project's links return "Redirecting..." on the first curl.
2. libsql demands the file: scheme: TURSO_DATABASE_URL='/tmp/local.db' failed with URL_INVALID — the value must be file:/tmp/local.db. return trigger: URL_INVALID in the function logs.
3. the drizzle migrations folder is invisible to next's file tracer: migrate() reads ./drizzle as a runtime string, function bundles shipped without it ("Can't find meta/_journal.json") — fixed with outputFileTracingIncludes keyed per route. return trigger: meta/_journal.json missing on any deploy.
state trade stands from the earlier entry: demo state is /tmp-ephemeral, a turso env makes it durable when needed.

## 2026-10-19 — ship: github + vercel preview, the stateless preview trade

Prototyping closed; repo goes public. The vercel preview runs the demo lane with a deliberate trade: serverless filesystem is read-only outside /tmp, so the file lane points at /tmp/local.db via TURSO_DATABASE_URL — schema migrates per cold boot, seeded demo state dies with the instance (a couple of clicks to reseed). Durable preview state = a real turso env, deferred until the user wants it. Research views and mock shots stay in-tree so the repo explains itself.

## 2026-10-19 — research wedge: prompt-influence opened

docs/research/prompt-influence.md declared as the research view. the classification called: behavioral interpretability (input attribution via black-box counterfactuals) + prompt controllability — NOT mechanistic (weights-side, closed models bar it; the ollama lane is the fork). the wedge: grounded chat's numbered slots make slot-ablation a one-function harness (src/core/ablate.ts, next slice on a yes); the headline experiment is citation faithfulness — the model's self-cited [n] vs the causally-measured [n]. demo lane first: deterministic, free.

## 2026-10-19 — theme: tokens not variants

Light/dark is six semantic tokens declared once (`:root`) and re-declared under `html.dark`; components consume `bg-background/text-muted/border-line` class names and never branch on theme. Rejected `dark:` per-element variants (a variant at every call site forever) and prefers-only (unreadable in daytime, the user asked for a toggle). Toggle = one client button flipping the class on `<html>`, localStorage persisted, system preference default; tint script runs pre-paint in layout (no flash), `?theme=light|dark` links a pinned mode (also the only way headless chrome shoots light — its default preference is dark here, journal "theme: tokens not variants"). Screened: docs/mock/theme-toggle.html mock + real-app shelf shots; pixel-verified (255,255,255) vs (10,10,10).

## 2026-10-19 — demo lane: no key, extraction, not fakes

No OPENAI_API_KEY is a supported mode, not an error: `aiMode()` returns live|demo; `embed.ts` is the one branch point for embeddings (deterministic 1536-bag-of-words hash projection), the chat route for generation, `generateArtifact` for the studio. The demo answer/artifact is an EXTRACT of the exact chunks live mode retrieves — nothing is faked; the full chunk→embed→store→retrieve→cite pipeline runs offline and lands in tests. Rejected canned fake-LLM strings (fakes the model, proves nothing) and DEMO=1 flag (implicit states beat no states only when terse; presence-of-key is already the truth). Known boundary: sources ingested in demo hold demo vectors; adding a key later means re-ingesting that notebook — vector spaces do not mix.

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

## 2026-10-19 — build hermeticity: lazy two-contract env

`next build` collects modules without running them; a module-level zod parse demanded keys for a build that serves nothing. Env splits into `dbEnv()` (keyless — the shelf and d may serve without an account) and `aiEnv()` (keys at first AI call). cacheComponents off: no use-cache consumers yet, and its shell prerender executes page bodies at build time demanding db/key — return trigger: first caching need. Request-time pages use `await connection()`, the Next-16 idiom, instead of the removed `dynamic` segment config.

## 2026-10-19 — migrate gate + local db lane

libsql opens a missing directory as SQLITE_CANTOPEN; db.ts mkdirs the file: dir itself (the repo ships no data/). `migrate()` returns a promise and a fire-and-forget call raced the first query with "no such table"; db() became an awaited one-shot gate.

## 2026-10-19 — chat history and message persistence cut from v1

The messages table, resumed streams, optimistic sync: cut. Chat dies with a refresh in v1. Cost of the cut is low, the slice is clean, the trigger for return is a first complaint about losing context.
