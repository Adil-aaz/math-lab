import type { Point } from '../types'
export type Label = {
  from: Point
  to: Point
  kind: string
  at?: number
  text: string
  compact?: string
  color: string
}
type Pixel = { x: number; y: number }

// Подписи остаются горизонтальными. При совпадении точек на экране
// оставляем только читаемые метки, все значения дублируются в панелях.
export function placeLabels(
  items: Label[],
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
    const at = item.at ?? 0.5
    const x = start.x + dx * at,
      y = start.y + dy * at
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
