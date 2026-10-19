import { z } from 'zod'

const aiSchema = z.object({
  OPENAI_API_KEY: z.string().min(1).optional(),
  OPENAI_BASE_URL: z.url().optional(),
  CHAT_MODEL: z.string().default('gpt-4o-mini'),
  EMBEDDING_MODEL: z.string().default('text-embedding-3-small'),
})

const dbSchema = z.object({
  TURSO_DATABASE_URL: z.string().optional(),
  TURSO_AUTH_TOKEN: z.string().optional(),
})

let aiParsed: z.infer<typeof aiSchema> | undefined
let dbParsed: z.infer<typeof dbSchema> | undefined

// why two contracts: the db lane serves no key; only AI calls demand one — journal "hermetic build"
// why lazy: next build collects modules without running them; a strict module-level parse would demand keys for a build that serves nothing
export function aiEnv(): z.infer<typeof aiSchema> {
  aiParsed ??= aiSchema.parse(process.env)
  return aiParsed
}

// why the union here: "no key" is a supported mode, not an error — the demo lane runs the full pipeline offline (journal "demo lane")
export function aiMode(): 'live' | 'demo' {
  return aiEnv().OPENAI_API_KEY === undefined ? 'demo' : 'live'
}

export function dbEnv(): z.infer<typeof dbSchema> {
  dbParsed ??= dbSchema.parse(process.env)
  return dbParsed
}
