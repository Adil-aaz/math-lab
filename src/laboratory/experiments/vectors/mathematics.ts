import type { Point } from '../../types'
import { format } from '../../length'

export type Pair = { u: Point; v: Point }
export const limits = { min: -5, max: 5, step: 1 }
export const initial: Pair = { u: [-3, 0, 3], v: [0, 3, 3] }
export function parseCoordinate(text: string) {
  const input = text.trim().replace('−', '-')
  if (!/^[+-]?[0-5]$/.test(input)) return null
  return Number(input) || 0
}

function squared([x, y, z]: Point) {
  return x * x + y * y + z * z
}

export function measure({ u, v }: Pair) {
  if ([...u, ...v].some((n) => !Number.isInteger(n) || n < limits.min || n > limits.max))
    throw new RangeError('Нужны целые координаты от −5 до 5')
  const u2 = squared(u),
    v2 = squared(v)
  const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
  const product2 = u2 * v2
  // При целых координатах равенство точно выявляет коллинеарность до извлечения корня.
  const collinear = product2 > 0 && dot * dot === product2
  const cosine = product2 === 0 ? null : dot / Math.sqrt(product2)
  const angle = cosine === null ? null : (Math.acos(cosine) * 180) / Math.PI
  return { u, v, u2, v2, dot, cosine, angle, collinear }
}
export type Measures = ReturnType<typeof measure>
export const coordinates = (point: Point) => '(' + point.join('; ') + ')'
export function relation(m: Measures) {
  if (m.angle === null) return 'Угол не определён'
  if (m.collinear) return m.dot > 0 ? 'Сонаправлены' : 'Противоположно направлены'
  if (!m.dot) return 'Прямой угол'
  return m.dot > 0 ? 'Острый угол' : 'Тупой угол'
}
export function result(n: number) {
  return (Math.abs(n - Number(n.toFixed(3))) < 1e-10 ? '= ' : '≈ ') + format(n)
}
export function angleText(m: Measures) {
  return m.angle === null ? '—' : 'α ' + result(m.angle) + '°'
}
