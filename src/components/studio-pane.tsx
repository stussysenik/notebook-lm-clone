'use client'

import { useState } from 'react'

type Section = { heading: string; body: string }
type Artifact = { title: string; sections: Section[] }

const KINDS = ['summary', 'faq', 'study-guide'] as const

export function StudioPane({ notebookId, className }: { notebookId: string; className?: string }) {
  const [artifact, setArtifact] = useState<Artifact | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function build(kind: (typeof KINDS)[number]) {
    setBusy(kind)
    setError(null)
    const response = await fetch('/api/studio', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ notebookId, kind }),
    })
    setBusy(null)
    if (response.ok) {
      setArtifact((await response.json()) as Artifact)
    } else {
      const body = (await response.json()) as { error: string }
      setError(body.error)
    }
  }

  return (
    <aside className={className}>
      <div className="flex gap-1 border-b border-zinc-200 p-3">
        {KINDS.map((kind) => (
          <button
            key={kind}
            onClick={() => void build(kind)}
            disabled={busy !== null}
            className="border border-zinc-300 px-2 py-1 hover:border-zinc-900 disabled:opacity-40"
          >
            {busy === kind ? 'building…' : kind}
          </button>
        ))}
      </div>
      <div className="grow overflow-y-auto p-3 leading-relaxed">
        {error !== null && <p className="text-xs text-red-600">{error}</p>}
        {artifact !== null && (
          <div>
            <h2 className="mb-2">{artifact.title}</h2>
            {artifact.sections.map((s, i) => (
              <section key={i} className="mb-3">
                <h3 className="mb-1 text-zinc-500">{s.heading}</h3>
                <p className="whitespace-pre-wrap">{s.body}</p>
              </section>
            ))}
          </div>
        )}
        {artifact === null && error === null && <p className="text-zinc-400">artifacts build from the sources</p>}
      </div>
    </aside>
  )
}
