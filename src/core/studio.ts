import { generateObject } from 'ai'
import { z } from 'zod'

import { openai } from '@ai-sdk/openai'

import { aiEnv } from './env'

export const ARTIFACTS = {
  summary: 'a one paragraph summary of the grounded sources',
  faq: 'a frequently asked questions list based on the sources only',
  'study-guide': 'a study guide for someone seeking to learn the topics in the sources',
} as const

export type ArtifactKind = keyof typeof ARTIFACTS

const artifactSchema = z.object({
  title: z.string(),
  sections: z.array(z.object({
    heading: z.string(),
    body: z.string(),
  })),
})

export async function generateArtifact(kind: ArtifactKind, context: string) {
  const { object } = await generateObject({
    model: openai(aiEnv().CHAT_MODEL),
    schema: artifactSchema,
    prompt: `Produce ${ARTIFACTS[kind]}.\n\nGrounded sources:\n\n${context}`,
    system: [
      'You build strictly grounded artifacts from provided sources.',
      'Every section body must trace to the source content, no outside facts.',
      'Keep prose plain, no filler.',
    ].join(' '),
  })
  return object
}
