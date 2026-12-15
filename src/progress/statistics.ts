import { allLessons } from '../curriculum/registry'
import { sheets } from '../curriculum/sheets'
import type { Progress } from './types'

export function summarize({ visits }: Progress) {
  const archive = visits.filter((v) => allLessons.some((item) => item.id === v.lessonId))
  const recent = visits.find((v) => sheets.some((item) => item.id === v.lessonId))
  return {
    last: allLessons.find((lesson) => lesson.id === archive[0]?.lessonId),
    lastSheet: sheets.find((sheet) => sheet.id === recent?.lessonId),
    opened: archive.length,
    total: allLessons.length,
    notes: visits.filter((v) => v.note.trim()).length,
  }
}
