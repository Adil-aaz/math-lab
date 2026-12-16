import { basics, methods, examples } from '../../src/laboratory/experiments/axial/lesson'
import { expect, it } from 'vitest'
import {
  measure,
  initial,
  lengths,
  diameters,
} from '../../src/laboratory/experiments/axial/mathematics'
import { section } from '../../src/laboratory/experiments/axial/geometry'
import { questions } from '../../src/laboratory/experiments/axial/scenario'
import { parseSize, value } from '../../src/laboratory/length'
import type { Point } from '../../src/laboratory/types'

function distance(a: Point, b: Point) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
}

it('Для одинаковых оснований и высот осевое сечение конуса вдвое меньше сечения цилиндра', () => {
  for (const [r, h] of [
    [3, 4],
    [3.5, 12],
    [27, 36],
    [1, 40],
    [40, 1],
    [39.5, 39.5],
  ] as const) {
    const cone = measure({ solid: 'cone', r, h })
    const cylinder = measure({ solid: 'cylinder', r, h })
    expect(cone.area).toBe(r * h)
    expect(cylinder.area).toBe(cone.area * 2)
    expect(cylinder.slant).toBe(h)
    expect(cone.slant).toBeCloseTo(Math.hypot(r, h), 10)
    expect(cone.cylinderArea).toBe(cylinder.area)
    expect(cylinder.coneArea).toBe(cone.area)
  }
  expect(value(measure(initial).slant)).toBe('= 5')
  expect(value(measure({ ...initial, h: 3 }).slant)).toBe('≈ 4,243')
})

it('При повороте сечение проходит через ось, концы диаметра остаются на окружности', () => {
  for (const solid of ['cone', 'cylinder'] as const) {
    const m = measure({ solid, r: 7.5, h: 11 })
    for (let a = 0; a <= 180; a += 5) {
      const { base, top, left, right, upperRight, outline } = section(m, a)
      expect(outline).toHaveLength(m.cone ? 3 : 4)
      expect(distance(base, top)).toBe(m.h)
      expect(distance(left, base)).toBeCloseTo(m.r, 10)
      expect(distance(right, base)).toBeCloseTo(m.r, 10)
      expect(distance(left, right)).toBeCloseTo(m.diameter, 10)
      expect(distance(right, upperRight)).toBeCloseTo(m.slant, 10)
      expect(distance(top, upperRight)).toBeCloseTo(m.cone ? 0 : m.r, 10)
      expect(right[1]).toBe(base[1])
      expect(right[0]).toBeCloseTo(m.r * Math.cos((a * Math.PI) / 180), 10)
      expect(right[2]).toBeCloseTo(-m.r * Math.sin((a * Math.PI) / 180), 10)
    }
  }
})

it('Размеры принимают точку и запятую, диаметр соответствует допустимому радиусу', () => {
  for (let d = 2; d <= 80; d++) {
    const diameter = parseSize(String(d), diameters)
    expect(diameter).toBe(d)
    expect(parseSize(String(d / 2).replace('.', ','), lengths)).toBe(d / 2)
  }
  expect(parseSize(' 3.50 ', lengths)).toBe(3.5)
  for (const s of ['1', '81', '3.5', '3,01', '', '3e1', '-8'])
    expect(parseSize(s, diameters)).toBeNull()
  for (const x of [0, 40.5, 1.2, Infinity, NaN]) {
    expect(() => measure({ ...initial, r: x })).toThrow(RangeError)
    expect(() => measure({ ...initial, h: x })).toThrow(RangeError)
  }
})

it('Каждый ответ самопроверки совпадает с показанной моделью', () => {
  expect(questions).toHaveLength(3)
  questions.forEach(({ answer, options, dimensions }, i) => {
    const m = measure(dimensions)
    expect(Number(options[answer])).toBe(i === 1 ? m.slant : m.area)
    expect(new Set(options).size).toBe(options.length)
  })
})

it('Четыре примера сверены с длинами и площадями соответствующей фигуры', () => {
  expect(examples.map((e) => e.answer)).toEqual([10, 17, 168, 126])
  examples.forEach(({ model, answer, steps, check, unit }, index) => {
    const m = measure(model)
    expect(answer).toBe(index < 2 ? m.slant : m.area)
    expect(steps.at(-1)).toContain(answer + ' ' + unit)
    expect(check.length).toBeGreaterThan(20)
    if (index === 2) expect(Math.sqrt(m.slant ** 2 - m.r ** 2)).toBe(m.h)
  })
})

it('Подсветка показывает нужные отрезки в любом положении сечения', () => {
  for (const solid of ['cone', 'cylinder'] as const) {
    const m = measure({ ...initial, solid })
    for (let angle = 0; angle <= 180; angle += 5) {
      for (const [part, length, label] of [
        ['radius', 3, 'r'],
        ['diameter', 6, 'd'],
        ['height', 4, 'h'],
        ['slant', m.slant, 'ℓ'],
      ] as const) {
        const { strokes, labels, base } = section(m, angle, part)
        const segment = strokes.filter((line) => line.weight === 4)
        expect(segment).toHaveLength(1)
        const [a, b] = segment[0]!.segment
        expect(distance(a, b)).toBeCloseTo(length, 10)
        expect(labels.map((item) => item.text)).toEqual([label + ' = ' + length])
        expect([labels[0]!.from, labels[0]!.to]).toEqual([a, b])
        if (part === 'diameter')
          expect(distance(a, base) + distance(base, b)).toBeCloseTo(length, 10)
      }
    }
  }
})

it('Все ответы получают пояснения и варианты повторной работы', () => {
  expect(basics.map((q) => q.choices[q.correct]![0])).toEqual([
    'От края до края через О',
    '4 и 16',
    '15',
    '12 см²',
    'Есть угол 90°',
    '10',
  ])
  expect(methods.map((q) => q.correct)).toEqual([1, 0, 2, 1, 2, 0])
  for (const q of [...basics, ...methods]) {
    expect(q.retry.every(Boolean)).toBe(true)
    expect(new Set(q.choices.map((x) => x[1])).size).toBe(q.choices.length)
    expect(q.choices.every((x) => x[1].length > 20)).toBe(true)
  }
  for (const q of questions) {
    expect(q.retry).toBeTruthy()
    q.options.forEach((option, i) => {
      if (i !== q.answer) expect(q.mistakes?.[option]).toBeTruthy()
    })
  }
})
