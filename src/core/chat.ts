import { eq } from 'drizzle-orm'

import { db } from './db'
import { embedText, unpackEmbedding } from './embed'
import { chunks, sources } from './schema'
import { rank } from './search'

export type Retrieved = { content: string; sourceTitle: string; similarity: number }

// why JS scan over native F32 search: notebook scale is thousands of rows, a scan is portable across file:/Turso and the core stays offline-reproducible — journal "vector search in core"
export async function retrieve(notebookId: string, query: string, topK: number): Promise<Retrieved[]> {
  // one branch point: embed.ts decides live vs demo projection — retrieve never learns the lane
  const vector = await embedText(query)
  const rows = await (await db())
    .select({ embedding: chunks.embedding, content: chunks.content, sourceTitle: sources.title })
    .from(chunks)
    .innerJoin(sources, eq(chunks.sourceId, sources.id))
    .where(eq(chunks.notebookId, notebookId))
  return rank(vector, rows.map((r) => ({ embedding: unpackEmbedding(r.embedding), content: r.content, sourceTitle: r.sourceTitle })))
    .slice(0, topK)
}

// why numbered blocks: the prompt hands the model [n] storage slots and asks for [n] inline — the client renders anchors without parsing prose
export function groundedContext(recall: Retrieved[]): string {
  return recall.map((r, i) => `[${i + 1}] ${r.sourceTitle} — ${r.content}`).join('\n\n')
}
