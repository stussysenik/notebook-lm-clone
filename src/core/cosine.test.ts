import { describe, expect, it } from 'vitest'

import { cosine } from './cosine'
import { rank } from './search'

describe('cosine', () => {
  it('is 1 on identical vectors', () => {
    expect(cosine([1, 2, 3], [1, 2, 3])).toBe(1)
  })

  it('is 0 on orthogonal vectors', () => {
    expect(cosine([1, 0], [0, 1])).toBe(0)
  })

  it('is -1 on opposite vectors', () => {
    expect(cosine([1, 0], [-1, 0])).toBe(-1)
  })
})

describe('rank', () => {
  it('sorts nearest first', () => {
    const ranked = rank([1, 0], [
      { embedding: [0, 1], content: 'orthogonal', sourceTitle: 'a' },
      { embedding: [1, 0], content: 'identical', sourceTitle: 'b' },
      { embedding: [0.7, 0.7], content: 'diagonal', sourceTitle: 'c' },
    ])
    expect(ranked[0]!.content).toBe('identical')
    expect(ranked[1]!.content).toBe('diagonal')
    expect(ranked[2]!.content).toBe('orthogonal')
  })
})
