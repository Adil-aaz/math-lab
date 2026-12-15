import 'fake-indexeddb/auto'
import { expect, it } from 'vitest'
import Dexie from 'dexie'
import { group, questions } from '../../src/quadratics/questions'
import { parabola } from '../../src/quadratics/Theory'
import { correct, describe, taskById } from '../../src/practice/tasks'
import { reviewAt } from '../../src/quadratics/schedule'
import { emptyEnt, submit } from '../../src/progress/ent'
import { initialProgress } from '../../src/progress/types'
import { createRepository } from '../../src/progress/database/repository'
import { parseBackup, fullText } from '../../src/progress/backup/backup'

it('проверка ключей всех 13 заданий и 13 уточнений', () => {
  expect(new Set(questions.map((q) => q.id)).size).toBe(26)
  expect(questions.map((q) => describe(q, q.solution))).toEqual([
    '2, −7, −4',
    '0',
    '36',
    '24',
    'x(x − 6) = 0',
    '−4, 0',
    '3',
    '−5',
    'Только 3',
    '−4',
    'm > −½, m ≠ 0',
    'S > 0, P > 0',
    '−½, 3',
    '6',
    'x² + 2x + 1 = 0 → 1, x² + 1 = 0 → 0, x² − 4 = 0 → 2',
    'Нет корней',
    'Только 3',
    '−5',
    '0 < m < 9',
    '16',
    '0, 5',
    '0',
    '−3',
    '−4, 2',
    'k > 3',
    'Оба отрицательны',
  ])
  for (const q of questions) {
    expect(taskById(q.id)).toBe(q)
    expect(correct(q, q.solution)).toBe(true)
    expect(correct(q, [])).toBe(false)
    if (!q.follow) expect(taskById(q.id + '-step')).toBeDefined()
  }
})
it('график и численные корни согласованы во всех положениях ползунка', () => {
  for (let c = -1; c <= 7; c++) {
    const { roots, d } = parabola(c)
    expect(d).toBe(16 - 4 * c)
    expect(roots).toHaveLength(c < 4 ? 2 : c === 4 ? 1 : 0)
    for (const x of roots) expect(x * x - 4 * x + c).toBeCloseTo(0, 12)
  }
})
it('граничные случаи параметра, нулевые и совпадающие корни', () => {
  for (const m of [-3, -1, -0.5, -0.49, -0.1, 0, 0.1, 1, 4]) {
    const x = m + 1,
      r = Math.sqrt(x * x - m * m)
    expect(x - r > 0 && x + r > 0 && r > 0).toBe(m > -0.5 && m !== 0)
  }
})
it('пропуск не назначает проверку, повтор не сдвигает дату, копия сохраняет её', () => {
  let ent = emptyEnt
  const list = group('control')
  const at = new Date().toISOString()
  for (const q of list)
    ent = submit(ent, { task: q.id, hint: false, startedAt: at, answer: q.solution }, q === list[0])
  expect(reviewAt(ent.attempts)).toBeUndefined()
  const draft = { task: list[0]!.id, hint: false, startedAt: at, answer: list[0]!.solution }
  ent = submit(ent, draft, false)
  const due = Date.parse(ent.attempts.at(-1)!.submittedAt) + 259200000
  ent = submit(ent, draft, false)
  const file = parseBackup(fullText(initialProgress, ent))
  expect(file.version === 3 && reviewAt(file.ent.attempts)).toBe(due)
})
it('профиль ENT-03 остаётся читаемым после новых заданий и импорта', async () => {
  const old = new Dexie('q04')
  old.version(1).stores({ profiles: '' })
  const draft = { task: 'roots', hint: true, startedAt: new Date().toISOString(), answer: [1] }
  const previous = { revision: 5, data: initialProgress, ent: submit(emptyEnt, draft, false) }
  await old.table('profiles').put(previous, 'ent-v3')
  const db = createRepository('q04')
  const before = await db.read()
  await db.submit({ ...draft, task: 'quad-square', answer: [2] }, false, before.revision)
  const after = await db.read()
  expect(after.ent.attempts).toHaveLength(2)
  expect(after.ent.attempts[0]).toEqual(previous.ent.attempts[0])
  expect(after.ent.attempts[1]?.result).toBe('correct')
  await db.restore(initialProgress, after.revision, before.ent)
  expect(await old.table('profiles').get('ent-v3')).toEqual(previous)
  expect((await db.previous())?.ent).toEqual(after.ent)
  db.close()
  old.close()
})
