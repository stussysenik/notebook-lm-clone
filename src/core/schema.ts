import { sql } from 'drizzle-orm'
import { customType, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

// why F32_BLOB: libsql stores embeddings as typed vectors, native vector_distance_cos beats any JS scan at 100k+; dim is frozen per journal entry "schema freeze: 1536d"
export const EMBEDDING_DIM = 1536

const f32vector = customType<{ data: Uint8Array; driverData: Uint8Array }>({
  dataType() {
    return `F32_BLOB(${EMBEDDING_DIM})`
  },
})

export const notebooks = sqliteTable('notebooks', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
})

export const sources = sqliteTable('sources', {
  id: text('id').primaryKey(),
  notebookId: text('notebook_id').notNull().references(() => notebooks.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  content: text('content').notNull(),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
})

export const chunks = sqliteTable('chunks', {
  id: text('id').primaryKey(),
  notebookId: text('notebook_id').notNull(),
  sourceId: text('source_id').notNull().references(() => sources.id, { onDelete: 'cascade' }),
  ord: integer('ord').notNull(),
  content: text('content').notNull(),
  embedding: f32vector('embedding').notNull(),
}, (t) => [index('chunks_notebook_idx').on(t.notebookId)])
