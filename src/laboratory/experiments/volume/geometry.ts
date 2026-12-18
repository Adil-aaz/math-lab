import type { Point, Segment } from '../../types'
import type { Label } from '../../core/labels'
import { format } from '../../length'
import type { Measures } from './mathematics'

type Square = [Point, Point, Point, Point]
export const parts = {
  all: 'Вся фигура',
  base: 'Нижнее основание',
  sides: 'Все боковые грани',
  side1: 'Боковая грань 1',
  side2: 'Боковая грань 2',
  side3: 'Боковая грань 3',
  side4: 'Боковая грань 4',
  height: 'Высота',
  cut: 'Сечение',
  top: 'Верхнее основание',
}
export type Part = keyof typeof parts
type Face = { part: Part; vertices: Point[]; color: string; opacity: number }
type Edge = { segment: Segment; color: string; width: number }
const blue = '#275aca',
  green = '#007e69',
  height = '#a5570d'
function square(side: number, y: number): Square {
  const r = side / 2
  return [
    [-r, y, r],
    [r, y, r],
    [r, y, -r],
    [-r, y, -r],
  ]
}

export function geometry({ a, h, pyramid, cutSide, topHeight }: Measures, selected: Part = 'all') {
  const base = square(a, -h / 2)
  const top = square(a, h / 2)
  const apex: Point = [0, h / 2, 0]
  const foot: Point = [0, -h / 2, 0]
  const cut = square(cutSide, h / 2 - topHeight)
  const faces: Face[] = []
  const edges: Edge[] = []
  function ring(points: Square, color: string, width: number) {
    points.forEach((p, i) => edges.push({ segment: [p, points[(i + 1) % 4]!], color, width }))
  }
  // Соседние грани используют общие точки сечения, в том числе после поворота.
  base.forEach((point, i) => {
    const j = (i + 1) % 4
    const u = cut[i]!,
      v = cut[j]!
    const end = pyramid ? apex : top[i]!
    const part = (['side1', 'side2', 'side3', 'side4'] as const)[i]!
    faces.push({
      part,
      vertices: [point, base[j]!, v, u],
      color: blue,
      opacity: i % 2 ? 0.12 : 0.08,
    })
    faces.push({
      part,
      vertices: pyramid ? [u, v, apex] : [u, v, top[j]!, end],
      color: green,
      opacity: i % 2 ? 0.22 : 0.16,
    })
    edges.push({ segment: [point, end], color: '#415e86', width: 1 })
  })
  faces.push(
    { part: 'base', vertices: base, color: blue, opacity: 0.16 },
    { part: 'cut', vertices: cut, color: green, opacity: 0.32 },
  )
  if (!pyramid) {
    faces.push({ part: 'top', vertices: top, color: green, opacity: 0.08 })
    ring(top, '#415e86', 1)
  }
  ring(base, blue, 1.5)
  ring(cut, green, 2.2)
  edges.push({ segment: [foot, apex], color: height, width: 1.4 })
  if (selected !== 'all') {
    for (const face of faces) {
      const side = face.part.startsWith('side')
      const lit = selected === face.part || (selected === 'sides' && side)
      face.opacity = lit ? (selected === 'sides' ? 0.31 : 0.62) : 0.045
      if (lit) face.color = '#008875'
    }
    const high = edges[edges.length - 1]!
    if (selected === 'height') high.width = 4
    if (selected.startsWith('side') && selected !== 'sides' && pyramid) {
      const n = Number(selected.at(-1)) - 1
      const u = base[n]!,
        v = base[(n + 1) % 4]!
      edges.push({
        segment: [[(u[0] + v[0]) / 2, -h / 2, (u[2] + v[2]) / 2], apex],
        color: height,
        width: 2.6,
      })
    }
  }
  const labels: Label[] = [
    { from: base[0], to: base[1], text: 'a = ' + format(a), kind: 'a', color: blue },
    {
      from: foot,
      to: apex,
      text: 'h = ' + format(h),
      kind: 'h',
      at: topHeight > h / 2 ? 0.76 : 0.24,
      color: height,
    },
    { from: cut[2], to: cut[2], text: 'Сечение', kind: 'vertex', color: green },
  ]
  return { base, top, cut, apex, foot, faces, edges, labels }
}
export type Model = ReturnType<typeof geometry>
