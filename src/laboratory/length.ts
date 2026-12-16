export const limits = { min: 1, max: 20, step: 0.5 }
export function inRange(value: unknown, range: typeof limits): value is number {
  return (
    typeof value === 'number' &&
    value >= range.min &&
    value <= range.max &&
    Number.isInteger(value / range.step)
  )
}

export function parseSize(text: string, range: typeof limits) {
  if (!/^\d+(?:[.,](?:0|5)0*)?$/.test(text.trim())) return null
  const n = Number(text.replace(',', '.'))
  return inRange(n, range) ? n : null
}

export const isLength = (value: unknown): value is number => inRange(value, limits)
export const parseLength = (text: string) => parseSize(text, limits)

const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3, useGrouping: false })
export const format = (value: number) => decimal.format(value)

// Сравнение с неокруглённым значением отличает точный результат от приближения.
const precise = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 6, useGrouping: false })
export function value(n: number) {
  const rounded = Number(n.toFixed(n < 0.01 ? 6 : 3))
  return (Math.abs(rounded - n) < 1e-10 ? '= ' : '≈ ') + precise.format(rounded)
}
