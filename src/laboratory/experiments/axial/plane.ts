import type { Point } from '../../types'
import { inRange } from '../../length'
import type { Measures } from './mathematics'

export const levels = { min: 0, max: 100, step: 5 }
export const tilts = { min: -100, max: 100, step: 5 }
// В плоскости z = level + slope*x радиус сечения тела на высоте z равен r0 - k*x.
// Из (1-k²)x² + 2kr0*x + y² = r0² получаем смещение центра и обе полуоси.
export function slice(m: Measures, percent: number, tilt: number) {
  if (!inRange(percent, levels) || !inRange(tilt, tilts))
    throw new RangeError('Проверьте положение плоскости')
  const { r, h, cone } = m
  const level = (h * percent) / 100
  // На диске радиуса r секущая не выходит за торцы. При касании торца наклон нулевой.
  const slope = ((tilt / 100) * Math.min(level, h - level)) / r
  const r0 = cone ? (r * (100 - percent)) / 100 : r
  const k = cone ? (slope * r) / h : 0
  const factor = 1 - k * k
  const x0 = (-r0 * k) / factor
  const rx = r0 / factor,
    major = rx * Math.hypot(1, slope),
    minor = r0 / Math.sqrt(factor)
  const point = (x: number, y: number): Point => [x, level + slope * x - h / 2, -y]
  const center = point(x0, 0)
  const outline = Array.from({ length: 96 }, (_, i) => {
    const a = (2 * Math.PI * i) / 96
    return point(x0 + rx * Math.cos(a), minor * Math.sin(a))
  })
  const frame = [point(-r, r), point(r, r), point(r, -r), point(-r, -r)]
  return {
    center,
    onAxis: point(0, 0),
    outline,
    frame,
    level,
    slope,
    major,
    minor,
    area: Math.PI * major * minor,
    angle: (Math.atan(slope) * 180) / Math.PI,
    shape: !r0 ? 'Точка' : slope ? 'Эллипс' : 'Круг',
  }
}
export type Slice = ReturnType<typeof slice>
