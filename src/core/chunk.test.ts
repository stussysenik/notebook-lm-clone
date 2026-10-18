import { describe, expect, it } from 'vitest'

import { chunkText } from './chunk'

describe('chunkText', () => {
  it('is deterministic: identical input, identical outout', () => {
    const text = 'One sentence. Another sentence! And a third? A paragraph break.\n\nAfter the break, prose continues at some length to fill the chunk window nicely.'
    expect(chunkText(text)).toEqual(chunkText(text))
  })

  it('keeps sentences whole below the cap', () => {
    const text = Array.from({ length: 200 }, (_, i) => `This is sentence number ${i} and it carries a few words each.`).join(' ')
    for (const chunk of chunkText(text)) {
      expect(chunk.length).toBeLessThanOrEqual(1240)
    }
  })

  it('hard-cuts a single oversized sentence', () => {
    const text = 'A'.repeat(3000)
    const chunks = chunkText(text)
    expect(chunks.length).toBe(2)
    expect(chunks[0]!.length).toBe(1200)
  })

  it('returns nothing for empty input', () => {
    expect(chunkText('   ')).toEqual([])
  })
})
