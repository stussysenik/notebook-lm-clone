import { createNotebook } from '@/core/ingest'

export async function POST(request: Request) {
  const { title } = (await request.json()) as { title: string }
  const id = await createNotebook(title.trim() === '' ? 'untitled' : title)
  return Response.json({ id })
}
