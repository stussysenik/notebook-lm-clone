import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

import { createClient, type Client } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'

import { dbEnv } from './env'
import * as schema from './schema'

let client: Client | undefined
let ready: ReturnType<typeof drizzle<typeof schema>> | undefined

// why async: migrate() returns a promise; a fire-and-forget call races the first query ("no such table") — journal "migrate gate"
export async function db(): Promise<ReturnType<typeof drizzle<typeof schema>>> {
  if (!client) {
    const e = dbEnv()
    const url = e.TURSO_DATABASE_URL ?? 'file:./data/local.db'
    if (url.startsWith('file:')) {
      // why mkdir: libsql opens a missing directory as SQLITE_CANTOPEN; the repo ships no data/ on purpose — journal "local db lane"
      mkdirSync(dirname(resolve(url.slice('file:'.length))), { recursive: true })
    }
    // file: keeps dev reproducible offline; TURSO_* swaps the origin, same driver
    client = createClient({ url, authToken: e.TURSO_AUTH_TOKEN })
  }
  if (!ready) {
    const d = drizzle(client)
    await migrate(d, { migrationsFolder: './drizzle' })
    ready = drizzle(client, { schema })
  }
  return ready
}
