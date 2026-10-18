// chunkText: deterministic sentence-boundary splitter. why invariants matter: identical input, identical chunks, same git hash, same db — reproducibility is the product
const MAX = 1200

const SENTENCE_END = /[.!?…]+["')\]]*\s|$|\n\n+/u

export function chunkText(text: string): string[] {
  const chunks: string[] = []
  let current = ''

  for (const sentence of sentencesOf(text)) {
    if (current !== '' && current.length + sentence.length > MAX) {
      chunks.push(current.trim())
      current = ''
    }
    if (sentence.length > MAX) {
      // cut here: a single sentence over MAX would trip the prompt budget — journal entry "chunking: no overlap, hard cut"
      const body = current === '' ? sentence : current + ' ' + sentence
      for (let from = 0; from < body.length; from += MAX) {
        const slice = body.slice(from, from + MAX)
        if (slice.length === MAX) chunks.push(slice)
        else current = slice
      }
      current = ''
      continue
    }
    current = current === '' ? sentence : current + ' ' + sentence
  }
  if (current.trim() !== '') chunks.push(current.trim())
  return chunks
}

function* sentencesOf(text: string): Generator<string> {
  let rest: string = text.replace(/\s+/gu, ' ').trim()
  while (rest !== '') {
    const m = SENTENCE_END.exec(rest)
    if (m === null) { yield rest; rest = ''; break }
    const at = m.index + m[0].length
    yield rest.slice(0, at).trim()
    rest = rest.slice(at).trim()
  }
}
