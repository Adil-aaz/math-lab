export const limits = { min: 1, max: 20, step: 0.5 }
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

const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3, useGrouping: false })
export const format = (value: number) => decimal.format(value)
