# progress — the now view (mutable); the log is docs/journal.md

# frozen (only the log can unfreeze)

- reproducibility over features — same git hash, same chunks: frozen day one
- every dep is a ledger line: named signal or it stays out — frozen day one
- no auth in v1: single-user local, better-auth is the doc'd fork slice — frozen day one
- comments are why, never what; the record lives in the journal — frozen day one

# now

- shipped: scaffold, core, routes and panes, doc modes, demo lane, light/dark tokens + toggle
- done in flight: typecheck green, tests 12/12 green on chunk/cosine/rank/demo-projection
- next: REA product teardown on NotebookLM (browser lane live here); push to github; first run with a real key

# NEXT (v2 candidates, not promises)

- audio overview: TTS pipeline on the same retrieved context
- chat history persistence: messages table, resume reconnect
- source uploads: pdf/docx ingest into the same chunk lane
- git push: public repo, branch protection enforcing append-only docs
