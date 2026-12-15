import type { Dimensions } from './mathematics'
import type { Point, Segment } from '../../types'

export type Layers = { edges: boolean; diagonal: boolean; base: boolean; projection: boolean }
export const visible: Layers = { edges: true, diagonal: true, base: false, projection: true }

// A — начало координат. AB направлено по X, AD по −Z, AA₁ по Y.
export function cuboid({ a, b, h }: Dimensions) {
  const A: Point = [0, 0, 0],
    B: Point = [a, 0, 0],
    C: Point = [a, 0, -b],
    D: Point = [0, 0, -b]
  const A1: Point = [0, h, 0],
    B1: Point = [a, h, 0],
    C1: Point = [a, h, -b],
    D1: Point = [0, h, -b]
  const edges: Segment[] = [
    [A, B],
    [B, C],
    [C, D],
    [D, A],
    [A1, B1],
    [B1, C1],
    [C1, D1],
    [D1, A1],
    [A, A1],
    [B, B1],
    [C, C1],
    [D, D1],
  ]
  const diagonal: Segment = [A, C1]
  const base: Segment = [A, C]
  const height: Segment = [C, C1]
  // Малый квадрат в плоскости ACC₁ обозначает прямой угол при C.
  const p = Math.hypot(a, b)
  const size = Math.min(Math.hypot(p, h) * 0.045, p / 5, h / 5)
  const foot: Point = [a * (1 - size / p), 0, -b * (1 - size / p)]
  const corner: Point = [foot[0], size, foot[2]]
  const rightAngle: Segment[] = [
    [foot, corner],
    [corner, [a, size, -b]],
  ]
  const center: Point = [a / 2, h / 2, -b / 2]
  const points = { A, B, C, D, A1, B1, C1, D1 }
  return { points, edges, center, diagonal, base, height, rightAngle }
}
export type Model = ReturnType<typeof cuboid>

export const colors = {
  edges: '#496789',
  diagonal: '#2058d6',
  base: '#008268',
  height: '#b46013',
  angle: '#075f57',
}
export type Stroke = keyof typeof colors

export function segments(model: Model, layers: Layers) {
  const lines: { segment: Segment; stroke: Stroke }[] = []
  if (layers.edges)
    for (const edge of model.edges) {
      if (layers.projection && edge[0] === model.points.C && edge[1] === model.points.C1) continue
      lines.push({ segment: edge, stroke: 'edges' })
    }
  // AC — один отрезок, даже если включены и основание, и проекция.
  if (layers.base || layers.projection) lines.push({ segment: model.base, stroke: 'base' })
  if (layers.projection) {
    lines.push({ segment: model.height, stroke: 'height' })
    for (const segment of model.rightAngle) lines.push({ segment, stroke: 'angle' })
  }
  if (layers.diagonal) lines.push({ segment: model.diagonal, stroke: 'diagonal' })
  return lines
}
