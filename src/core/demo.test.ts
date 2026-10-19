import { describe, expect, it } from 'vitest'

import { cosine } from './cosine'
import { extractArtifact, hashEmbed } from './demo'
import type { ArtifactKind } from './studio'

describe('hashEmbed', () => {
  it('is deterministic', () => {
    expect(hashEmbed('chunks and vectors')).toEqual(hashEmbed('chunks and vectors'))
  })

  it('is exactly the frozen dimension', () => {
    expect(hashEmbed('anything').length).toBe(1536)
  })

  it('ranks shared-vocabulary text nearer than alien text', () => {
    const q = hashEmbed('how does retrieval rank chunks by cosine similarity')
    const near = hashEmbed('retrieval embeds each chunk and ranks by cosine similarity')
    const far = hashEmbed('study guide artifacts render sections and headings')
    expect(cosine(q, near) > cosine(q, far)).toBe(true)
  })
})

describe('extractArtifact', () => {
  const slots = '[1] retrieval 101 — chunks are embedded and ranked\n\n[2] the demo lane — no key, real chunks'

  it('cuts sections straight from the retrieved slots', () => {
    const artifact = extractArtifact('summary' satisfies ArtifactKind, slots)
    expect(artifact.title).toContain('demo mode')
    expect(artifact.sections.length).toBe(2)
    expect(artifact.sections[0]!.heading).toContain('retrieval 101')
    expect(artifact.sections[1]!.body).toContain('no key, real chunks')
  })
})
