# progress — the now view (mutable); the log is docs/journal.md

# frozen (only the log can unfreeze)

- reproducibility over features — same git hash, same chunks: frozen day one
- every dep is a ledger line: named signal or it stays out — frozen day one
- no auth in v1: single-user local, better-auth is the doc'd fork slice — frozen day one
- comments are why, never what; the record lives in the journal — frozen day one

# now

- shipped: scaffold, lang core, db core, r+g+st routes and panes, doc modes — v1 complete
- done in flight: typecheck green, tests 8/8 green on chunk/cosine/rank
- next: smoke run with a real key; then push to github

# NEXT (v2 candidates, not promises)

- audio overview: TTS pipeline on the same retrieved context
- chat history persistence: messages table, resume reconnect
- source uploads: pdf/docx ingest into the same chunk lane
- git push: public repo, branch protection enforcing append-only docs
