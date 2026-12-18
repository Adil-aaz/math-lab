import { colors, origin } from '../../core/coordinates'
import { drawing, type Stroke } from '../../core/drawing'
import type { Point } from '../../types'
import { transform, initial, type Settings } from './mathematics'
import type { ExperimentPlan } from '../../components/Investigation'

export const actions = {
  shift: 'Перенос',
  rotate: 'Поворот',
  plane: 'Отражение',
  axis: 'Осевая симметрия',
}
export const axes = { Ox: 'Ox', Oy: 'Oy', Oz: 'Oz' }
export const planes = { Oxy: 'Oxy', Oxz: 'Oxz', Oyz: 'Oyz' }
export type Axis = keyof typeof axes
export type Operation = keyof typeof actions
export type Motion = Pick<Settings, 'plane' | 'vector'> & {
  action: Operation
  axis: Axis
  degrees: number
}
export const preset: Motion = {
  action: 'rotate',
  axis: 'Oz',
  degrees: 90,
  plane: 'Oxy',
  vector: [-3, 2, 1],
}
export const ABC: [Point, Point, Point] = [
  [1, 1, 1],
  [4, 1, 1],
  [1, 4, 5],
]
// Циклический порядок осей задаёт положительное вращение по правилу правой руки.
const indices = { Ox: [1, 2, 0], Oy: [2, 0, 1], Oz: [0, 1, 2] } as const
export function rotate(point: Point, axis: Axis, degrees: number): Point {
  if (!Number.isFinite(degrees) || Math.abs(degrees) > 180) throw new RangeError('Проверьте угол')
  const t = (degrees * Math.PI) / 180
  const clean = (n: number) => (Math.abs(n) < 1e-12 ? 0 : n)
  const [i, j] = indices[axis]
  const result: Point = [...point]
  result[i] = clean(point[i] * Math.cos(t) - point[j] * Math.sin(t))
  result[j] = clean(point[i] * Math.sin(t) + point[j] * Math.cos(t))
  return result
}
function metrics([a, b, c]: Point[]) {
  const delta = (p: Point, q: Point): Point => [q[0] - p[0], q[1] - p[1], q[2] - p[2]]
  const u = delta(a!, b!),
    v = delta(a!, c!)
  const product = u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
  const ab = Math.hypot(...u),
    ac = Math.hypot(...v),
    bc = Math.hypot(...delta(b!, c!))
  const angle = (Math.acos(Math.max(-1, Math.min(1, product / ab / ac))) * 180) / Math.PI
  const area = Math.sqrt(Math.max(0, (ab * ac) ** 2 - product ** 2)) / 2
  return { ab, ac, bc, area, angle }
}
export function figure(m: Motion) {
  const { action, axis, plane, vector } = m
  const angle = action === 'axis' ? 180 : m.degrees
  const after = ABC.map((p) =>
    action === 'rotate' || action === 'axis'
      ? rotate(p, axis, angle)
      : transform({ ...initial, kind: action, plane, vector, a: p }).end,
  )
  const lines: Stroke[] = []
  const marks: [string, Point, string][] = []
  for (const [points, color, prime] of [
    [ABC, colors.u, ''],
    [after, colors.v, '′'],
  ] as const) {
    points.forEach((p, i) => {
      marks.push(['ABC'[i]! + prime, p, color])
      lines.push({ segment: [p, points[(i + 1) % 3]!], color })
    })
  }
  ABC.forEach((p, i) =>
    lines.push({
      segment: [p, after[i]!],
      color: '#b66a17',
      arrow: action === 'shift',
      thin: true,
    }),
  )
  const [i, j, k] = indices[axis]
  if (action === 'rotate' || action === 'axis') {
    const a: Point = [...origin],
      b: Point = [...origin]
    a[k] = -6
    b[k] = 6
    lines.push({ segment: [a, b], color: colors.angle, thin: false })
  }
  const model = drawing(
    'Треугольники ABC и A′B′C′ · ' + actions[action],
    marks,
    lines,
    [
      { vertices: ABC, color: colors.u },
      { vertices: after, color: colors.v },
    ],
    action === 'plane' ? plane : undefined,
  )
  return { after, model, before: metrics(ABC), result: metrics(after), angle, i, j, k }
}
export type Figure = ReturnType<typeof figure>

const problem: Motion = { ...preset, action: 'shift', vector: [-2, 1, 3] }
const answer = figure(problem)
export function figurePlan(m: Motion, visible: boolean, load: (m: Motion) => void): ExperimentPlan {
  return {
    explore:
      'Перейдите к треугольнику ABC. Синий контур — исходная фигура, зелёный — её образ. Сравните перенос, поворот и отражение. Поворот камеры меняет только вид.',
    question: 'Треугольник повернули вокруг Oz на 90°. Что произойдёт с длиной AB?',
    choices: ['Удвоится', 'Останется прежней', 'Станет равной нулю'],
    correct: 1,
    prepare: () => load({ ...preset, degrees: 0 }),
    instruction: 'Поверните треугольник вокруг Oz с 0° до 90°. Сравните AB и A′B′.',
    observed: visible && m.action === 'rotate' && m.axis === 'Oz' && m.degrees === 90,
    discovery:
      'A(1; 1; 1) перешла в A′(−1; 1; 1), B(4; 1; 1) — в B′(−1; 4; 1). Вместо шага на 3 по x получился шаг на 3 по y.',
    principle:
      'При переносе к обеим точкам прибавляют одно и то же, поэтому разность координат не меняется. Отражение меняет знак одной разности, но её квадрат тот же. Поворот сохраняет сумму квадратов. Сохраняются все стороны, а значит, углы и площадь.',
    symbols:
      'Штрих обозначает образ точки. θ — угол поворота. Выберите действие, чтобы увидеть его правило и подстановку для точки A.',
    example: {
      prompt: 'Отразим треугольник в плоскости Oxz.',
      load: () => load({ ...preset, action: 'plane', plane: 'Oxz' }),
      steps: [
        'В плоскости Oxz лежат оси x и z. Перпендикулярна ей ось y.',
        'Меняем знак y. A(1; 1; 1) → A′(1; −1; 1), B(4; 1; 1) → B′(4; −1; 1), C(1; 4; 5) → C′(1; −4; 5).',
        'У C и C′ одинаковое расстояние до плоскости, 4. Длина A′B′ по-прежнему равна 3.',
      ],
    },
    task: {
      prompt:
        'Треугольник с A(1; 1; 1), B(4; 1; 1), C(1; 4; 5) перенесли на вектор (−2; 1; 3). Найдите координаты B′ и длину A′B′.',
      fields: [
        ...answer.after[1]!.map((n, i) => ({
          label: 'B′ по оси ' + 'xyz'[i],
          answer: n,
          error: [
            'Сложите 4 с отрицательным смещением по x.',
            'Координата y выросла на 1.',
            'Смещение по z равно 3. Прибавьте его к исходной координате.',
          ][i]!,
        })),
        {
          label: 'Длина A′B′',
          answer: answer.result.ab,
          error: 'Перенос на один вектор сохраняет расстояние между точками.',
        },
      ],
      solution:
        'B′ = (4 − 2; 1 + 1; 1 + 3) = (2; 2; 4), A′ = (−1; 2; 4). Разность по x равна 3, по остальным осям — 0.',
      load: () => load(problem),
    },
  }
}
