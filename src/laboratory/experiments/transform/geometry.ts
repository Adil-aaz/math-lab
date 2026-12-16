import type { Point, Segment } from '../../types'
import { colors, world, scale } from '../../core/coordinates'
import type { Transformation } from './mathematics'

type Mark = { text: string; from: Point; to: Point; color: string; kind: 'vertex' }
function mark(text: string, from: Point, color: string): Mark {
  return { text, from, to: from, color, kind: 'vertex' }
}
export function geometry(m: Transformation) {
  const points: Mark[] = []
  function add(name: string, value: Point, color: string) {
    const from = world(value)
    const previous = points.find((p) => p.from.every((n, i) => n === from[i]))
    if (previous) previous.text += ' = ' + name
    else points.push(mark(name, from, color))
  }
  add('A', m.a, colors.u)
  if (m.kind === 'chain') add('B', m.image, '#8446ae')
  add('A′', m.end, colors.v)
  if (m.reflect) add('H', m.foot, colors.angle)
  if (m.kind === 'center') add('C', m.center, colors.angle)

  const size = Math.max(3, ...points.flatMap((p) => p.from.map(Math.abs)))
  const axisLength = size + 0.7
  const axes = [
    mark('x', [axisLength, 0, 0], colors.axis),
    mark('y', [0, 0, -axisLength], colors.axis),
    mark('z', [0, axisLength, 0], colors.axis),
  ]
  const radius = Math.max(axisLength, ...points.map((p) => Math.hypot(...p.from)))
  const side = m.reflect ? Math.max(3, ...m.foot.map(Math.abs)) + 0.5 : Math.min(size, 9)
  function planePoint(x: number, y: number): Point {
    if (m.reflect && m.plane === 'Oxz') return [x, y, 0]
    if (m.reflect && m.plane === 'Oyz') return [0, y, -x]
    return [x, 0, -y]
  }
  const corners = [
    planePoint(-side, -side),
    planePoint(side, -side),
    planePoint(side, side),
    planePoint(-side, side),
  ]
  const grid: Segment[] = []
  for (let n = -Math.floor(side); n <= side; n++) {
    if (n === 0) continue
    grid.push(
      [planePoint(n, -side), planePoint(n, side)],
      [planePoint(-side, n), planePoint(side, n)],
    )
  }
  const a = world(m.a),
    image = world(m.image),
    end = world(m.end)
  const bisected: Segment | null =
    m.kind !== 'shift' && a.some((n, i) => n !== image[i]) ? [a, image] : null
  const arrow = m.translate && m.vector.some((n) => n !== 0) ? world(m.vector) : null
  return {
    points,
    axes,
    labels: [...points, ...axes],
    radius,
    corners,
    grid,
    bisected,
    arrow,
    image,
    end,
    reflect: m.reflect,
    negative: axes.map((axis) => scale(axis.from, -1)),
  }
}
export type Model = ReturnType<typeof geometry>
