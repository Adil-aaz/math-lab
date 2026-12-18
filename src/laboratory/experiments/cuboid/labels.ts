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

export function constructionLabels(model: Model, values: Measures, layers: Layers) {
  const measures = labels(model, values, layers)
    .filter((l) => l.kind !== 'vertex')
    .map((l) => (l.kind === 'h' ? { ...l, text: 'c = ' + format(values.h) } : l))
  const vertices = Object.entries(model.points).map(([name, p]) => ({
    from: p,
    to: p,
    text: name.replace('1', '₁'),
    color: '#182d4a',
    kind: 'vertex',
  }))
  return [...vertices, ...measures]
}
