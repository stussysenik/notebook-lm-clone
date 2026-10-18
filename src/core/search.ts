import { cosine } from './cosine'

export type Retrieved = { content: string; sourceTitle: string; similarity: number }

export function rank(query: number[], rows: { embedding: number[]; content: string; sourceTitle: string }[]): Retrieved[] {
  return rows
    .map((r) => ({ content: r.content, sourceTitle: r.sourceTitle, similarity: cosine(query, r.embedding) }))
    .sort((a, b) => b.similarity - a.similarity)
}
