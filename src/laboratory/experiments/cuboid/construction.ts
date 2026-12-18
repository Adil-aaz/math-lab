import type { Model } from './geometry'
import { format, measure, result, type Dimensions } from './mathematics'

// h — высота в первой лаборатории. В конструкторе третье измерение обозначаем c.
export const start: Dimensions = { a: 6, b: 4, h: 3 }
export const target: Dimensions = { a: 4, b: 4, h: 7 }
export const axes = [
  ['a', 'Длина', 'a'],
  ['b', 'Ширина', 'b'],
  ['h', 'Высота', 'c'],
] as const

export function calculate(dims: Dimensions) {
  const m = measure(dims)
  const { a, b, h } = m
  return { ...m, volume: a * b * h, surface: 2 * (a * b + a * h + b * h) }
}
export type Readings = ReturnType<typeof calculate>
export const quantities = ['volume', 'surface', 'd'] as const
export type Quantity = (typeof quantities)[number]

export function formulas(m: Readings) {
  const [a, b, c] = [format(m.a), format(m.b), format(m.h)]
  return {
    volume: {
      title: 'Объём',
      symbol: 'V',
      unit: 'см³',
      formula: 'V = a × b × c',
      worked: 'V = ' + format(m.a * m.b) + ' × ' + c + ' = ' + format(m.volume) + ' см³',
      substitution: a + ' × ' + b + ' × ' + c,
      answer: '= ' + format(m.volume),
      why:
        'Площадь одного слоя равна ' +
        a +
        ' × ' +
        b +
        ' = ' +
        format(m.a * m.b) +
        ' см². Сколько таких слоёв толщиной 1 см поместится внутри, показывает высота. Умножаем площадь на ' +
        c +
        ' см.',
    },
    surface: {
      title: 'Площадь поверхности',
      symbol: 'S',
      unit: 'см²',
      formula: 'S = 2(ab + ac + bc)',
      worked:
        'S = 2 × (' +
        [m.a * m.b, m.a * m.h, m.b * m.h].map(format).join(' + ') +
        ') = ' +
        format(m.surface) +
        ' см²',
      substitution: '2 × (' + a + ' × ' + b + ' + ' + a + ' × ' + c + ' + ' + b + ' × ' + c + ')',
      answer: '= ' + format(m.surface),
      why:
        'У коробки три пары равных граней. Площади основания, передней и правой граней равны ' +
        [m.a * m.b, m.a * m.h, m.b * m.h].map(format).join(', ') +
        ' см². Складываем их и удваиваем. Запись ab означает a × b.',
    },
    d: {
      title: 'Диагональ',
      symbol: 'd',
      unit: 'см',
      formula: 'd = √(a² + b² + c²)',
      worked:
        'd = √(' +
        format(m.p2) +
        ' + ' +
        format(m.h * m.h) +
        ') = √' +
        format(m.d2) +
        ' ' +
        result(m.d) +
        ' см',
      substitution: '√(' + a + '² + ' + b + '² + ' + c + '²)',
      answer: result(m.d),
      why:
        'На основании p = AC. По теореме Пифагора p² = a² + b² = ' +
        format(m.p2) +
        '. Высота CC₁ перпендикулярна AC. В треугольнике ACC₁ получаем d² = ' +
        format(m.p2) +
        ' + ' +
        c +
        '² = ' +
        format(m.d2) +
        '. Извлекаем квадратный корень, чтобы получить длину.',
    },
  }
}

// Порядок граней совпадает с материалами BoxGeometry (+X, −X, +Y, −Y, +Z, −Z).
export const faces = [
  ['B', 'C', 'C1', 'B1'],
  ['A', 'D', 'D1', 'A1'],
  ['A1', 'B1', 'C1', 'D1'],
  ['A', 'B', 'C', 'D'],
  ['A', 'B', 'B1', 'A1'],
  ['D', 'C', 'C1', 'D1'],
] as const
export const faceNames = ['Правая', 'Левая', 'Верхняя', 'Нижняя', 'Передняя', 'Задняя']
export const vertexName = (name: string) => name.replace('1', '₁')
export type Selection = { kind: 'face' | 'edge' | 'vertex'; index: number }
export type Inspector = { selected: Selection; select: (selection: Selection) => void }
export const firstFace: Selection = { kind: 'face', index: 4 }
export const accent = '#c55a06'

