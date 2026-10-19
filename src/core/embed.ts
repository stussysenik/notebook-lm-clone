import { openai } from '@ai-sdk/openai'
import { embed, embedMany } from 'ai'

import { hashEmbed } from './demo'
import { aiEnv, aiMode } from './env'

export function embeddingModel() {
  return openai.textEmbeddingModel(aiEnv().EMBEDDING_MODEL)
}

// why float32 pack instead of JSON blob: native distance needs libsql F32_BLOB layout, 4 bytes per value, no schema change per model until dim does — schema freeze holds
export function packEmbedding(v: number[]): Uint8Array {
  const buf = new ArrayBuffer(v.length * 4)
  new Float32Array(buf).set(v)
  return new Uint8Array(buf)
}

export function unpackEmbedding(b: Uint8Array): number[] {
  return Array.from(new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4))
}

export async function embedValues(values: string[]): Promise<number[][]> {
  if (values.some((v) => v.trim() === '')) {
    throw new Error('embedValues rejects empty values')
  }
  // why one branch: live embeds in batch; demo projects deterministically — the storage contract below never knows (journal "demo lane")
  if (aiMode() === 'demo') {
    return values.map(hashEmbed)
  }
  const { embeddings } = await embedMany({ model: embeddingModel(), values })
  return embeddings
}

export async function embedText(text: string): Promise<number[]> {
  if (aiMode() === 'demo') {
    return hashEmbed(text)
  }
  const trimmed = text.trim()
  const { embedding } = await embed({ model: embeddingModel(), value: trimmed === '' ? ' ' : trimmed })
  return embedding
}
