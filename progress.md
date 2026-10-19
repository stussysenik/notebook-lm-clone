# progress — the now view (mutable); the log is docs/journal.md

# frozen (only the log can unfreeze)

- reproducibility over features — same git hash, same chunks: frozen day one
- every dep is a ledger line: named signal or it stays out — frozen day one
- no auth in v1: single-user local, better-auth is the doc'd fork slice — frozen day one
- comments are why, never what; the record lives in the journal — frozen day one
- the look runs on six semantic tokens, re-declared under html.dark: frozen with the toggle

# now — prototyping closed 2026-10-19

- shipped: grounded chat with [n] citations, sources, studio (summary/faq/study-guide), demo lane offline end-to-end, light/dark toggle, four-role docs, research view (docs/research/prompt-influence.md)
- gates: pnpm typecheck ✓, pnpm test 12/12 ✓, build hermetic (no key) ✓, no-key smoke ✓
- live: vercel preview below (demo mode; state is ephemeral on serverless — turso env makes it durable)
- live: https://notebook-lm-clone-senik.vercel.app (demo mode; state is ephemeral on serverless — turso env makes it durable)

# next (v2 candidates, not promises — waiting for the next brief)

- audio overview: TTS on the same retrieved context
- uploads: pdf / YouTube / web URLs through the same chunk lane
- chat history persistence: messages table, resume
- citation-faithfulness bench: src/core/ablate.ts (experiment 1, docs/research/prompt-influence.md)
- REA product teardown on the real NotebookLM (browser lane verified in this environment)
- turso env on the preview: durable demo state
- push-key smoke: one real OPENAI_API_KEY pass, live lane verified
