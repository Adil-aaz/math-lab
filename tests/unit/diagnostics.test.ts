import { expect, it } from 'vitest'
import { sets, probes, probePath, probeById } from '../../src/diagnostics/bank'
import { suggest, buildRoute, evidence } from '../../src/diagnostics/route'
import { correct, type Task } from '../../src/practice/tasks'
import { emptyEnt, submit, entSchema, type Ent } from '../../src/progress/ent'
import { parseBackup, fullText } from '../../src/progress/backup/backup'
import { initialProgress } from '../../src/progress/types'
import { group } from '../../src/quadratics/questions'
import { reviewAt } from '../../src/quadratics/schedule'

function add(ent: Ent, q: Task, mode = 'right') {
  const answer = mode === 'wrong' ? [(q.solution[0]! + 1) % q.choices.length] : q.solution
  return submit(
    ent,
    { task: q.id, answer, hint: mode === 'help', startedAt: new Date().toISOString() },
    mode === 'skip',
    mode === 'skip' ? 'time' : undefined,
  )
}
const eq = sets.find((s) => s.topic.id === 'algebraic')!
const main = eq.main,
  alt = eq.pairs[0]![1]!,
  coef = eq.pairs[1]![0]!,
  square = eq.pairs[2]![0]!,
  other = eq.pairs[2]![1]!
const pick = (ent: Ent) => suggest(eq, evidence(ent).first)
it('10 разделов, 18 тем по 6 вопросов, для каждого один ответ и разбор', () => {
  expect(sets.map((s) => s.topic.number)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1))
  expect(new Set(sets.map((s) => s.section.id)).size).toBe(10)
  expect(sets.map((s) => s.main.choices[s.main.solution[0]!])).toEqual([
    '5√2',
    '4',
    '½',
    'x + 3',
    '1',
    '2',
    '9',
    '(5, 3)',
    '(3, 8)',
    '(−3, 3)',
    '(2, 5]',
    '23',
    '7',
    '110°',
    '5',
    '15',
    '7',
    '3',
  ])
  expect(probes.length).toBe(108)
  expect(new Set(probes.map((q) => q.id)).size).toBe(108)
  for (const s of sets) {
    expect(s.pairs).toHaveLength(3)
    for (const pair of s.pairs) {
      expect(new Set(pair.map((q) => q.expression)).size).toBe(2)
      for (const q of pair) {
        expect(q.explanation.length).toBeGreaterThan(10)
        expect(probeById(q.id)).toBe(q)
        expect(new Set(q.choices).size).toBe(q.choices.length)
        expect(q.choices.filter((_, i) => correct(q, [i]))).toHaveLength(1)
      }
    }
  }
})
it('маршрут учитывает подсказку и пропуск отдельно от самостоятельного ответа', () => {
  expect(buildRoute(emptyEnt)).toEqual([])
  const skipped = add(emptyEnt, main, 'skip')
  expect(evidence(skipped)).toMatchObject({ count: 1, answered: 0, skipped: 1 })
  expect(pick(skipped)).toMatchObject({ title: 'Недостаточно данных', to: probePath(alt) })
  expect(pick(add(emptyEnt, main, 'help'))).toMatchObject({
    title: 'Проверить без помощи',
    to: probePath(alt),
  })
  expect(pick(add(emptyEnt, square, 'skip')).to).toBe(probePath(other))
  expect(pick(add(add(emptyEnt, main), alt)).title).toBe('Перейти к следующему шагу')
})
it('одна ошибка и повтор уже знакомой задачи не подтверждают пробел', () => {
  const failed = add(emptyEnt, main, 'wrong')
  expect(pick(failed).to).toBe(probePath(coef))
  const first = add(add(failed, coef), square, 'wrong')
  expect(pick(add(first, square, 'wrong')).to).toBe(probePath(other))
  expect(pick(add(first, other)).rank).not.toBe(0)
  expect(pick(add(add(first, other, 'wrong'), alt)).rank).not.toBe(0)
  expect(pick(add(first, other, 'wrong'))).toMatchObject({
    rank: 0,
    to: '/diagnostics/topic/powers?from=algebraic',
  })
})
it('приоритет и отложенные темы меняют порядок, а проверка появляется через 72 часа', () => {
  let ent: Ent = add(emptyEnt, sets[0]!.main)
  for (const q of group('control')) ent = add(ent, q)
  const time = reviewAt(ent.attempts)!
  expect(buildRoute(ent, time - 1).find((r) => r.set.topic === eq.topic)?.title).toBe(
    'Повторение запланировано',
  )
  expect(buildRoute(ent, time)[0]!.title).toBe('Пора повторить')
  const route = { focus: 'radicals', later: [] }
  expect(buildRoute({ ...ent, route }, time)[0]!.focus).toBe(true)
  expect(buildRoute({ ...ent, route: { ...route, later: ['radicals'] } }, time)[0]!.title).toBe(
    'Пора повторить',
  )
})
it('полная копия сохраняет все задания, маршрут и причину пропуска, отклоняет противоречия', () => {
  let ent: Ent = { ...emptyEnt, route: { focus: 'powers', later: ['algebraic'] } }
  for (const q of probes) ent = add(ent, q)
  ent = add(ent, main, 'skip')
  expect(parseBackup(fullText(initialProgress, ent))).toMatchObject({ version: 3, ent })
  expect(
    entSchema.safeParse({ ...ent, route: { focus: null, later: ['powers', 'powers'] } }).success,
  ).toBe(false)
  expect(
    entSchema.safeParse({ ...ent, attempts: [{ ...ent.attempts[0], skipReason: 'time' }] }).success,
  ).toBe(false)
  expect(entSchema.parse(emptyEnt)).toEqual(emptyEnt)
})

it('после повторения видны первые результаты занятия, даже при прежней ошибке в обзоре', () => {
  let ent = add(emptyEnt, main, 'wrong')
  for (const q of group('control')) ent = add(ent, q)
  const due = reviewAt(ent.attempts)!
  const row = () => buildRoute(ent, due + 4 * 86400000)[0]!
  expect(row().title).toBe('Пора повторить')
  for (const q of group('review')) ent = add(ent, q)
  expect(row().to).toBe('/lesson/quadratics/summary')
  expect(row().why).toContain('4 из 4')
  expect(row().why).toContain('3 из 3')
})
