import { runsSchema } from '../exam/session'
import { z } from 'zod'
import { catalog } from '../curriculum/ent'
import { edition2026 } from '../curriculum/ent/2026'
import { complete, correct, taskById } from '../practice/tasks'
import { noteLimit } from './types'

const topics = new Set(catalog(edition2026).map((t) => t.topic.id))
const draftSchema = z
  .strictObject({
    task: z.string(),
    startedAt: z.iso.datetime(),
    hint: z.boolean(),
    answer: z.array(z.number().int()).max(6),
  })
  .refine((d) => {
    const q = taskById(d.task)
    return (
      !!q &&
      (!d.answer.length ||
        complete(q, d.answer) ||
        (!!q.rows &&
          d.answer.length === q.rows.length &&
          d.answer.every((n) => n >= -1 && n < q.choices.length)))
    )
  })
export const reasons = {
  time: 'Не хватило времени',
  method: 'Не знаю способ',
  later: 'Вернусь позже',
} as const
export type SkipReason = keyof typeof reasons
const attemptSchema = z
  .strictObject({
    id: z.uuid(),
    task: z.string(),
    topic: z.string(),
    edition: z.literal('2026'),
    taskVersion: z.literal(1),
    checkVersion: z.literal('exact-1'),
    startedAt: z.iso.datetime(),
    submittedAt: z.iso.datetime(),
    skipReason: z.enum(['time', 'method', 'later']).optional(),
    hint: z.boolean(),
    number: z.number().int().positive(),
    answer: z.array(z.number().int()).max(6),
    result: z.enum(['correct', 'incorrect', 'skipped']),
  })
  .refine((a) => {
    const q = taskById(a.task)
    if (!q || a.topic !== q.topic) return false
    if (a.skipReason && (a.result !== 'skipped' || !a.task.startsWith('diag-'))) return false
    if (a.result === 'skipped') return !a.answer.length
    return complete(q, a.answer) && correct(q, a.answer) === (a.result === 'correct')
  })
export type Draft = z.infer<typeof draftSchema>
export type Attempt = z.infer<typeof attemptSchema>
export const entSchema = z
  .strictObject({
    exams: runsSchema.optional(),
    notes: z
      .array(
        z.strictObject({
          edition: z.literal('2026'),
          topic: z.string().refine((t) => topics.has(t)),
          note: z.string().max(noteLimit),
        }),
      )
      .max(topics.size),
    drafts: z.array(draftSchema),
    attempts: z.array(attemptSchema),
    route: z
      .strictObject({
        focus: z
          .string()
          .refine((v) => topics.has(v))
          .nullable(),
        later: z
          .array(z.string().refine((v) => topics.has(v)))
          .max(topics.size)
          .refine((v) => new Set(v).size === v.length),
      })
      .optional(),
  })
  .refine((ent) => {
    if (
      new Set(ent.notes.map((n) => n.topic)).size !== ent.notes.length ||
      new Set(ent.drafts.map((d) => d.task)).size !== ent.drafts.length
    )
      return false
    const ids = new Set<string>(),
      counts = new Map<string, number>()
    for (const a of ent.attempts) {
      const n = (counts.get(a.task) ?? 0) + 1
      if (n !== a.number || ids.has(a.id)) return false
      counts.set(a.task, n)
      ids.add(a.id)
    }
    return true
  })
export type Ent = z.infer<typeof entSchema>
export const emptyEnt: Ent = { notes: [], drafts: [], attempts: [] }
export function submit(ent: Ent, draft: Draft, skip: boolean, reason?: SkipReason): Ent {
  const q = taskById(draft.task)
  if (!q || (!skip && !complete(q, draft.answer))) throw new Error('Неполный ответ')
  const attempt: Attempt = {
    ...draft,
    ...(skip && reason ? { skipReason: reason } : {}),
    id: crypto.randomUUID(),
    topic: q.topic,
    taskVersion: 1,
    edition: '2026',
    checkVersion: 'exact-1',
    answer: skip ? [] : draft.answer,
    submittedAt: new Date().toISOString(),
    number: ent.attempts.filter((a) => a.task === draft.task).length + 1,
    result: skip ? 'skipped' : correct(q, draft.answer) ? 'correct' : 'incorrect',
  }
  return {
    ...ent,
    drafts: ent.drafts.filter((d) => d.task !== draft.task),
    attempts: [...ent.attempts, attempt],
  }
}
