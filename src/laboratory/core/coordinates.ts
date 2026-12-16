import type { Point } from '../types'
// В учебной системе ось z направлена вверх. Поворот сохраняет длины и ориентацию.
export const world = ([x, y, z]: Point): Point => [x, z, -y]
export const origin: Point = [0, 0, 0]
export const colors = { u: '#2459d3', v: '#008268', angle: '#b55a04', axis: '#647996' }
export function scale([x, y, z]: Point, k: number): Point {
  return [k * x, k * y, k * z]
}
export const coordinates = (point: Point) => '(' + point.join('; ') + ')'
export function coordinateLimits(max: number) {
  return { min: -max, max, step: 1 }
}
export function parseCoordinate(text: string, max: number) {
  const input = text.trim().replace('−', '-')
  if (!/^[+-]?[0-9]$/.test(input) || Math.abs(Number(input)) > max) return null
  return Number(input) || 0
}
