import { redirect } from 'next/navigation'
import Link from 'next/link'
import { connection } from 'next/server'

import { DEMO_NOTEBOOK_TITLE, demoSeedSources } from '@/core/demo'
import { createNotebook, ingestSource, listNotebooks } from '@/core/ingest'
import { aiMode } from '@/core/env'

// one server action, no api hop for a form-only create: the Next-native lane — journal "create via action"
async function create(formData: FormData) {
  'use server'
  const title = String(formData.get('title') ?? '')
  const id = await createNotebook(title.trim() === '' ? 'untitled' : title)
  redirect(`/n/${id}`)
}

// why a seed action: the demo lane proves itself with one click, no key, no fixture files (journal "demo lane")
async function seed() {
  'use server'
  const id = await createNotebook(DEMO_NOTEBOOK_TITLE)
  for (const source of demoSeedSources) {
    await ingestSource(id, source.title, source.content)
  }
  redirect(`/n/${id}`)
}

export default async function NotebookShelf() {
  await connection()
  const books = await listNotebooks()
  const demo = aiMode() === 'demo'
  return (
    <main className="mx-auto min-h-dvh max-w-xl px-6 py-16 font-mono text-sm text-zinc-800">
      <h1 className="mb-1 text-lg">notebook</h1>
      <p className="mb-8 text-zinc-500">a grounded notes clone, line by line</p>
      {demo && (
        <p className="mb-8 border border-dashed border-zinc-400 px-3 py-2 text-zinc-500">
          demo mode — no OPENAI_API_KEY; answers are extracts from your sources, embeddings are a deterministic hash
        </p>
      )}
      <form action={create} className="mb-10 flex gap-2">
        <input
          name="title"
          placeholder="new notebook title"
          className="w-full border border-zinc-300 bg-transparent px-3 py-2 font-mono outline-none focus:border-zinc-900"
        />
        <button type="submit" className="border border-zinc-900 bg-zinc-900 px-4 py-2 font-mono text-zinc-50 hover:bg-zinc-700">
          create
        </button>
        {demo && (
          <button type="submit" formAction={seed} className="border border-zinc-400 px-4 py-2 font-mono text-zinc-600 hover:border-zinc-900">
            seed demo
          </button>
        )}
      </form>
      <ul className="space-y-1">
        {books.map((b) => (
          <li key={b.id}>
            <Link href={`/n/${b.id}`} className="block border-l-2 border-transparent px-2 py-1 hover:border-zinc-900 hover:bg-zinc-100">
              {b.title}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
