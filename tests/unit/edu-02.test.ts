import { expect, it } from 'vitest'
import {
  feedback,
  nextProblem,
  problem,
  skills,
  type Result,
} from '../../src/laboratory/experiments/axial/practiceModel'

it('Четыре задачи и повторные варианты согласованы с чертежом и условием', () => {
  const rows = [
    [
      [56, 4, 7],
      [40, 2.5, 8],
    ],
    [
      [15, 9, 12],
      [29, 20, 21],
    ],
    [
      [120, 15, 8],
      [192, 12, 16],
    ],
    [
      [25, 7, 24],
      [13, 12, 5],
    ],
  ] as const
  for (const [index, variants] of rows.entries()) {
    for (const [pos, [answer, r, h]] of variants.entries()) {
      const q = problem(index, pos === 1)
      expect(q.answer).toBe(answer)
      expect(q.model).toMatchObject({ r, h })
      expect(q.steps.at(-1)).toContain(answer + ' ' + q.unit)
      expect(q.answer).toBe(index === 0 ? 2 * r * h : index === 2 ? r * h : Math.hypot(r, h))
      for (const [wrong, text] of q.mistakes) {
        expect(wrong).not.toBe(q.answer)
        expect(feedback(q, wrong)).toBe(text)
      }
      if (index === 3) {
        expect(q.prompt).toContain(2 * r * h + ' см²')
        expect(q.hint).toBeUndefined()
        expect(q.reasons?.filter((r) => r.correct).map((r) => r.text)).toEqual([
          'Площадь прямоугольника, делённая на диаметр',
        ])
      }
    }
  }
})

it('Все сочетания самостоятельных и исправленных ответов ведут к повтору только нужных навыков', () => {
  for (let mask = 0; mask < 2 ** skills.length; mask++) {
    const history: Result[] = []
    const retry: number[] = []
    for (const index of skills.keys()) {
      expect(nextProblem(history)).toEqual({ index, repeat: false })
      const independent = !!(mask & (1 << index))
      if (!independent) retry.push(index)
      history.push({ index, independent, repeat: false })
    }
    for (const index of retry) {
      expect(nextProblem(history)).toEqual({ index, repeat: true })
      expect(problem(index, true).answer).not.toBe(problem(index, false).answer)
      history.push({ index, repeat: true, independent: false })
    }
    expect(nextProblem(history)).toBeNull()
  }
})
