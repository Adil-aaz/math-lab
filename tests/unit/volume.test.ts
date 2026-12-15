import { it, expect } from 'vitest'
import {
  initial,
  measure,
  value,
  cutLimits,
} from '../../src/laboratory/experiments/volume/mathematics'
import { geometry } from '../../src/laboratory/experiments/volume/geometry'
import { questions } from '../../src/laboratory/experiments/volume/scenario'
import { limits } from '../../src/laboratory/length'

it('Сечение на половине высоты оставляет 7/8 объёма пирамиды и половину призмы', () => {
  const m = measure(initial)
  expect(m).toMatchObject({ area: 36, volume: 96, cutArea: 9, topVolume: 12, bottomVolume: 84 })
  const prism = measure({ ...initial, solid: 'prism' })
  expect(prism).toMatchObject({
    area: 36,
    volume: 288,
    cutArea: 36,
    topVolume: 144,
    bottomVolume: 144,
  })
})
it('Площадь поверхности учитывает число оснований и высоту боковой грани', () => {
  const pyramid = measure({ ...initial, h: 4 })
  expect(pyramid).toMatchObject({ slant: 5, lateral: 60, surface: 96 })
  expect(measure({ ...initial, solid: 'prism', h: 4 })).toMatchObject({ lateral: 96, surface: 168 })
})
it('Сечение лежит на рёбрах, его площадь и объёмы согласованы с координатами для всех параметров', () => {
  let worst = 0
  for (const solid of ['pyramid', 'prism'] as const)
    for (let a = limits.min; a <= limits.max; a += limits.step)
      for (let h = limits.min; h <= limits.max; h += limits.step)
        for (let percent = cutLimits.min; percent <= cutLimits.max; percent += cutLimits.step) {
          const m = measure({ a, h, solid, percent })
          const g = geometry(m)
          const side = g.cut[1][0] - g.cut[0][0]
          const topHeight = g.apex[1] - g.cut[0][1]
          const topVolume = (side ** 2 * topHeight) / (solid === 'pyramid' ? 3 : 1)
          // Объём усечённой пирамиды по двум основаниям и расстоянию между ними.
          const bottomVolume = ((h - topHeight) * (a * a + side * a + side * side)) / 3
          worst = Math.max(
            worst,
            Math.abs(topVolume - m.topVolume),
            Math.abs(bottomVolume - m.bottomVolume),
            Math.abs(side ** 2 - m.cutArea),
            Math.abs(m.volume - bottomVolume - topVolume),
          )
          for (let i = 0; i < 4; i++) {
            const start = solid === 'pyramid' ? g.apex : g.top[i]!
            for (let j = 0; j < 3; j++) {
              const at = start[j]! + ((g.base[i]![j]! - start[j]!) * percent) / 100
              worst = Math.max(worst, Math.abs(g.cut[i]![j]! - at))
            }
          }
        }
  expect(worst).toBeLessThan(1e-10)
})
it('Ошибочные размеры не попадают в модель. Очень малая часть не округляется до нуля', () => {
  for (const percent of [0, 1, 11, 91, 100, Number.NaN])
    expect(() => measure({ ...initial, percent })).toThrow()
  for (const h of [-1, 0, 2.2, 21, Infinity]) expect(() => measure({ ...initial, h })).toThrow()
  expect(value(measure({ ...initial, a: 1, h: 1, percent: 10 }).topVolume)).toBe('≈ 0,000333')
  expect(value(measure({ ...initial, percent: 25 }).topVolume)).toBe('= 1,5')
})
it('Ответы на три вопроса совпадают с моделями, открываемыми после проверки', () => {
  const measures = questions.map((q) => measure(q.dimensions))
  expect(questions.map((q) => q.options[q.answer])).toEqual(
    [measures[0]!.volume, measures[1]!.cutArea, measures[2]!.bottomVolume].map(String),
  )
})
