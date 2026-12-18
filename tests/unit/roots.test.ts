import { resume } from '../../src/roots/resume'
import { stagePath } from '../../src/roots/model'
import { sets, probePath } from '../../src/diagnostics/bank'
import { expect, it } from 'vitest'
import { rootTasks, squareReading } from '../../src/roots/model'
import { taskById } from '../../src/practice/tasks'
import { emptyEnt, entSchema, submit } from '../../src/progress/ent'
it('Границы, точные стороны и округления для всей сетки', () => {
  for (let area = 0; area <= 100; area++) {
    const { low, side, exact, display } = squareReading(area)
    expect(side * side).toBeCloseTo(area, 10)
    expect(low * low).toBeLessThanOrEqual(area)
    expect((low + 1) ** 2).toBeGreaterThan(area)
    expect(exact).toBe(low * low === area)
    expect(Math.abs(Number(display.replace(',', '.')) - side)).toBeLessThan(0.00051)
  }
})
it('Ключи ответов и попытки урока сохраняются в полном профиле', () => {
  let ent = emptyEnt
  for (const [i, q] of rootTasks.entries()) {
    expect(taskById(q.id)).toEqual(q)
    expect(q.choices[q.solution[0]!]).toBe(['6 см', '3√5', '7 и 8', '5 м'][i])
    ent = submit(
      ent,
      { task: q.id, startedAt: new Date().toISOString(), answer: q.solution, hint: q.guided },
      false,
    )
  }
  expect(entSchema.parse(JSON.parse(JSON.stringify(ent)))).toEqual(ent)
})

it('Главная учитывает результат последнего ответа и более свежий черновик', () => {
  let ent = emptyEnt
  expect(resume(ent)).toBeUndefined()
  const q = rootTasks[0]!
  const draft = { task: q.id, startedAt: '2026-01-01T00:00:00.000Z', hint: true, answer: [1] }
  ent = submit(ent, draft, false)
  expect(resume(ent)?.path).toBe(stagePath(q.stage))
  ent = submit(ent, { ...draft, answer: q.solution }, false)
  expect(resume(ent)?.path).toBe(stagePath(rootTasks[1]!.stage))
  ent = { ...ent, drafts: [{ ...draft, startedAt: new Date(Date.now() + 1000).toISOString() }] }
  expect(resume(ent)?.path).toBe(stagePath(q.stage))
})
it('После первого ответа диагностика продолжается со следующего вопроса', () => {
  const first = sets[0]!.main
  const ent = submit(
    emptyEnt,
    { task: first.id, startedAt: new Date().toISOString(), hint: false, answer: first.solution },
    false,
  )
  expect(resume(ent)?.path).toBe(probePath(sets[1]!.main))
})