export function elements(model: Model, { a, b, h }: Dimensions) {
  const vertices = Object.values(model.points)
  const names = Object.keys(model.points).map(vertexName)
  const edges = model.edges.map(
    ([u, v]) => names[vertices.indexOf(u)]! + names[vertices.indexOf(v)]!,
  )
  return {
    face: faces.map((keys, i) => {
      const [x, y] = i < 2 ? [b, h] : i < 4 ? [a, b] : [a, h]
      return {
        name: 'Грань ' + keys.map(vertexName).join(''),
        label: faceNames[i] + ' грань',
        detail: format(x) + ' × ' + format(y) + ' = ' + format(x * y) + ' см²',
      }
    }),
    edge: edges.map((name, i) => {
      const [key, , symbol] = axes[i >= 8 ? 2 : i % 2]!
      return {
        name: 'Ребро ' + name,
        label: 'Длина ребра',
        detail: symbol + ' = ' + format({ a, b, h }[key]) + ' см',
      }
    }),
    vertex: vertices.map((v, i) => ({
      name: 'Вершина ' + names[i],
      label: 'Встречаются три ребра',
      detail: edges.filter((_, j) => model.edges[j]!.includes(v)).join(', '),
    })),
  }
}

export type Answers = Record<Quantity, string>
export function check(dims: Dimensions, answers: Answers) {
  const m = calculate(target)
  const sizes = axes
    .filter(([key]) => dims[key] !== target[key])
    .map(([key, , symbol]) => symbol + ' = ' + format(target[key]))
  if (sizes.length)
    return {
      correct: false,
      errors: ['Сначала исправьте размеры модели. По условию ' + sizes.join(', ') + ' см.'],
    }
  const errors: string[] = []
  const items = formulas(m)
  for (const key of quantities) {
    const raw = answers[key].trim()
    const n = Number(raw.replace(',', '.'))
    const title = items[key].title
    if (!/^\d+(?:[.,]\d+)?$/.test(raw) || !Number.isFinite(n) || n <= 0) {
      errors.push(title + ' — введите положительное число без единицы измерения.')
      continue
    }
    // Сравниваем десятичные записи без округления лишних знаков при переводе в Number.
    const canonical = raw
      .replace(',', '.')
      .replace(/^0+(?=\d)/, '')
      .replace(/(\.\d*?)0+$/, '$1')
      .replace(/\.$/, '')
    if (canonical === String(m[key])) continue
    if (key === 'volume')
      errors.push(
        n === m.a * m.b
          ? 'Вы нашли только площадь основания. Учитывайте и высоту коробки.'
          : n === m.surface
            ? 'Вместо объёма указана площадь поверхности. Объём измеряет пространство внутри.'
            : 'Для объёма умножьте площадь основания на высоту.',
      )
    if (key === 'surface')
      errors.push(
        n === m.surface / 2
          ? 'Учтена лишь половина поверхности. У каждой грани есть равная противоположная.'
          : n === 2 * (m.a + m.b) * m.h
            ? 'Посчитаны только боковые грани. Добавьте оба основания.'
            : 'Для площади поверхности сложите площади всех шести граней.',
      )
    if (key === 'd')
      errors.push(
        n === m.d2
          ? 'Вы нашли квадрат диагонали. Извлеките из него корень.'
          : n === m.a + m.b + m.h
            ? 'Сумма трёх рёбер даёт путь по поверхности. Диагональ проходит внутри.'
            : 'Проверьте, что под корнем стоят квадраты всех трёх размеров.',
      )
  }
  return { correct: !errors.length, errors }
}
