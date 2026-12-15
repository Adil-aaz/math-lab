import { update as updateExam, type Action } from '../../exam/session'
import Dexie, { type Table } from 'dexie'
import {
  initialProgress,
  legacySchema,
  progressSchema,
  type Progress,
  type TextSize,
} from '../types'

import { emptyEnt, entSchema, submit, type Draft, type Ent, type SkipReason } from '../ent'
import { fullText } from '../backup/backup'
export interface Snapshot {
  revision: number
  data: Progress
  ent: Ent
}
interface RecordData {
  ent?: Ent
  revision: number
  data: Progress
}
export class RevisionConflict extends Error {}

// Один профиль. Чтение и запись внутри транзакции защищают от потери
// изменений, если две вкладки одновременно правят разные поля.
export function createRepository(name = 'math-lab') {
  const db = new Dexie(name)
  db.version(1).stores({ profiles: '' })
  const profiles: Table<RecordData, string> = db.table('profiles')
  // Не обновляем схему базы или записи прежних приложений.
  const key = 'ent-07'
  const fallback = 'before-ent-07-import'
  async function read(): Promise<Snapshot> {
    const active = await profiles.get(key)
    if (active)
      return {
        revision: active.revision,
        data: progressSchema.parse(active.data),
        ent: entSchema.parse(active.ent),
      }
    const prior =
      (await profiles.get('ent-06')) ??
      (await profiles.get('ent-05')) ??
      (await profiles.get('ent-04')) ??
      (await profiles.get('ent-v3'))
    if (prior)
      return {
        revision: -prior.revision - 1,
        data: progressSchema.parse(prior.data),
        ent: entSchema.parse(prior.ent),
      }
    const precision = await profiles.get('precision-v2')
    if (precision)
      return {
        revision: -2 * precision.revision - 2,
        data: progressSchema.parse(precision.data),
        ent: emptyEnt,
      }
    const old = await profiles.get('local')
    return {
      revision: old ? -2 * old.revision - 1 : 0,
      data: old ? legacySchema.parse(old.data) : initialProgress,
      ent: emptyEnt,
    }
  }
  function change(
    update: (data: Progress) => Progress,
    expectedRevision?: number,
    edit: (ent: Ent) => Ent = (e) => e,
    restore = false,
  ) {
    return db.transaction('rw', profiles, async () => {
      const current = await read()
      if (expectedRevision !== undefined && current.revision !== expectedRevision)
        throw new RevisionConflict()
      const data = progressSchema.parse(update(current.data))
      const ent = entSchema.parse(edit(current.ent))
      fullText(data, ent)
      if (restore) {
        if (JSON.stringify([data, ent]) === JSON.stringify([current.data, current.ent]))
          return current.revision
        await profiles.put(current, fallback)
      }
      const revision = Math.max(0, current.revision) + 1
      await profiles.put({ revision, data, ent }, key)
      return revision
    })
  }
  return {
    read,
    close: () => db.close(),
    setSize: (textSize: TextSize) => change((data) => ({ ...data, settings: { textSize } })),
    openPlan: (lessonId: string) =>
      change((data) => {
        const note = data.visits.find((v) => v.lessonId === lessonId)?.note ?? ''
        const visit = { lessonId, note, openedAt: new Date().toISOString() }
        return { ...data, visits: [visit, ...data.visits.filter((v) => v.lessonId !== lessonId)] }
      }),
    saveNote: (lessonId: string, note: string, expected = '') =>
      change((data) => {
        const entry = data.visits.find((v) => v.lessonId === lessonId)
        if (!entry) throw new Error('План не открыт')
        if (entry.note !== expected && entry.note !== note) throw new RevisionConflict()
        return {
          ...data,
          visits: data.visits.map((v) => (v.lessonId === lessonId ? { ...v, note } : v)),
        }
      }),
    restore: (data: Progress, revision: number, ent?: Ent) =>
      change(
        () => data,
        revision,
        (current) => ent ?? current,
        true,
      ),
    previous: () => profiles.get(fallback),
    original: async () => {
      const old = await profiles.get('local')
      return old ? legacySchema.parse(old.data) : undefined
    },
    saveTopic: (topic: string, note: string, expected = '') =>
      change(
        (d) => d,
        undefined,
        (ent) => {
          const current = ent.notes.find((n) => n.topic === topic)?.note ?? ''
          if (current !== expected && current !== note) throw new RevisionConflict()
          return {
            ...ent,
            notes: [
              ...ent.notes.filter((n) => n.topic !== topic),
              ...(note ? [{ edition: '2026' as const, topic, note }] : []),
            ],
          }
        },
      ),
    draft: (draft: Draft, revision: number) =>
      change(
        (d) => d,
        revision,
        (ent) => ({ ...ent, drafts: [...ent.drafts.filter((d) => d.task !== draft.task), draft] }),
      ),
    exam: (action: Action, revision: number) =>
      change(
        (d) => d,
        revision,
        (e) => ({ ...e, exams: updateExam(e.exams ?? [], action) }),
      ),
    setRoute: (route: NonNullable<Ent['route']>, revision: number) =>
      change(
        (d) => d,
        revision,
        (ent) => ({ ...ent, route }),
      ),
    submit: (draft: Draft, skip: boolean, revision: number, reason?: SkipReason) =>
      change(
        (d) => d,
        revision,
        (ent) => submit(ent, draft, skip, reason),
      ),
  }
}
export const repository = createRepository()
