import { colors, coordinates, origin, scale } from '../../core/coordinates'
import { drawing } from '../../core/drawing'
import type { Point } from '../../types'
import { measure, limits, type Pair } from './mathematics'
import type { ExperimentPlan } from '../../components/Investigation'

export const operations = { angle: 'Угол', sum: 'Сложение', difference: 'Вычитание' }
export type Mode = keyof typeof operations
function plus(a: Point, b: Point): Point {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
export function combine(pair: Pair, mode: Exclude<Mode, 'angle'>, start: Point = origin) {
  if (start.some((n) => !Number.isInteger(n) || Math.abs(n) > limits.max))
    throw new RangeError('Недопустимое начало')
  const { u, v } = measure(pair)
  const minus = mode === 'difference'
  const w = plus(u, minus ? scale(v, -1) : v)
  const length = Math.hypot(...w)
  const unit = length ? scale(w, 1 / length) : null
  const U = plus(start, u),
    V = plus(start, v),
    W = plus(start, w)
  const sign = minus ? '−' : '+'
  const model = drawing(
    'Схема векторов · u ' + sign + ' v = ' + coordinates(w),
    [
      ['P', start, '#263854'],
      ['u', U, colors.u],
      ['v', V, colors.v],
      ['w', W, '#ae4a05'],
    ],
    [
      { segment: [start, U], color: colors.u, arrow: true },
      { segment: [start, V], color: colors.v, arrow: true },
      { segment: [U, W], color: colors.v, arrow: true, thin: true },
      { segment: [start, W], color: '#c3540b', arrow: true },
    ],
  )
  return { w, length, unit, model, sign, start, end: W }
}
export type Combination = ReturnType<typeof combine>

const demo: Pair = { u: [3, 1, 0], v: [-1, 1, 1] }
const example: Pair = { u: [2, 1, 3], v: [1, -1, 1] }
const problem: Pair = { u: [-1, 2, 0], v: [3, -1, 0] }
const solved = combine(problem, 'difference')
export function vectorPlan(
  pair: Pair,
  mode: Mode,
  load: (p: Pair, action: Mode) => void,
): ExperimentPlan {
  return {
    explore:
      'Измените координаты u и v. Переключитесь с угла на сложение и вычитание. Сдвиньте общую начальную точку P и проследите за оранжевым вектором w.',
    question: 'Если сложить два противоположных вектора одной длины, что останется?',
    choices: ['Вектор двойной длины', 'Нулевой вектор', 'Единичный вектор'],
    correct: 1,
    prepare: () => load(demo, 'sum'),
    instruction:
      'В режиме сложения установите u = (3; 1; 0), v = (−3; −1; 0). Сравните начало и конец пути.',
    observed: mode === 'sum' && pair.u.every((n, i) => n === demo.u[i] && n === -pair.v[i]!),
    discovery: 'Второй шаг вернул нас в P. Длина суммы равна 0, направления у неё нет.',
    principle:
      'Перенос стрелки без поворота не меняет её вектор. Чтобы сложить векторы, приложите начало v к концу u. Итоговый сдвиг по каждой оси складывается из двух шагов. При вычитании второй шаг направлен в противоположную сторону.',
    symbols:
      'x, y, z — шаги по трём осям. |w| — длина результата. Чтобы получить направление ненулевого вектора, разделите каждую координату на длину.',
    example: {
      prompt: 'Вычтем v = (1; −1; 1) из u = (2; 1; 3).',
      load: () => load(example, 'difference'),
      steps: [
        'Меняем знаки второй стрелки. −v = (−1; 1; −1).',
        'По осям получаем (2 − 1; 1 − (−1); 3 − 1) = (1; 2; 2).',
        'Длина равна √(1 + 4 + 4) = 3. Направление задаёт единичный вектор (1/3; 2/3; 2/3).',
      ],
    },
    task: {
      prompt: 'Даны u = (−1; 2; 0) и v = (3; −1; 0). Вычислите w = u − v и его длину.',
      fields: [
        ...solved.w.map((answer, i) => ({
          label: 'w по оси ' + 'xyz'[i],
          answer,
          error: [
            'Начните с −1 и вычтите 3.',
            'Вычитание отрицательного числа увеличивает координату.',
            'Обе стрелки лежат в плоскости Oxy.',
          ][i]!,
        })),
        {
          label: 'Длина |w|',
          answer: solved.length,
          error: 'Сложите квадраты координат разности и извлеките корень.',
        },
      ],
      solution: 'w = (−1 − 3; 2 − (−1); 0) = (−4; 3; 0). Длина равна √(16 + 9) = 5.',
      load: () => load(problem, 'difference'),
    },
  }
}
