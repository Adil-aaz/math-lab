import { describe, expect, it } from 'vitest'
import { readAnswer } from '../../src/laboratory/components/Investigation'
import { measure as body } from '../../src/laboratory/experiments/volume/mathematics'
import { geometry } from '../../src/laboratory/experiments/volume/geometry'
import { measure as solidOfRevolution } from '../../src/laboratory/experiments/axial/mathematics'
import { slice } from '../../src/laboratory/experiments/axial/plane'
import { combine } from '../../src/laboratory/experiments/vectors/operations'
import { ABC, figure, preset, rotate } from '../../src/laboratory/experiments/transform/figure'

describe('WORLD-03', () => {
  it('Различает незаполненный ответ и ноль, понимает запятую и знак минус', () => {
    for (const s of [' ', '3 3', '4см', 'Infinity', '1,5.3', '0x10'])
      expect(readAnswer(s)).toBeNull()
    expect(readAnswer('0')).toBe(0)
    expect(readAnswer(' −4,00 ')).toBe(-4)
  })
  it('Боковая грань выделяется целиком по обе стороны от среза', () => {
    for (const a of [1, 6, 19.5, 20])
      for (const percent of [10, 50, 90]) {
        const prism = body({ a, h: 4, percent, solid: 'prism' })
        const pyramid = body({ a, h: 4, percent, solid: 'pyramid' })
        expect(prism.volume).toBeCloseTo(pyramid.volume * 3)
        expect(prism.surface).toBe(2 * a ** 2 + 16 * a)
        if (a === 6) expect(pyramid.surface).toBe(96)
        for (const m of [prism, pyramid]) {
          const highlighted = geometry(m, 'side1').faces.filter((f) => f.opacity > 0.5)
          expect(highlighted.map((f) => f.part)).toEqual(['side1', 'side1'])
          expect(geometry(m, 'height').edges.at(-1)?.width).toBeGreaterThan(3)
          expect(geometry(m, 'base').faces.find((f) => f.part === 'base')?.opacity).toBeGreaterThan(
            0.5,
          )
        }
      }
  })
  it('Площадь горизонтального круга, вершина конуса и наклон цилиндра', () => {
    const cone = solidOfRevolution({ r: 6, h: 8, solid: 'cone' })
    const cylinder = solidOfRevolution({ r: 6, h: 8, solid: 'cylinder' })
    expect(slice(cone, 50, 0).area).toBeCloseTo(9 * Math.PI)
    expect(slice(cone, 100, 0)).toMatchObject({ shape: 'Точка', major: 0, minor: 0, area: 0 })
    expect(slice(cylinder, 100, 0).area).toBeCloseTo(36 * Math.PI)
    const tilted = slice(cylinder, 50, 100)
    expect(tilted.major).toBeCloseTo(Math.hypot(6, 4))
    expect(tilted.minor).toBe(6)
    expect(tilted.area).toBeCloseTo((36 * Math.PI) / Math.cos((tilted.angle * Math.PI) / 180))
    for (const bad of [-5, 7, 105, NaN]) expect(() => slice(cone, bad, 0)).toThrow(RangeError)
    expect(() => slice(cone, 50, 105)).toThrow(RangeError)
  })
  it('Граница эллипса лежит и на плоскости, и на теле, включая предельные наклоны', () => {
    for (const solid of ['cylinder', 'cone'] as const)
      for (const r of [1, 6.5, 40])
        for (const h of [1, 40]) {
          const m = solidOfRevolution({ solid, r, h })
          for (const level of [0, 5, 25, 50, 80, 95, 100])
            for (const tilt of [-100, -35, 0, 65, 100]) {
              const s = slice(m, level, tilt)
              expect(s.major).toBeGreaterThanOrEqual(s.minor)
              expect(
                s.outline.every(([x, y, z]) => {
                  const above = y + h / 2
                  const radius = solid === 'cone' ? r * (1 - above / h) : r
                  return (
                    above >= -1e-9 &&
                    above <= h + 1e-9 &&
                    Math.abs(above - s.level - s.slope * x) < 1e-9 &&
                    Math.abs(Math.hypot(x, z) - radius) < 1e-9
                  )
                }),
              ).toBe(true)
              const distance = (index: number) =>
                Math.hypot(...s.outline[index]!.map((v, i) => v - s.center[i]!))
              expect(distance(0)).toBeCloseTo(s.major, 9)
              expect(distance(24)).toBeCloseTo(s.minor, 9)
            }
        }
  })
  it('Сумма и разность не зависят от точки приложения, у нуля нет направления', () => {
    const sum = combine({ u: [5, -5, 0], v: [-5, 5, 0] }, 'sum', [5, 5, 5])
    expect(sum.unit).toBeNull()
    expect(sum.end).toEqual(sum.start)
    const diff = combine({ u: [-1, 2, 0], v: [3, -1, 0] }, 'difference', [5, -5, 4])
    expect(diff.w).toEqual([-4, 3, 0])
    expect(diff.length).toBe(5)
    expect(diff.unit![0]).toBeCloseTo(-0.8)
    expect(diff.unit![1]).toBeCloseTo(0.6)
    expect(diff.end).toEqual([1, -2, 4])
    expect(() => combine({ u: [1, 2, 3], v: [0, 0, 0] }, 'sum', [6, 0, 0])).toThrow(RangeError)
  })
  it('Проверяет ориентацию поворота, образы вершин и неподвижные точки', () => {
    expect(rotate([0, 1, 0], 'Ox', 90)[2]).toBeCloseTo(1)
    expect(rotate([0, 0, 1], 'Oy', 90)[0]).toBeCloseTo(1)
    expect(rotate([1, 0, 0], 'Oz', -90)[1]).toBeCloseTo(-1)
    expect(() => rotate([1, 2, 3], 'Oy', 181)).toThrow(RangeError)
    expect(figure({ ...preset, action: 'plane', plane: 'Oxz' }).after[2]).toEqual([1, -4, 5])
    expect(figure({ ...preset, action: 'shift', vector: [-2, 1, 3] }).after[1]).toEqual([2, 2, 4])
    const identity = figure({ ...preset, degrees: 0 })
    expect(identity.after).toEqual(ABC)
    expect(identity.model.points).toHaveLength(3)
  })
  it('Все движения сохраняют длины, площадь и прямой угол', () => {
    for (const axis of ['Ox', 'Oy', 'Oz'] as const)
      for (const degrees of [-180, -45, 0, 90, 135, 180]) {
        for (const action of ['rotate', 'plane', 'shift', 'axis'] as const) {
          const { result } = figure({ ...preset, axis, degrees, action })
          expect(result.ab).toBeCloseTo(3)
          expect(result.ac).toBeCloseTo(5)
          expect(result.bc).toBeCloseTo(Math.sqrt(34))
          expect(result.area).toBeCloseTo(7.5)
          expect(result.angle).toBeCloseTo(90)
        }
      }
  })
})
