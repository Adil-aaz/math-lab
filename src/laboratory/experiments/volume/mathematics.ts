import { isLength } from '../../length'

export type Solid = 'pyramid' | 'prism'
export type Settings = { solid: Solid; a: number; h: number; percent: number }
export const initial: Settings = { solid: 'pyramid', a: 6, h: 8, percent: 50 }
export const cutLimits = { min: 10, max: 90, step: 5 }

export function measure(settings: Settings) {
  const { solid, a, h, percent } = settings
  if (
    !isLength(a) ||
    !isLength(h) ||
    percent < cutLimits.min ||
    percent > cutLimits.max ||
    percent % cutLimits.step !== 0
  )
    throw new RangeError('Проверьте размеры и положение сечения')
  const pyramid = solid === 'pyramid'
  const t = percent / 100
  const area = a * a
  const prismVolume = area * h
  const pyramidVolume = prismVolume / 3
  const volume = pyramid ? pyramidVolume : prismVolume
  const cutSide = pyramid ? a * t : a
  const cutArea = cutSide * cutSide
  const topHeight = h * t
  const topVolume = volume * (pyramid ? t ** 3 : t)
  const bottomVolume = volume - topVolume
  const slant = Math.hypot(h, a / 2)
  const lateral = pyramid ? 2 * a * slant : 4 * a * h
  const surface = lateral + (pyramid ? area : 2 * area)
  return {
    ...settings,
    pyramid,
    t,
    area,
    prismVolume,
    pyramidVolume,
    volume,
    cutSide,
    cutArea,
    topHeight,
    topVolume,
    bottomVolume,
    slant,
    lateral,
    surface,
  }
}
export type Measures = ReturnType<typeof measure>

// Сравнение с неокруглённым значением отличает точный результат от приближения.
const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 6, useGrouping: false })
export function value(n: number) {
  const rounded = Number(n.toFixed(n < 0.01 ? 6 : 3))
  return (Math.abs(rounded - n) < 1e-10 ? '= ' : '≈ ') + decimal.format(rounded)
}
