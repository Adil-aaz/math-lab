import type { Point } from '../../types'
import { colors, type Layers, type Model } from './geometry'
import { format, type Measures } from './mathematics'

export function labels({ points: { A, B, C, C1 } }: Model, { a, b, h }: Measures, layers: Layers) {
  const vertex = (at: Point, text: string) => ({
    from: at,
    to: at,
    text,
    color: '#182d4a',
    kind: 'vertex',
  })
  const list = []
  if (layers.edges || layers.diagonal || layers.base || layers.projection) list.push(vertex(A, 'A'))
  if (layers.edges || layers.base || layers.projection) list.push(vertex(C, 'C'))
  if (layers.diagonal || layers.projection) list.push(vertex(C1, 'C₁'))
  if (layers.edges) list.push(vertex(B, 'B'))
  if (layers.diagonal) list.push({ from: A, to: C1, text: 'd', color: colors.diagonal, kind: 'd' })
  if (layers.projection || layers.base)
    list.push({ from: A, to: C, text: 'p', color: colors.base, kind: 'p' })
  if (layers.edges || layers.projection)
    list.push({
      from: C,
      to: C1,
      text: 'h = ' + format(h),
      color: layers.projection ? '#994807' : colors.edges,
      kind: 'h',
    })
  if (layers.edges) {
    list.push({ from: A, to: B, text: 'a = ' + format(a), color: colors.edges, kind: 'a' })
    list.push({ from: B, to: C, text: 'b = ' + format(b), color: colors.edges, kind: 'b' })
  }
  return list
}
type Pixel = { x: number; y: number }

// Подписи остаются горизонтальными. При совпадении точек на экране
// оставляем только читаемые метки, все значения дублируются в панелях.
export function placeLabels(
  items: ReturnType<typeof labels>,
  project: (p: Point) => Pixel,
  width: number,
  height: number,
) {
  const used: { x: number; y: number; r: number }[] = []
  return items.map((item) => {
    const start = project(item.from),
      end = project(item.to)
    const dx = end.x - start.x,
      dy = end.y - start.y
    const length = Math.hypot(dx, dy)
    const vertex = item.kind === 'vertex'
    if (!vertex && length < (item.text.length > 1 ? 58 : 25)) return null
    const x = start.x + dx / 2,
      y = start.y + dy / 2
    if (x < 0 || x > width || y < 0 || y > height) return null
    if (vertex && used.some((p) => Math.hypot(x - p.x, y - p.y) < 24)) return null
    const r = 6 + item.text.length * 4
    const radial = Math.atan2(y - height / 2, x - width / 2)
    const normal = Math.atan2(dy, dx) + Math.PI / 2
    const angle = vertex
      ? radial
      : item.kind === 'd' || item.kind === 'p'
        ? normal + Math.PI
        : Math.cos(normal - radial) > 0
          ? normal
          : normal + Math.PI
    for (const offset of [0, 0.4, -0.4, 0.75, -0.75]) {
      const px = x + Math.cos(angle + offset) * (r + 9)
      const py = y + Math.sin(angle + offset) * 19
      if (px < r || px > width - r || py < 12 || py > height - 12) continue
      if (used.some((p) => Math.abs(px - p.x) < r + p.r && Math.abs(py - p.y) < 23)) continue
      used.push({ x: px, y: py, r })
      return { x: px, y: py }
    }
    return null
  })
}
