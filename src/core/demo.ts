// demo seed: three sources a stranger can read in two minutes; the same chunk/embed/store pipeline as any source (journal "demo lane")
import type { ArtifactKind } from './studio'

export const DEMO_NOTEBOOK_TITLE = 'demo notebook'

const DIM = 1536

// why bag-of-words hash: a deterministic projection of tokens into a fixed vector — no network, no weights, no randomness; cosine keeps meaning because shared vocabulary lands in shared buckets (journal "demo lane")
export function hashEmbed(text: string): number[] {
  const v = new Array<number>(DIM).fill(0)
  const tokens = text.toLowerCase().match(/[a-z0-9]+/g) ?? []
  for (const token of tokens) {
    v[bucket(token) % DIM] += 1
  }
  const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1
  return v.map((x) => x / norm)
}

function bucket(token: string): number {
  let h = 2166136261
  for (let i = 0; i < token.length; i++) {
    h ^= token.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 1
}

const RETRIEVAL = `How retrieval works here. Your sources are split into sentence-boundary chunks of at most 1200 characters. Each chunk is embedded into a 1536-dimension vector and stored in a libsql table as an F32_BLOB. When you ask a question, the question is embedded with the same model, compared to every chunk by cosine similarity, and the top matches join the prompt as numbered slots. The model answers strictly from those slots and cites them inline as [1], [2]. This whole loop runs identically in demo mode; only the embedding function differs.`

const DEMO_LANE = `This notebook was built without an API key. The demo lane replaces the remote embedding call with a deterministic hash projection: every token is hashed into one of 1536 buckets and the vector is normalized. Retrieval still ranks by cosine similarity, so keyword-heavy chunks still win, and citations still trace to real chunks. Nothing is faked: the chunks you see cited exist in the database. Add an API key and the same lane flips to real embeddings without touching storage.`

const REPRODUCIBILITY = `The reproducibility contract. Identical input must produce identical chunks: chunking is a pure function of text, with no randomness and no hidden clocks. Migrations are committed SQL files, so the same checkout builds the same tables. Every commit is green on typecheck and tests, which means any person can check out any commit and run it. Dependencies earn their place by a named line in the ledger; one dep added is one journal entry, or no commit lands. The repository is designed to be forked line by line.`

export const demoSeedSources = [
  { title: 'how retrieval works', content: RETRIEVAL },
  { content: DEMO_LANE, title: 'the demo lane' },
  { content: REPRODUCIBILITY, title: 'on reproducibility' },
]

// why extractors, not a canned answer: the text is assembled from the exact chunks live mode would retrieve — reranking the same truth, offline (journal "demo answer = extraction from recall")
export function demoAnswer(question: string, recall: { n: number; content: string; sourceTitle: string }[]): string {
  if (recall.length === 0) {
    return 'No sources to answer from yet. Add a source or click seed demo notebook.'
  }
  for (const r of recall) {
    if (about(question, r.content)) {
      return `${extractPrefix(r.content)} [${r.n}] (from ${r.sourceTitle})\n\n${r.content}`
    }
  }
  return `Nothing in the sources matches "${question}". The closest retrieved context:\n\n${recall[0]!.content} [${recall[0]!.n}]`
}

function about(question: string, content: string): boolean {
  const q = question.toLowerCase().match(/[a-z0-9]+/g) ?? []
  const c = content.toLowerCase().match(/[a-z0-9]+/g) ?? new Set()
  const set = new Set(c)
  return q.some((token) => token.length > 3 && set.has(token))
}

function extractPrefix(content: string): string {
  return content.split('.')[0]! + '.'
}

// studio demo lane: sections cut from the retrieved context itself — numbered headings keep trace to slots visible in chat
export function extractArtifact(kind: ArtifactKind, context: string): { title: string; sections: { heading: string; body: string }[] } {
  const slots = context.split(/\n\n(?=\[\d+\] )/)
  if (kind === 'faq') {
    return {
      title: 'faq (extracted, demo mode)',
      sections: slots.slice(0, 5).map((slot, i) => ({
        heading: `Q${i + 1}: ${slot.replace(/^\[\d+\] /, '').split(' — ')[0]!.slice(0, 60)}`,
        body: slot.replace(/^\[\d+\] /, ''),
      })),
    }
  }
  return {
    title: kind === 'summary' ? 'summary (extracted, demo mode)' : 'study guide (extracted, demo mode)',
    sections: slots.map((slot, i) => ({
      heading: `${i + 1}. ${slot.replace(/^\[\d+\] /, '').split(' — ')[0]!.slice(0, 60)}`,
      body: slot.replace(/^\[\d+\] /, ''),
    })),
  }
}
