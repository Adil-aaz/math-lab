import type { Point, Segment } from '../types'
import { colors, world, scale, origin } from './coordinates'
export type Mark = { text: string; from: Point; to: Point; color: string; kind: 'vertex' }
function mark(text: string, from: Point, color: string): Mark {
  return { text, from, to: from, color, kind: 'vertex' }
}

export type Plane = 'Oxy' | 'Oxz' | 'Oyz'
export type Stroke = { segment: Segment; color: string; arrow?: boolean; thin?: boolean }
export type Triangle = { vertices: Point[]; color: string }

export function frame(points: Mark[], plane?: Plane, planeSize?: number) {
  const size = Math.max(3, ...points.flatMap((p) => p.from.map(Math.abs)))
  const axisLength = size + 0.7
  const axes = [
    mark('x', [axisLength, 0, 0], colors.axis),
    mark('y', [0, 0, -axisLength], colors.axis),
    mark('z', [0, axisLength, 0], colors.axis),
  ]
  const radius = Math.max(axisLength, ...points.map((p) => Math.hypot(...p.from)))
  const side = plane ? (planeSize ?? size) + 0.5 : Math.min(size, 9)
  function planePoint(x: number, y: number): Point {
    if (plane === 'Oxz') return [x, y, 0]
    if (plane === 'Oyz') return [0, y, -x]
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

  return {
    points,
    axes,
    labels: [...points, ...axes],
    radius,
    corners,
    grid,
    reflect: !!plane,
    negative: axes.map((axis) => scale(axis.from, -1)),
  }
}
export function addMark(points: Mark[], name: string, value: Point, color: string) {
  const from = world(value)
  const previous = points.find((p) => p.from.every((n, i) => Math.abs(n - from[i]!) < 1e-9))
  if (previous) previous.text += ' = ' + name
  else points.push(mark(name, from, color))
}
export function drawing(
  caption: string,
  marks: [string, Point, string][],
  strokes: Stroke[],
  triangles: Triangle[] = [],
  plane?: Plane,
) {
  const points: Mark[] = []
  for (const [name, p, color] of marks) addMark(points, name, p, color)
  const surface = frame(points, plane)
  const lines = strokes.map((s) => ({ ...s, segment: s.segment.map(world) as Segment }))
  const shapes = triangles.map((f) => ({ ...f, vertices: f.vertices.map(world) }))
  const radius = Math.max(
    surface.radius,
    ...lines.flatMap((l) => l.segment.map((p) => Math.hypot(...p))),
    ...shapes.flatMap((t) => t.vertices.map((p) => Math.hypot(...p))),
  )
  return {
    ...surface,
    radius,
    caption,
    lines,
    shapes,
    arrow: null as Point | null,
    bisected: null as Segment | null,
    image: origin,
    end: origin,
  }
}
export type Drawing = ReturnType<typeof drawing>
