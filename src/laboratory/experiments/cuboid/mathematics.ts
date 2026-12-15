export type Dimensions = { a: number; b: number; h: number }

export const limits = { min: 1, max: 20, step: 0.5 }
export const initial: Dimensions = { a: 3, b: 4, h: 6 }
export const example: Dimensions = { a: 3, b: 4, h: 12 }

export function isLength(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    value >= limits.min &&
    value <= limits.max &&
    Number.isInteger(value / limits.step)
  )
}

export function parseLength(text: string) {
  if (!/^\d+(?:[.,](?:0|5)0*)?$/.test(text.trim())) return null
  const n = Number(text.replace(',', '.'))
  return isLength(n) ? n : null
}

export function measure({ a, b, h }: Dimensions) {
  if (![a, b, h].every(isLength)) throw new RangeError('Проверьте размеры параллелепипеда')
  const p2 = a * a + b * b
  const d2 = p2 + h * h
  return { a, b, h, p2, d2, p: Math.sqrt(p2), d: Math.sqrt(d2) }
}
export type Measures = ReturnType<typeof measure>

const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3, useGrouping: false })
export const format = (value: number) => decimal.format(value)
export const result = (value: number) => (Number.isInteger(value * 2) ? '= ' : '≈ ') + format(value)
