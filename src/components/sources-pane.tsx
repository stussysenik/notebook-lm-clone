'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export type SourceRow = { id: string; title: string }

export function SourcesPane({ notebookId, sources, className }: { notebookId: string; sources: SourceRow[]; className?: string }) {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function add() {
    setBusy(true)
    setError(null)
    const response = await fetch(`/api/notebooks/${notebookId}/sources`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title, content }),
    })
    setBusy(false)
    if (response.ok) {
      setTitle('')
      setContent('')
      router.refresh()
    } else {
      const body = (await response.json()) as { error: string }
      setError(body.error)
    }
  }

  async function remove(sourceId: string) {
    await fetch(`/api/notebooks/${notebookId}/sources?sourceId=${sourceId}`, { method: 'DELETE' })
    router.refresh()
  }

  return (
    <aside className={className}>
      <form
        className="flex flex-col gap-2 border-b border-line p-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (content.trim() === '' || busy) return
          void add()
        }}
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="source title"
          className="bg-transparent outline-none placeholder:text-chip"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="paste text to ground the notebook…"
          rows={5}
          className="resize-none bg-transparent outline-none placeholder:text-chip"
        />
        <button type="submit" disabled={busy} className="border border-line-strong bg-line-strong px-2 py-1 text-background hover:opacity-80 disabled:opacity-40">
          {busy ? 'ingesting…' : 'add source'}
        </button>
        {error !== null && <p className="text-xs text-red-600">{error}</p>}
      </form>
      <ul className="grow overflow-y-auto p-3">
        {sources.map((s) => (
          <li key={s.id} className="flex items-center justify-between border-b border-line py-1">
            <span className="truncate">{s.title}</span>
            <button onClick={() => void remove(s.id)} className="text-chip hover:text-red-600" aria-label={`delete ${s.title}`}>
              ×
            </button>
          </li>
        ))}
        {sources.length === 0 && <li className="text-chip">no sources yet</li>}
      </ul>
    </aside>
  )
}
