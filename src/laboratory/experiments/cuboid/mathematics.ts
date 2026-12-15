import { format, isLength } from '../../length'
export { format, isLength, limits, parseLength } from '../../length'
export type Dimensions = { a: number; b: number; h: number }

export const initial: Dimensions = { a: 3, b: 4, h: 6 }
export const example: Dimensions = { a: 3, b: 4, h: 12 }

export function measure({ a, b, h }: Dimensions) {
  if (![a, b, h].every(isLength)) throw new RangeError('Проверьте размеры параллелепипеда')
  const p2 = a * a + b * b
  const d2 = p2 + h * h
  return { a, b, h, p2, d2, p: Math.sqrt(p2), d: Math.sqrt(d2) }
}
export type Measures = ReturnType<typeof measure>

export const result = (value: number) => (Number.isInteger(value * 2) ? '= ' : '≈ ') + format(value)
