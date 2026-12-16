import { expect, it } from 'vitest'
import type { Point } from '../../src/laboratory/types'
import {
  measure,
  initial,
  limits,
  angleText,
  relation,
} from '../../src/laboratory/experiments/vectors/mathematics'
import { world, parseCoordinate } from '../../src/laboratory/core/coordinates'
import { arc } from '../../src/laboratory/experiments/vectors/geometry'
import { questions } from '../../src/laboratory/experiments/vectors/scenario'

it('Смена z у v даёт острый, прямой и тупой угол', () => {
  for (const [z, dot, angle] of [
    [3, 9, 60],
    [0, 0, 90],
    [-3, -9, 120],
  ] as const) {
    const m = measure({ u: initial.u, v: [0, 3, z] })
    expect(m.dot).toBe(dot)
    expect(m.angle).toBeCloseTo(angle, 10)
    expect(angleText(m)).toBe('α = ' + angle + '°')
  }
})

it('Нулевая длина, совпадение и противоположные направления различаются', () => {
  const zero: Point = [0, 0, 0]
  for (const pair of [
    { u: zero, v: initial.v },
    { u: initial.u, v: zero },
    { u: zero, v: zero },
  ]) {
    const m = measure(pair)
    expect(m.cosine).toBeNull()
    expect(m.angle).toBeNull()
    expect(relation(m)).toBe('Угол не определён')
    expect(arc(m)).toEqual([])
  }
  for (const k of [1, 2, -1, -2]) {
    const m = measure({ u: [1, -2, 1], v: [k, -2 * k, k] })
    expect(m.angle).toBe(k > 0 ? 0 : 180)
    expect(arc(m)).toEqual([])
  }
})

it('Дуга в пространстве соединяет лучи и сохраняет угол, прямой угол отмечен квадратом', () => {
  const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const cosine = (a: Point, b: Point) => dot(a, b) / Math.hypot(...a) / Math.hypot(...b)
  for (const v of [
    [0, 3, 0],
    [3, 4, -2],
    [4, 0, -5],
    [0, 3, 3],
    [-5, 1, 5],
  ] as Point[]) {
    const m = measure({ u: initial.u, v })
    const points = arc(m),
      a = points[0]!,
      b = points.at(-1)!
    expect(cosine(a, world(m.u))).toBeCloseTo(1, 10)
    expect(cosine(b, world(v))).toBeCloseTo(1, 10)
    expect(cosine(a, b)).toBeCloseTo(m.cosine!, 10)
    if (!m.dot) {
      expect(points).toHaveLength(3)
      expect(points[1]).toEqual(a.map((n, i) => n + b[i]!))
    } else {
      for (const p of points) expect(Math.hypot(...p)).toBeCloseTo(Math.hypot(...a), 10)
    }
  }
})

it('Поля принимают целые координаты обоих знаков в пределах шкалы', () => {
  expect(['−5', '-1', '0', '+5'].map((n) => parseCoordinate(n, limits.max))).toEqual([-5, -1, 0, 5])
  for (const n of ['-', '6', '3.5', '', '1e1', '-6'])
    expect(parseCoordinate(n, limits.max)).toBeNull()
  for (const x of [NaN, Infinity, -6, 6, 1.5])
    expect(() => measure({ u: [x, 0, 0], v: initial.v })).toThrow(RangeError)
})

it('Модели самопроверки дают ответы, указанные в вопросах', () => {
  const [length, right, obtuse] = questions.map((q) => measure(q.dimensions))
  expect(questions.map((q) => q.options[q.answer])).toEqual([
    String(Math.sqrt(length!.u2)),
    String(right!.v[2]),
    Math.round(obtuse!.angle!) + '°',
  ])
  expect(right!.dot).toBe(0)
})
