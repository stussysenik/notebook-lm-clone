import { notFound } from 'next/navigation'
import Link from 'next/link'
import { connection } from 'next/server'

import { listSources, notebookExists } from '@/core/ingest'
import { ChatPane } from '@/components/chat-pane'
import { SourcesPane } from '@/components/sources-pane'
import { StudioPane } from '@/components/studio-pane'

export default async function Workspace({ params }: { params: Promise<{ id: string }> }) {
  await connection()
  const { id } = await params
  if ((await notebookExists(id)) === false) notFound()
  const books = await listSources(id)

  return (
    <div className="flex h-dvh flex-col font-mono text-sm text-zinc-800">
      <header className="flex items-center gap-3 border-b border-zinc-200 px-4 py-2">
        <Link href="/" className="text-zinc-400 hover:text-zinc-900">
          ←
        </Link>
        <span className="truncate">sources | chat | studio</span>
      </header>
      <main className="flex min-h-0 grow">
        <SourcesPane notebookId={id} sources={books} className="hidden w-64 shrink-0 border-r border-zinc-200 md:flex md:flex-col" />
        <ChatPane notebookId={id} className="flex min-w-0 grow flex-col" />
        <StudioPane notebookId={id} className="hidden w-72 shrink-0 border-l border-zinc-200 lg:flex lg:flex-col" />
      </main>
    </div>
  )
}
