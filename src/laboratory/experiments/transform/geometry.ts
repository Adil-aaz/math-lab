import type { Point, Segment } from '../../types'
import { colors, world } from '../../core/coordinates'
import type { Transformation } from './mathematics'

import { addMark, frame, type Mark, type Stroke, type Triangle } from '../../core/drawing'
export function geometry(m: Transformation) {
  const points: Mark[] = []
  addMark(points, 'A', m.a, colors.u)
  if (m.kind === 'chain') addMark(points, 'B', m.image, '#8446ae')
  addMark(points, 'A′', m.end, colors.v)
  if (m.reflect) addMark(points, 'H', m.foot, colors.angle)
  if (m.kind === 'center') addMark(points, 'C', m.center, colors.angle)

  const a = world(m.a),
    image = world(m.image),
    end = world(m.end)
  const bisected: Segment | null =
    m.kind !== 'shift' && a.some((n, i) => n !== image[i]) ? [a, image] : null
  const arrow = m.translate && m.vector.some((n) => n !== 0) ? world(m.vector) : null
  return {
    ...frame(points, m.reflect ? m.plane : undefined, Math.max(3, ...m.foot.map(Math.abs))),
    bisected,
    arrow,
    image,
    end,
    lines: [] as Stroke[],
    shapes: [] as Triangle[],
    caption: 'Схема преобразования точки A',
  }
}
export type Model = ReturnType<typeof geometry>
