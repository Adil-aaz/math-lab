export type Problem = {
  prompt: string
  expression: string
  answers: string[]
  distractors: string[]
  steps: string[]
  rows?: string[]
}
type Value = string | number
export function ask(
  prompt: string,
  expression: string,
  answer: Value | Value[],
  work: string,
  wrong: Value[] = [],
  rows?: string[],
): Problem {
  const answers = [answer].flat().map(String)
  const options = new Set(wrong.map(String).filter((v) => !answers.includes(v)))
  if (typeof answer === 'number') {
    // Варианты по обе стороны ответа. Его место по величине не должно быть постоянным.
    const salt = Array.from(expression).reduce((v, c) => ((v * 31) ^ c.charCodeAt(0)) >>> 0, 0)
    const shift = salt % 4
    const step = Math.max(1, Math.floor(Math.abs(answer) / 10))
    for (let i = -shift; i < 4 - shift; i++) {
      if (i !== 0 && options.size < 3) options.add(String(answer + i * step))
    }
  }
  return { prompt, expression, answers, distractors: [...options], steps: work.split('|'), rows }
}
export const solve = (expression: string, x: number, steps: string, wrong: number[] = []) =>
  ask('Найдите x', expression, x, steps, wrong)
export const calc = (expression: string, x: number, steps: string, wrong: number[] = []) =>
  ask('Вычислите', expression, x, steps, wrong)
export type Variant = (n: number) => Problem
export function skill(
  id: string,
  name: string,
  formula: string,
  theory: string,
  trap: string,
  a: Variant,
  b: Variant,
  c: Variant,
) {
  return { id, name, formula, theory, trap, generate: { A: a, B: b, C: c } }
}
export type Skill = ReturnType<typeof skill>
export const power = (n: number) =>
  String(n)
    .split('')
    .map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)])
    .join('')
export const range = (lo: number, hi: number, closedLeft = false, closedRight = false) => {
  const span = (l: boolean, r: boolean) => (l ? '[' : '(') + lo + '; ' + hi + (r ? ']' : ')')
  return {
    key: span(closedLeft, closedRight),
    wrong: [
      span(!closedLeft, closedRight),
      (closedLeft ? '[' : '(') + (lo - 1) + '; ' + hi + (closedRight ? ']' : ')'),
      (closedLeft ? '[' : '(') + lo + '; ' + (hi + 1) + (!closedRight ? ']' : ')'),
    ],
  }
}
export function interval(
  expression: string,
  lo: number,
  hi: number,
  steps: string,
  l = false,
  r = false,
) {
  const { key, wrong } = range(lo, hi, l, r)
  return ask('Укажите множество решений', expression, key, steps, wrong)
}
