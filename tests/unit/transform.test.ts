import { expect, it } from 'vitest'
import {
  initial,
  transform,
  type Plane,
} from '../../src/laboratory/experiments/transform/mathematics'
import { geometry } from '../../src/laboratory/experiments/transform/geometry'
import { questions } from '../../src/laboratory/experiments/transform/scenario'
import { world } from '../../src/laboratory/core/coordinates'
import type { Point } from '../../src/laboratory/types'

it('Отражение меняет только перпендикулярную координату, а плоскость проходит через середину отрезка', () => {
  for (const [plane, axis, worldAxis] of [
    ['Oxy', 2, 1],
    ['Oxz', 1, 2],
    ['Oyz', 0, 0],
  ] as const) {
    const m = transform({ ...initial, plane })
    expect(m.end).toEqual(initial.a.map((n, i) => (i === axis ? -n : n)))
    expect(m.foot).toEqual(initial.a.map((n, i) => (n + m.end[i]!) / 2))
    const g = geometry(m)
    expect(g.corners.every((p) => p[worldAxis] === 0)).toBe(true)
    expect(g.bisected).toEqual([world(initial.a), world(m.end)])
    expect(transform({ ...m, a: m.end }).end).toEqual(initial.a)
  }
})

it('Центр C задаёт середину даже при выходе результата за диапазон ввода', () => {
  const m = transform({ ...initial, kind: 'center', a: [-9, 9, 1], center: [9, -9, 3] })
  expect(m.end).toEqual([27, -27, 5])
  expect(m.end.map((n, i) => (n + m.a[i]!) / 2)).toEqual(m.center)
})

it('В два шага перенос начинается с отражённой точки. Проверены все плоскости и знаки', () => {
  const v: Point = [3, -1, 4]
  for (const plane of ['Oxy', 'Oxz', 'Oyz'] as Plane[]) {
    const settings = { ...initial, plane, vector: v }
    const first = transform(settings)
    const second = transform({ ...settings, kind: 'shift', a: first.end })
    const both = transform({ ...settings, kind: 'chain' })
    expect(both.end).toEqual(second.end)
    const g = geometry(both)
    expect(g.arrow).toEqual(world(v))
    expect(g.image).toEqual(world(first.end))
    expect(g.end).toEqual(world(second.end))
  }
})
it('Неподвижные точки объединяют метки, вырожденные отрезки и стрелки пропускаются', () => {
  const zero: Point = [0, 0, 0]
  for (const kind of ['plane', 'center', 'shift', 'chain'] as const) {
    const m = transform({ ...initial, kind, a: zero, vector: zero })
    const g = geometry(m)
    expect(g.points).toHaveLength(1)
    expect(g.points[0]!.text).toContain('A′')
    expect(g.arrow).toBeNull()
    expect(g.bisected).toBeNull()
  }
})
it('Верные ответы самопроверки совпадают с моделями, некорректные координаты отклоняются', () => {
  const [plane, center, chain] = questions.map((q) => transform(q.dimensions))
  expect(questions.map((q) => q.options[q.answer])).toEqual([
    '(' + plane!.end.join('; ') + ')',
    String(center!.end[0]),
    String(chain!.sum),
  ])
  for (const x of [NaN, Infinity, 10, -10, 1.5])
    expect(() => transform({ ...initial, a: [x, 0, 0] })).toThrow(RangeError)
})
