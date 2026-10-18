import { deleteSource, ingestSource } from '@/core/ingest'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { title, content } = (await request.json()) as { title: string; content: string }
  if (content.trim() === '') {
    return Response.json({ error: 'content is empty' }, { status: 400 })
  }
  try {
    const ingested = await ingestSource(id, title.trim() === '' ? 'untitled source' : title, content)
    return Response.json(ingested)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'ingest failed'
    return Response.json({ error: message }, { status: 400 })
  }
}

export async function DELETE(request: Request) {
  const sourceId = new URL(request.url).searchParams.get('sourceId')
  if (sourceId === null) {
    return Response.json({ error: 'sourceId required' }, { status: 400 })
  }
  await deleteSource(sourceId)
  return Response.json({ ok: true })
}
