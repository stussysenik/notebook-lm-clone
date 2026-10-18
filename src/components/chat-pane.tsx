'use client'

import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useMemo, useState } from 'react'

import { sourcesData, type AppUIMessage } from '@/lib/ui'

type Citation = { n: number; title: string }

// why findLast data part: citations stream first, so the newest part is always the one backing the on-screen answer
export function ChatPane({ notebookId, className }: { notebookId: string; className?: string }) {
  const [input, setInput] = useState('')
  const transport = useMemo(
    () => new DefaultChatTransport<AppUIMessage>({ api: '/api/chat', body: { notebookId } }),
    [notebookId],
  )
  const chat = useChat<AppUIMessage>({ transport, dataPartSchemas: { sources: sourcesData } })

  let citations: Citation[] = []
  for (const message of chat.messages) {
    for (const part of message.parts) {
      if (part.type === 'data-sources') citations = part.data.citations
    }
  }

  const busy = chat.status === 'submitted' || chat.status === 'streaming'

  return (
    <section className={className}>
      <div className="grow overflow-y-auto px-4 py-4 leading-relaxed">
        {chat.messages.map((m) => (
          <article key={m.id} className={m.role === 'user' ? 'mb-4 text-zinc-500' : 'mb-4'}>
            {m.parts
              .filter((p) => p.type === 'text')
              .map((p, i) => (
                <p key={i} className="whitespace-pre-wrap">{cite(p.text, citations)}</p>
              ))}
          </article>
        ))}
        {busy && <p className="animate-pulse text-zinc-400">…</p>}
        {chat.error !== undefined && (
          <p className="text-xs text-red-600">{chat.error.message} <button onClick={() => chat.clearError()} className="underline">retry</button></p>
        )}
      </div>
      <form
        className="flex gap-2 border-t border-zinc-200 p-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (input.trim() === '' || busy) return
          chat.sendMessage({ text: input })
          setInput('')
        }}
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              e.currentTarget.form?.requestSubmit()
            }
          }}
          rows={2}
          placeholder="ask the sources…"
          className="grow resize-none bg-transparent outline-none placeholder:text-zinc-400"
        />
        {busy ? (
          <button type="button" onClick={() => chat.stop()} className="border border-zinc-300 px-3 hover:border-zinc-900">
            stop
          </button>
        ) : (
          <button type="submit" className="border border-zinc-900 bg-zinc-900 px-3 text-zinc-50 hover:bg-zinc-700">
            send
          </button>
        )}
      </form>
    </section>
  )
}

// why regex split, not markdown render: the answer is prose with [n] anchors, nothing else is grammar — journal "citations are the whole renderer"
function cite(text: string, citations: Citation[]): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  const re = /\[(\d+)\]/g
  let from = 0
  let at: RegExpExecArray | null
  while ((at = re.exec(text)) !== null) {
    const cite = citations.find((c) => c.n === Number(at![1]))
    nodes.push(text.slice(from, at.index))
    nodes.push(
      <sup key={at.index} title={cite?.title ?? ''} className="mx-0.5 cursor-default text-zinc-400">
        {at[0]}
      </sup>,
    )
    from = at.index + at[0].length
  }
  nodes.push(text.slice(from))
  return nodes
}
