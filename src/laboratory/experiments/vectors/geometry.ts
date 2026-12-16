import type { Point } from '../../types'
import type { Measures } from './mathematics'

// В учебной системе ось z направлена вверх. Поворот сохраняет длины и ориентацию.
export const world = ([x, y, z]: Point): Point => [x, z, -y]
export const origin: Point = [0, 0, 0]
export const colors = { u: '#2459d3', v: '#008268', angle: '#b55a04', axis: '#647996' }
export function scale([x, y, z]: Point, k: number): Point {
  return [k * x, k * y, k * z]
}
function add(a: Point, b: Point): Point {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

// Строим сектор в ортонормированном базисе плоскости u, v.
export function arc(m: Measures): Point[] {
  if (m.angle === null || m.collinear) return []
  const a = world(m.u),
    b = world(m.v)
  const along = scale(a, 1 / Math.sqrt(m.u2))
  const normalPart = add(b, scale(a, -m.dot / m.u2))
  const across = scale(normalPart, 1 / Math.hypot(...normalPart))
  const radius = Math.sqrt(Math.min(m.u2, m.v2)) * 0.36
  if (!m.dot) {
    const p = scale(along, radius * 0.7),
      q = scale(across, radius * 0.7)
    return [p, add(p, q), q]
  }
  const radians = (m.angle * Math.PI) / 180
  return Array.from({ length: 33 }, (_, i) => {
    const t = (radians * i) / 32
    return add(scale(along, radius * Math.cos(t)), scale(across, radius * Math.sin(t)))
  })
}
