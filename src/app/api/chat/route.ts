import { openai } from '@ai-sdk/openai'
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  validateUIMessages,
} from 'ai'

import { groundedContext, retrieve } from '@/core/chat'
import { demoAnswer } from '@/core/demo'
import { aiEnv, aiMode } from '@/core/env'
import { sourcesData, type AppUIMessage } from '@/lib/ui'

const GROUNDED = [
  'Answer strictly from the numbered context below.',
  'Cite inline as [n] for every claim you take from a context slot.',
  'If the context does not contain the answer, say what is missing instead of inventing.',
].join(' ')

function lastUserText(messages: AppUIMessage[]): string {
  const last = messages.findLast((m) => m.role === 'user')
  if (last === undefined) return ''
  return last.parts.filter((p) => p.type === 'text').map((p) => p.text).join(' ')
}

export async function POST(request: Request) {
  const payload = (await request.json()) as { notebookId: string; messages: unknown }
  const messages = await validateUIMessages<AppUIMessage>({ messages: payload.messages, dataSchemas: { sources: sourcesData } })
  const question = lastUserText(messages)
  const recall = question === '' ? [] : await retrieve(payload.notebookId, question, 4)

  // why the branch lives here: the stream contract is identical both lanes — citations first, then text (journal "demo lane")
  if (aiMode() === 'demo') {
    const stream = createUIMessageStream<AppUIMessage>({
      execute: ({ writer }) => {
        writer.write({ type: 'data-sources', data: { citations: recall.map((r, i) => ({ n: i + 1, title: r.sourceTitle })) } })
        writer.write({ type: 'text-delta', id: 'demo-answer', delta: demoAnswer(question, recall.map((r, i) => ({ n: i + 1, content: r.content, sourceTitle: r.sourceTitle }))) })
      },
    })
    return createUIMessageStreamResponse({ stream })
  }

  const result = streamText({
    model: openai(aiEnv().CHAT_MODEL),
    system: `${GROUNDED}\n\nContext:\n\n${recall.length > 0 ? groundedContext(recall) : '(no sources in this notebook yet)'}`,
    messages: await convertToModelMessages(messages),
  })

  const stream = createUIMessageStream<AppUIMessage>({
    execute: ({ writer }) => {
      // why citations stream first: the anchors exist before the text that cites them — the UI never reorders a rendering claim
      writer.write({ type: 'data-sources', data: { citations: recall.map((r, i) => ({ n: i + 1, title: r.sourceTitle })) } })
      writer.merge(toUIMessageStream({ stream: result.stream }))
    },
  })
  return createUIMessageStreamResponse({ stream })
}
