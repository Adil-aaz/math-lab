import { expect, it } from 'vitest'
import {
  calculate,
  check,
  elements,
  faces,
  formulas,
  start,
  target,
} from '../../src/laboratory/experiments/cuboid/construction'
import { cuboid } from '../../src/laboratory/experiments/cuboid/geometry'

it('Конструктор считает объём, всю поверхность и диагональ на границах и внутри диапазона', () => {
  for (const [a, b, h, v, s, d2] of [
    [1, 1, 1, 1, 6, 3],
    [20, 20, 20, 8000, 2400, 1200],
    [20, 1, 1, 20, 82, 402],
    [1.5, 2.5, 3.5, 13.125, 35.5, 20.75],
    [3, 4, 12, 144, 192, 169],
    [4, 4, 7, 112, 144, 81],
  ] as const) {
    const m = calculate({ a, b, h })
    expect([m.volume, m.surface, m.d2, m.d]).toEqual([v, s, d2, Math.sqrt(d2)])
  }
  for (const b of [0, -1, 0.5, 20.5, 10.2, NaN, Infinity])
    expect(() => calculate({ ...start, b })).toThrow(RangeError)
})
it('Привязка формул к размерам, точные и приближённые ответы', () => {
  const m = formulas(calculate({ a: 1.5, b: 2.5, h: 3.5 }))
  expect(m.volume.substitution).toBe('1,5 × 2,5 × 3,5')
  expect(m.volume.answer).toBe('= 13,125')
  expect(m.surface.substitution).toBe('2 × (1,5 × 2,5 + 1,5 × 3,5 + 2,5 × 3,5)')
  expect(m.d.substitution).toBe('√(1,5² + 2,5² + 3,5²)')
  expect(m.d.answer).toBe('≈ 4,555')
  expect(formulas(calculate(target)).d.answer).toBe('= 9')
})
it('Площади противоположных граней и длины рёбер совпадают с геометрией', () => {
  const model = cuboid(start)
  const values = elements(model, start)
  expect(values.vertex).toHaveLength(8)
  expect(values.edge).toHaveLength(12)
  expect(values.face).toHaveLength(6)
  const names = new Set(
    Object.values(values)
      .flat()
      .map((x) => x.name),
  )
  expect(names.size).toBe(26)
  function distance(a: number[], b: number[]) {
    return Math.hypot(...a.map((n, i) => n - b[i]!))
  }
  let area = 0
  faces.forEach(([a, b, , d], i) => {
    const pts = model.points
    const size = distance(pts[a], pts[b]) * distance(pts[a], pts[d])
    expect(values.face[i]!.detail).toContain('= ' + size + ' см²')
    area += size
  })
  expect(area).toBe(calculate(start).surface)
  model.edges.forEach(([a, b], i) =>
    expect(values.edge[i]!.detail).toContain('= ' + distance(a, b) + ' см'),
  )
  expect(values.vertex[0]!.detail).toBe('AB, DA, AA₁')
})
it('Сверяет построение и каждый ответ, различает характерные ошибки', () => {
  const right = { volume: '112', surface: '144,0', d: '9.0' }
  expect(check(target, right).correct).toBe(true)
  expect(check(start, right).correct).toBe(false)
  for (const d of ['', '0', '9 см', '81', '9.000000000000000001', '-9', '9e0', 'NaN', 'Infinity'])
    expect(check(target, { ...right, d }).correct).toBe(false)
  const feedback = check(target, { volume: '16', surface: '72', d: '81' }).errors
  expect(feedback).toHaveLength(3)
  expect(feedback[0]).toContain('площадь основания')
  expect(feedback[1]).toContain('половина поверхности')
  expect(feedback[2]).toContain('квадрат диагонали')
})
