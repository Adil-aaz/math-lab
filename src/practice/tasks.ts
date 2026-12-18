import { rootTask } from '../roots/model'
import { courseTask } from '../course/bank'
import { probeById } from '../diagnostics/bank'
import { question } from '../quadratics/questions'
export const formats = {
  single: 'Один ответ',
  context: 'Общий контекст',
  multiple: 'Несколько ответов',
  matching: 'Соответствие',
}
export type Task = {
  id: string
  topic: string
  format: keyof typeof formats
  prompt: string
  expression?: string
  choices: string[]
  rows?: string[]
  solution: number[]
  hint: string
  explanation: string
}
export const context =
  'В первом ряду амфитеатра 12 мест. В каждом следующем ряду на 3 места больше, чем в предыдущем. Всего в амфитеатре 10 рядов.'
function rowTask(
  id: string,
  prompt: string,
  choices: number[],
  answer: number,
  hint: string,
  explanation: string,
): Task {
  return {
    id,
    topic: 'progressions',
    format: 'context',
    prompt,
    choices: choices.map(String),
    solution: [choices.indexOf(answer)],
    hint,
    explanation,
  }
}
// Авторский набор v1. Порядок вариантов и ключи закреплены за версией задания.
export const tasks: Task[] = [
  {
    id: 'roots',
    topic: 'radicals',
    format: 'single',
    prompt: 'Упростите выражение',
    expression: '√72 − √8',
    choices: ['2√2', '4√2', '6√2', '8'],
    solution: [1],
    hint: 'Выделите под каждым корнем наибольший множитель, который является полным квадратом.',
    explanation:
      '72 = 36 · 2, а 8 = 4 · 2. Выносим множители из-под корней и получаем 6√2 − 2√2 = 4√2.',
  },
  rowTask(
    'row-four',
    'Сколько мест в четвёртом ряду?',
    [18, 20, 21, 24],
    21,
    'Посчитайте переходы от первого ряда до четвёртого.',
    'До четвёртого ряда три перехода. Получаем 12 + 3 · 3 = 21 место.',
  ),
  rowTask(
    'row-last',
    'Сколько мест в последнем ряду?',
    [36, 39, 42, 45],
    39,
    'У арифметической прогрессии aₙ = a₁ + (n − 1)d.',
    'От первого ряда до десятого девять переходов. Поэтому 12 + 9 · 3 = 39 мест.',
  ),
  rowTask(
    'row-number',
    'В каком по счёту ряду 30 мест?',
    [5, 6, 7, 8],
    7,
    'Найдите число прибавлений по 3 места и учтите первый ряд.',
    'Разница составляет 30 − 12 = 18 мест. Это 6 переходов. Номер ряда равен 1 + 6 = 7.',
  ),
  rowTask(
    'row-five-sum',
    'Сколько всего мест в первых пяти рядах?',
    [90, 95, 100, 105],
    90,
    'Выпишите числа мест в пяти рядах и сложите их.',
    '12 + 15 + 18 + 21 + 24 = 90 мест.',
  ),
  rowTask(
    'row-total',
    'Сколько всего мест в амфитеатре?',
    [240, 245, 250, 255],
    255,
    'Составьте пары из первого и последнего рядов, второго и предпоследнего и так далее.',
    'В последнем ряду 12 + 9 · 3 = 39 мест. В каждой из пяти пар по 12 + 39 = 51 месту. Всего 5 · 51 = 255 мест.',
  ),
  {
    id: 'interval',
    topic: 'single-inequalities',
    format: 'multiple',
    prompt: 'Какие числа удовлетворяют неравенству?',
    expression: 'x² < 16',
    choices: ['−5', '−4', '−3', '0', '2', '4'],
    solution: [2, 3, 4],
    hint: 'Сравните модуль каждого числа с 4. Обратите внимание на строгий знак.',
    explanation:
      'Из x² < 16 следует −4 < x < 4. Внутри интервала лежат −3, 0 и 2. Оба конца исключены.',
  },
  {
    id: 'powers-match',
    topic: 'powers',
    format: 'matching',
    prompt: 'Сопоставьте каждое выражение с его значением',
    rows: ['2⁻²', '2⁰', '2³'],
    choices: ['0', '1', '¼', '8'],
    solution: [2, 1, 3],
    hint: 'Отрицательная степень означает обратную величину. Ненулевое число в нулевой степени равно единице.',
    explanation: '2⁻² = 1 / (2 · 2) = ¼. По определению 2⁰ = 1. Третья степень даёт 2 · 2 · 2 = 8.',
  },
]
export const taskById = (id: string) =>
  tasks.find((q) => q.id === id) ?? question(id) ?? probeById(id) ?? courseTask(id) ?? rootTask(id)
export function complete(q: Task, answer: number[]) {
  if (!answer.length || answer.some((n) => !Number.isInteger(n) || n < 0 || n >= q.choices.length))
    return false
  if (q.rows) return answer.length === q.rows.length
  return q.format === 'multiple' ? new Set(answer).size === answer.length : answer.length === 1
}
export function correct(q: Task, answer: number[]) {
  return (
    complete(q, answer) &&
    answer.length === q.solution.length &&
    q.solution.every((n, i) => (q.rows ? answer[i] === n : answer.includes(n)))
  )
}
export function describe(q: Task, answer: number[]) {
  return answer.map((n, i) => (q.rows ? q.rows[i] + ' → ' : '') + q.choices[n]).join(', ')
}
