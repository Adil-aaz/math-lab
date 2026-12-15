import { z } from 'zod'
import { allDocuments, allLessons } from '../curriculum/registry'

export const noteLimit = 3000
export const sizes = { normal: 'Обычный', large: 'Крупный', extra: 'Очень крупный' }

function schemaFor(documents: readonly { id: string }[]) {
  const ids = new Set(documents.map((item) => item.id))
  const visit = z.strictObject({
    lessonId: z.string().refine((id) => ids.has(id)),
    openedAt: z.iso.datetime(),
    note: z.string().max(noteLimit),
  })
  return z.strictObject({
    settings: z.strictObject({ textSize: z.enum(['normal', 'large', 'extra']) }),
    visits: z
      .array(visit)
      .max(ids.size)
      .refine((items) => new Set(items.map((v) => v.lessonId)).size === items.length),
  })
}

export const legacySchema = schemaFor(allLessons)
export const progressSchema = schemaFor(allDocuments)
export type Progress = z.infer<typeof progressSchema>
export type TextSize = Progress['settings']['textSize']
export const initialProgress: Progress = { settings: { textSize: 'normal' }, visits: [] }
