import { z } from 'zod'
import type { UIMessage } from 'ai'

// one number+title pair per retrieved chunk; the client renders [n] anchors from it — journal "citations as data part"
export const sourcesData = z.object({
  citations: z.array(z.object({ n: z.number(), title: z.string() })),
})

export type AppUIMessage = UIMessage<unknown, { sources: { citations: { n: number; title: string }[] } }>
