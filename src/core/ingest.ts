import { eq } from 'drizzle-orm'

import { chunkText } from './chunk'
import { db } from './db'
import { embedValues } from './embed'
import { notebooks, sources } from './schema'

export async function createNotebook(title: string): Promise<string> {
  const id = crypto.randomUUID()
  await (await db()).insert(notebooks).values({ id, title })
  return id
}

// why one embedMany per source: single network round, single cost line — journal "ingest: batch per source"
// why batch(): source + chunk rows are one atomic unit; half-written sources are a lie to readers
export async function ingestSource(notebookId: string, title: string, content: string): Promise<{ sourceId: string; chunkCount: number }> {
  const parts = chunkText(content)
  if (parts.length === 0) {
    throw new Error('source has no content to chunk')
  }
  const vectors = await embedValues(parts)
  const sourceId = crypto.randomUUID()
  const store = await db()
  await store.$client.batch([
    {
      sql: 'insert into sources (id, notebook_id, title, content) values (?, ?, ?, ?)',
      args: [sourceId, notebookId, title, content],
    },
    // why JSON.stringify into vector32(): json text casts to f32 in one write path, both lanes share it — journal "demo lane"
    ...parts.map((part, i) => ({
      sql: 'insert into chunks (id, notebook_id, source_id, ord, content, embedding) values (?, ?, ?, ?, ?, vector32(?))',
      args: [crypto.randomUUID(), notebookId, sourceId, i, part, JSON.stringify(vectors[i])],
    })),
  ])
  return { sourceId, chunkCount: parts.length }
}

export async function deleteSource(sourceId: string): Promise<void> {
  await (await db()).delete(sources).where(eq(sources.id, sourceId))
}

export async function listNotebooks() {
  return (await db()).select({ id: notebooks.id, title: notebooks.title }).from(notebooks)
}

export async function notebookExists(notebookId: string): Promise<boolean> {
  const rows = await (await db()).select({ id: notebooks.id }).from(notebooks).where(eq(notebooks.id, notebookId)).limit(1)
  return rows.length > 0
}

export async function listSources(notebookId: string) {
  return (await db())
    .select({ id: sources.id, title: sources.title, createdAt: sources.createdAt })
    .from(sources)
    .where(eq(sources.notebookId, notebookId))
}
