import type { Point } from '../../types'
import { coordinateLimits } from '../../core/coordinates'

export const limits = coordinateLimits(9)
export const normals = { Oxy: 2, Oxz: 1, Oyz: 0 } as const
export type Plane = keyof typeof normals
export const modes = { plane: 'Отражение', center: 'Центр', shift: 'Перенос', chain: 'Два шага' }
export type Settings = {
  kind: keyof typeof modes
  plane: Plane
  a: Point
  center: Point
  vector: Point
}
export const initial: Settings = {
  kind: 'plane',
  plane: 'Oxy',
  a: [-2, -1, 3],
  center: [0, 0, 0],
  vector: [3, 2, 1],
}

export function transform(settings: Settings) {
  const { kind, plane, a, center, vector } = settings
  if (
    [...a, ...center, ...vector].some(
      (value) => !Number.isInteger(value) || Math.abs(value) > limits.max,
    )
  ) {
    throw new RangeError('Введите целые координаты от −9 до 9')
  }
  const reflect = kind === 'plane' || kind === 'chain'
  const translate = kind === 'shift' || kind === 'chain'
  const axis = normals[plane]
  const foot: Point = [...a]
  foot[axis] = 0
  const middle = kind === 'center' ? center : foot
  const image: Point =
    kind === 'shift' ? a : [2 * middle[0] - a[0], 2 * middle[1] - a[1], 2 * middle[2] - a[2]]
  const end: Point = translate
    ? [image[0] + vector[0], image[1] + vector[1], image[2] + vector[2]]
    : image
  return { ...settings, reflect, translate, axis, foot, image, end, sum: end[0] + end[1] + end[2] }
}
export type Transformation = ReturnType<typeof transform>
