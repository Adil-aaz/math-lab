import { expect, it } from 'vitest'
import {
  measure,
  parseLength,
  result,
  example,
} from '../../src/laboratory/experiments/cuboid/mathematics'
import { cuboid, segments, visible } from '../../src/laboratory/experiments/cuboid/geometry'
import type { Segment } from '../../src/laboratory/types'

const length = ([[x, y, z], [u, v, w]]: Segment) => Math.hypot(x - u, y - v, z - w)

it('3 × 4 × 12 даёт проекцию 5 и диагональ 13', () => {
  const m = measure(example)
  expect(m).toEqual({ ...example, p2: 25, d2: 169, p: 5, d: 13 })
  expect(result(m.d)).toBe('= 13')
  const other = measure({ ...example, h: 5 })
  expect(other.p).toBe(5)
  expect(result(other.d)).toBe('≈ 7,071')
})

it('Половины, десятичная запятая и границы допустимых значений', () => {
  expect(['1', '1,5', '3.50', '20,0'].map(parseLength)).toEqual([1, 1.5, 3.5, 20])
  for (const text of [
    '0',
    '0,5',
    '20,5',
    '-4',
    'NaN',
    '1e1',
    '3,2',
    '3.',
    '3,5.2',
    'Infinity',
    '',
    '1.50000000000000001',
  ])
    expect(parseLength(text)).toBeNull()
  for (const a of [0, -1, NaN, Infinity, 3.1, 21])
    expect(() => measure({ ...example, a })).toThrow(RangeError)
})

it('Все размеры от 1 до 20 с шагом 0,5 согласованы с геометрией без округления', () => {
  let worst = 0
  for (let a = 1; a <= 20; a += 0.5)
    for (let b = 1; b <= 20; b += 0.5)
      for (let h = 1; h <= 20; h += 0.5) {
        const dims = { a, b, h },
          m = measure(dims),
          g = cuboid(dims)
        worst = Math.max(
          worst,
          Math.abs(length(g.diagonal) - m.d),
          Math.abs(length(g.base) - m.p),
          Math.abs(length(g.height) - h),
        )
      }
  expect(worst).toBeLessThan(1e-12)
})

it('У фигуры 12 рёбер. Проекция AC₁ на основание соединяет A с C, высота ей перпендикулярна', () => {
  const g = cuboid(example)
  const { A, C, C1 } = g.points
  expect(g.edges).toHaveLength(12)
  expect(new Set(g.edges.flat()).size).toBe(8)
  for (const v of Object.values(g.points))
    expect(g.edges.filter((edge) => edge.includes(v))).toHaveLength(3)
  expect(g.diagonal).toEqual([
    [0, 0, 0],
    [3, 12, -4],
  ])
  expect(g.base).toEqual([A, C])
  expect(g.height).toEqual([C, C1])
  expect(C).toEqual([C1[0], 0, C1[2]])
  expect(C.reduce((n, x, i) => n + (x - A[i]!) * (C1[i]! - x), 0)).toBe(0)
})

it('Слои не дублируют AC и CC₁ и не оставляют лишних линий', () => {
  const g = cuboid(example)
  for (const base of [false, true])
    for (const projection of [false, true]) {
      const lines = segments(g, { ...visible, base, projection })
      expect(lines.filter((l) => l.segment === g.base)).toHaveLength(Number(base || projection))
      expect(
        lines.filter((l) => l.segment[0] === g.points.C && l.segment[1] === g.points.C1),
      ).toHaveLength(1)
    }
  expect(segments(g, { edges: false, diagonal: false, base: false, projection: false })).toEqual([])
})

it('Метка прямого угла лежит в плоскости сечения на AC и CC₁', () => {
  const g = cuboid(example)
  const [foot, corner] = g.rightAngle[0]!
  const [other, mark] = g.rightAngle[1]!
  expect(foot[1]).toBe(0)
  expect(foot[0] * 4).toBeCloseTo(-foot[2] * 3)
  expect(corner).toEqual(other)
  expect(mark).toEqual([3, corner[1], -4])
  expect(length(g.rightAngle[0]!)).toBeCloseTo(length(g.rightAngle[1]!))
  expect(length([g.points.C, foot])).toBeCloseTo(corner[1])
})
