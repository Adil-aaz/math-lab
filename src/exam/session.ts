import { z } from 'zod'
import { complete, correct } from '../practice/tasks'
import { paperIds, getPaper, type PaperId } from './bank'

export const duration = 80 * 60 * 1000
const schema = z.strictObject({
  id: z.uuid(),
  paper: z.enum(paperIds),
  version: z.literal(1),
  edition: z.literal('2026'),
  timed: z.boolean(),
  started: z.iso.datetime(),
  ended: z.iso.datetime().optional(),
  cursor: z.number().int().min(0).max(39),
  flags: z.array(z.number().int().min(0).max(39)).max(40),
  answers: z.array(z.array(z.number().int()).max(6)).length(40),
})
export type Run = z.infer<typeof schema>
export const deadline = (run: Run) => (run.timed ? Date.parse(run.started) + duration : Infinity)
export const expired = (run: Run, now = Date.now()) => !run.ended && now >= deadline(run)
export const timedOut = (run: Run) => !!run.ended && Date.parse(run.ended) === deadline(run)
export const runsSchema = z
  .array(
    schema.refine((run) => {
      if (new Set(run.flags).size !== run.flags.length) return false
      if (
        run.ended &&
        (Date.parse(run.ended) < Date.parse(run.started) || Date.parse(run.ended) > deadline(run))
      )
        return false
      const { questions } = getPaper(run.paper)
      return run.answers.every((a, i) => {
        const q = questions[i]
        if (!q) return false
        if (!a.length) return true
        if (q.rows)
          return a.length === q.rows.length && a.every((n) => n >= -1 && n < q.choices.length)
        return complete(q, a)
      })
    }),
  )
  .refine(
    (runs) =>
      new Set(runs.map((r) => r.id)).size === runs.length &&
      runs.slice(0, -1).every((r) => r.ended),
  )

export type Action =
  | { type: 'start'; paper: PaperId; timed: boolean; id: string }
  | { type: 'answer'; answer: number[] }
  | { type: 'go'; index: number }
  | { type: 'flag' }
  | { type: 'finish' }
  | { type: 'timeout' }

// Recheck the clock on every write, including when a background tab wakes up.
export function update(runs: Run[], action: Action, now = Date.now()): Run[] {
  const last = runs.at(-1)
  if (action.type === 'start') {
    if (last && !last.ended) throw new Error('Уже есть открытый вариант')
    return [
      ...runs,
      {
        id: action.id,
        paper: action.paper,
        timed: action.timed,
        started: new Date(now).toISOString(),
        cursor: 0,
        flags: [],
        answers: Array.from({ length: 40 }, () => []),
        version: 1,
        edition: '2026',
      },
    ]
  }
  if (!last || last.ended) throw new Error('Нет открытого варианта')
  const run = { ...last }
  if (expired(run, now) || action.type === 'finish') {
    run.ended = new Date(
      Math.min(deadline(run), Math.max(Date.parse(run.started), now)),
    ).toISOString()
  } else if (action.type === 'answer') {
    run.answers = run.answers.map((a, i) => (i === run.cursor ? action.answer : a))
  } else if (action.type === 'go') {
    run.cursor = action.index
  } else if (action.type === 'flag') {
    run.flags = run.flags.includes(run.cursor)
      ? run.flags.filter((i) => i !== run.cursor)
      : [...run.flags, run.cursor]
  } else throw new Error('Срок не наступил')
  return [...runs.slice(0, -1), run]
}
export function progress(run: Run) {
  const { questions } = getPaper(run.paper)
  const answered = questions.map((q, i) => complete(q, run.answers[i]!))
  const count = answered.filter(Boolean).length
  return { answered, count, full: count === questions.length }
}
export function results(run: Run) {
  if (!run.ended) throw new Error('Сначала сдайте работу')
  const { questions } = getPaper(run.paper)
  const rows = questions.map((q, index) => {
    const answer = run.answers[index]!
    const state = correct(q, answer)
      ? 'right'
      : complete(q, answer)
        ? 'wrong'
        : answer.some((x) => x >= 0)
          ? 'partial'
          : 'blank'
    return { q, index, answer, state } as const
  })
  const tally = (state: (typeof rows)[number]['state']) =>
    rows.filter((r) => r.state === state).length
  return {
    rows,
    right: tally('right'),
    wrong: tally('wrong'),
    blank: tally('blank'),
    partial: tally('partial'),
    full: progress(run).full,
  }
}
export function clock(milliseconds: number) {
  const s = Math.max(0, Math.ceil(milliseconds / 1000))
  return [Math.floor(s / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':')
}
