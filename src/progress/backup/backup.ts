import { z } from 'zod'
import { legacySchema, progressSchema, type Progress } from '../types'

import { entSchema, type Ent } from '../ent'
const version = 2
const backupSchema = z.strictObject({
  app: z.literal('math-lab'),
  version: z.literal(version),
  exportedAt: z.iso.datetime(),
  progress: progressSchema,
})
const legacyBackupSchema = backupSchema.extend({ version: z.literal(1), progress: legacySchema })
const fullSchema = backupSchema.extend({ version: z.literal(3), ent: entSchema })
const maximum = 32 * 1024 * 1024
export function fullText(progress: Progress, ent: Ent) {
  const text = JSON.stringify({
    app: 'math-lab',
    version: 3,
    exportedAt: new Date().toISOString(),
    progress,
    ent,
  })
  if (new TextEncoder().encode(text).length > maximum)
    throw new Error('Достигнут предел полной копии в 32 МБ.')
  return text
}
export type Backup =
  z.infer<typeof fullSchema> | z.infer<typeof backupSchema> | z.infer<typeof legacyBackupSchema>

export function serializeBackup(progress: Progress) {
  return JSON.stringify(
    backupSchema.parse({
      app: 'math-lab',
      version,
      exportedAt: new Date().toISOString(),
      progress,
    }),
    null,
    2,
  )
}

export function parseBackup(content: string): Backup {
  let json: unknown
  try {
    json = JSON.parse(content)
  } catch {
    throw new Error('Файл не читается. Выберите резервную копию в формате JSON.')
  }
  if (typeof json !== 'object' || json === null || !('app' in json) || json.app !== 'math-lab') {
    throw new Error('Это не резервная копия Math Lab.')
  }
  if (
    !('version' in json) ||
    (json.version !== version && json.version !== 1 && json.version !== 3)
  ) {
    throw new Error('Эта версия резервной копии не поддерживается.')
  }
  const result = (
    json.version === 1 ? legacyBackupSchema : json.version === 3 ? fullSchema : backupSchema
  ).safeParse(json)
  if (!result.success)
    throw new Error(
      'В копии есть повреждённые или неизвестные данные. Проверьте, какая версия файла выбрана.',
    )
  return result.data
}

export async function readBackup(file: File) {
  if (file.size > maximum) throw new Error('Слишком большой файл. Допустимый размер — до 32 МБ.')
  let text: string
  try {
    text = await file.text()
  } catch {
    throw new Error('Не удалось прочитать файл. Проверьте доступ к нему.')
  }
  const backup = parseBackup(text)
  if (backup.version !== 3 && file.size > 1024 * 1024)
    throw new Error('Слишком большой файл старой версии. Допустимый размер — до 1 МБ.')
  return backup
}

export function downloadBackup(progress: Progress, ent?: Ent) {
  const url = URL.createObjectURL(
    new Blob([ent ? fullText(progress, ent) : serializeBackup(progress)], {
      type: 'application/json',
    }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download =
    'math-lab-' +
    (ent ? 'full-v3-' : 'archive-v2-') +
    new Date().toISOString().slice(0, 10) +
    '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
