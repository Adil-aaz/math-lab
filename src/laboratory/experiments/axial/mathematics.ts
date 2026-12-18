import { inRange } from '../../length'

export type Settings = { solid: 'cone' | 'cylinder'; r: number; h: number }
export const initial: Settings = { solid: 'cone', r: 3, h: 4 }
// В старших заданиях r = 3n, h = 4n при n до 9.
export const lengths = { min: 1, max: 40, step: 0.5 }
export const diameters = { min: 2 * lengths.min, max: 2 * lengths.max, step: 2 * lengths.step }

export function measure({ solid, r, h }: Settings) {
  if (!inRange(r, lengths) || !inRange(h, lengths))
    throw new RangeError('Проверьте радиус и высоту')
  const cone = solid === 'cone'
  const diameter = 2 * r
  const slant2 = cone ? r * r + h * h : h * h
  const slant = Math.sqrt(slant2)
  const coneArea = r * h
  const cylinderArea = diameter * h
  const area = cone ? coneArea : cylinderArea
  return { solid, r, h, cone, diameter, slant2, slant, area, coneArea, cylinderArea }
}
export type Measures = ReturnType<typeof measure>
