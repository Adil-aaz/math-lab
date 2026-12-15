import 'fake-indexeddb/auto'
import { it, expect } from 'vitest'
import { exercises, lessons, variant } from '../../src/course/bank'
import { probes } from '../../src/diagnostics/bank'
import { questions } from '../../src/quadratics/questions'
import { tasks, correct } from '../../src/practice/tasks'
import { papers } from '../../src/exam/bank'
import {
  duration,
  progress,
  results,
  update,
  expired,
  timedOut,
  clock,
  type Run,
} from '../../src/exam/session'
import { parseBackup, fullText } from '../../src/progress/backup/backup'
import { emptyEnt } from '../../src/progress/ent'
import { initialProgress } from '../../src/progress/types'
import { createRepository, RevisionConflict } from '../../src/progress/database/repository'

const start = Date.parse('2026-12-15T00:00:00Z')
const begin = () => ({
  type: 'start' as const,
  id: crypto.randomUUID(),
  paper: '01' as const,
  timed: true,
})
const create = () => update([], begin(), start)
const serialize = (exams: Run[]) => fullText(initialProgress, { ...emptyEnt, exams })

it('Все три варианта имеют 40 уникальных заданий, 18 тем, 25/5/5/5 и 20/12/8', () => {
  const seen = new Set(
    [
      ...exercises,
      ...probes,
      ...tasks,
      ...questions,
      ...lessons.flatMap((u) =>
        u.skills.flatMap((s) => [variant(s, 'B', 'example'), variant(s, 'C', 'deep')]),
      ),
    ].map((q) => q.expression),
  )
  const ids = new Set<string>()
  expect(papers).toHaveLength(3)
  for (const p of papers) {
    expect(p.questions.length).toBe(40)
    expect(new Set(p.questions.map((q) => q.topic)).size).toBe(18)
    expect(
      ['single', 'context', 'multiple', 'matching'].map(
        (f) => p.questions.filter((q) => q.format === f).length,
      ),
    ).toEqual([25, 5, 5, 5])
    expect(p.questions.slice(25, 30).every((q) => q.format === 'context')).toBe(true)
    expect(p.context.text.length).toBeGreaterThan(120)
    expect(['A', 'B', 'C'].map((l) => p.questions.filter((q) => q.level === l).length)).toEqual([
      20, 12, 8,
    ])
    for (const q of p.questions) {
      const text = q.rows?.join('|') ?? q.expression
      expect(seen.has(text), q.id).toBe(false)
      seen.add(text)
      ids.add(q.id)
      expect(new Set(q.choices).size).toBe(q.format === 'multiple' ? 6 : 4)
      if (q.format === 'matching') expect(q.rows).toHaveLength(2)
      expect(q.hint).toBe('')
      expect(q.explanation.length).toBeGreaterThan(20)
      expect(correct(q, q.solution)).toBe(true)
    }
  }
  expect(ids.size).toBe(120)
})
// Независимый контроль вариантов ответов по номерам, начиная с 1.
const keys = [
  '1 4 3 1 2 3 1 4 3 1 4 2 3 4 3 1 4 3 4 3 2 4 2 3 2 2 3 1 4 2 146 23 345 35 346 21 24 31 31 21',
  '2 1 2 3 4 2 3 1 2 3 1 1 2 1 2 3 1 2 1 4 3 1 3 1 3 3 1 4 2 3 25 345 456 35 135 32 13 23 42 34',
  '3 2 4 2 1 4 2 2 4 2 3 4 1 2 4 2 2 1 2 1 1 2 1 4 1 1 2 4 3 3 145 135 345 25 235 23 42 14 34 21',
]
it('Ключи всех 120 заданий и восстановление трёх сданных вариантов', () => {
  let runs: Run[] = []
  for (const [i, p] of papers.entries()) {
    runs = update(runs, { ...begin(), paper: p.code }, start)
    for (const [index, key] of keys[i]!.split(' ').entries()) {
      runs = update(runs, { type: 'go', index }, start)
      runs = update(
        runs,
        { type: 'answer', answer: key.split('').map((c) => Number(c) - 1) },
        start,
      )
    }
    expect(() => results(runs.at(-1)!)).toThrow()
    runs = update(runs, { type: 'finish' }, start + 1000)
    expect(results(runs.at(-1)!)).toMatchObject({
      right: 40,
      full: true,
      blank: 0,
      partial: 0,
      wrong: 0,
    })
  }
  expect(parseBackup(serialize(runs))).toMatchObject({ ent: { exams: runs } })
})
it('До сдачи можно изменить или очистить ответ. Незавершённая пара не считается заполненной', () => {
  let runs = create()
  runs = update(runs, { type: 'answer', answer: [1] }, start)
  expect(progress(runs[0]!).count).toBe(1)
  runs = update(runs, { type: 'answer', answer: [] }, start)
  runs = update(runs, { type: 'go', index: 35 }, start)
  runs = update(runs, { type: 'answer', answer: [1, -1] }, start)
  runs = update(runs, { type: 'flag' }, start)
  expect(progress(runs[0]!).count).toBe(0)
  expect(parseBackup(serialize(runs))).toMatchObject({ ent: { exams: runs } })
  runs = update(runs, { type: 'finish' }, start + 60)
  expect(results(runs[0]!)).toMatchObject({ partial: 1, blank: 39, full: false })
  expect(() => update(runs, { type: 'answer', answer: [0] }, start + 61)).toThrow()
})
it('Просроченный ответ не записывается даже при закрытой вкладке', () => {
  const end = start + duration
  const open = update(create(), { type: 'answer', answer: [0] }, end - 1)
  expect(expired(open[0]!, end - 1)).toBe(false)
  expect(clock(1)).toBe('00:01')
  expect(clock(duration)).toBe('80:00')
  for (const now of [end, end + 100000]) {
    const last = update(open, { type: 'answer', answer: [3] }, now)[0]!
    expect(last.answers[0]).toEqual([0])
    expect(timedOut(last)).toBe(true)
    expect(Date.parse(last.ended!)).toBe(end)
  }
  const noTimer = update([], { ...begin(), timed: false }, start)
  expect(expired(noTimer[0]!, end * 2)).toBe(false)
})
it('Небезопасное восстановление невозможно при противоречивых данных теста', () => {
  const run = create()[0]!
  for (const bad of [
    { paper: '11' },
    { version: 2 },
    { flags: [0, 0] },
    { cursor: 40 },
    { answers: [] },
    { answers: [[4], ...run.answers.slice(1)] },
    { ended: new Date(start - 10).toISOString() },
    { right: 40 },
  ]) {
    expect(() => parseBackup(serialize([{ ...run, ...bad } as Run]))).toThrow()
  }
  expect(() => parseBackup(serialize([run, ...create()]))).toThrow()
  expect(() => update([run], begin())).toThrow()
  expect(parseBackup(fullText(initialProgress, emptyEnt))).toMatchObject({ ent: emptyEnt })
})
it('Две вкладки не могут заменить ответ на основании старых данных', async () => {
  const db = createRepository('exam-tabs')
  await db.exam(begin(), 0)
  const rev = (await db.read()).revision
  await db.exam({ type: 'answer', answer: [2] }, rev)
  await expect(db.exam({ type: 'answer', answer: [1] }, rev)).rejects.toBeInstanceOf(
    RevisionConflict,
  )
  expect((await db.read()).ent.exams![0]!.answers[0]).toEqual([2])
  db.close()
})
