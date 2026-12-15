import { it, expect } from 'vitest'
import { tasks, correct, complete } from '../../src/practice/tasks'
import { submit, emptyEnt, type Draft } from '../../src/progress/ent'
import {
  parseBackup,
  fullText,
  readBackup,
  serializeBackup,
} from '../../src/progress/backup/backup'
import { initialProgress } from '../../src/progress/types'
const draft: Draft = {
  task: 'roots',
  answer: [1],
  hint: false,
  startedAt: new Date().toISOString(),
}
it('четыре формата и независимые ключи для пяти вопросов общего условия', () => {
  expect(tasks.map((q) => q.solution.map((i) => q.choices[i]))).toEqual([
    ['4√2'],
    ['21'],
    ['39'],
    ['7'],
    ['90'],
    ['255'],
    ['−3', '0', '2'],
    ['¼', '1', '8'],
  ])
  for (const q of tasks) {
    expect(correct(q, q.solution)).toBe(true)
    expect(complete(q, [])).toBe(false)
    expect(complete(q, [-1])).toBe(false)
  }
  expect(correct(tasks[6]!, [4, 3, 2])).toBe(true)
  expect(correct(tasks[6]!, [2, 3])).toBe(false)
  expect(correct(tasks[6]!, [2, 3, 4, 5])).toBe(false)
  expect(correct(tasks[7]!, [1, 2, 3])).toBe(false)
  expect(complete(tasks[7]!, [1, -1, 3])).toBe(false)
})
it('первая попытка, помощь, повтор и пропуск сохраняются раздельно', () => {
  const first = submit(emptyEnt, { ...draft, answer: [0] }, false)
  const next = submit(first, { ...draft, hint: true }, false)
  const last = submit(next, draft, true)
  expect(last.attempts.map((a) => [a.number, a.result, a.hint, a.answer])).toEqual([
    [1, 'incorrect', false, [0]],
    [2, 'correct', true, [1]],
    [3, 'skipped', false, []],
  ])
  expect(parseBackup(fullText(initialProgress, last))).toMatchObject({ version: 3, ent: last })
  expect(() =>
    parseBackup(
      fullText(initialProgress, { ...last, attempts: [...last.attempts, ...first.attempts] }),
    ),
  ).toThrow()
  expect(() =>
    parseBackup(fullText(initialProgress, first).replace('incorrect', 'correct')),
  ).toThrow()
})
it('полная копия более 1 МБ сохраняет всю историю, старая ограничена 1 МБ', async () => {
  const example = submit(emptyEnt, draft, false).attempts[0]!
  const ent = {
    ...emptyEnt,
    attempts: Array.from({ length: 4000 }, (_, i) => ({
      ...example,
      id: crypto.randomUUID(),
      number: i + 1,
    })),
  }
  const file = new File([fullText(initialProgress, ent)], 'full.json')
  expect(file.size).toBeGreaterThan(1048576)
  const copy = await readBackup(file)
  expect(copy.version === 3 && copy.ent).toEqual(ent)
  await expect(
    readBackup(new File([serializeBackup(initialProgress), ' '.repeat(1048576)], 'old.json')),
  ).rejects.toThrow('Слишком большой')
})
