import { retrieve, groundedContext } from '@/core/chat'
import { generateArtifact, ARTIFACTS, type ArtifactKind } from '@/core/studio'

export async function POST(request: Request) {
  const { notebookId, kind } = (await request.json()) as { notebookId: string; kind: ArtifactKind }
  if (kind in ARTIFACTS === false) {
    return Response.json({ error: 'unknown artifact kind' }, { status: 400 })
  }
  const recall = await retrieve(notebookId, ARTIFACTS[kind], 12)
  if (recall.length === 0) {
    return Response.json({ error: 'add sources first' }, { status: 400 })
  }
  const artifact = await generateArtifact(kind, groundedContext(recall))
  return Response.json(artifact)
}
