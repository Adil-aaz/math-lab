import type { Term } from './terminology/dictionary'

// Статические справочные листы. Источник примеров — спецификация Math Lab,
// разделы 6–7. Независимая предметная проверка ещё не проводилась.
export const sheets = [
  {
    id: 'places',
    title: 'Разряды числа',
    kk: 'Санның разрядтары',
    description: 'Тысячи, сотни, десятки и единицы в записи числа.',
    caption: 'Разрядный состав',
    explanation: 'В одном десятке 10 единиц, в сотне — 10 десятков, а в тысяче — 10 сотен.',
    detail:
      'В числе 1 245 цифра 4 стоит в разряде десятков. Она обозначает четыре десятка, то есть 40 единиц.',
    terms: ['digit', 'place', 'number'],
  },
  {
    id: 'factors',
    title: 'Запись умножения',
    kk: 'Көбейтудің жазылуы',
    description: 'Названия чисел в записи умножения и обозначения операции.',
    caption: 'Компоненты умножения',
    explanation:
      'Числа, которые перемножают, называют множителями. Результат называют произведением.',
    detail:
      'Знак × и точка · обозначают одно и то же действие. В записи a × b число a берут b раз, если b — натуральное число.',
    terms: ['multiplication', 'factor', 'product'],
  },
  {
    id: 'rules',
    title: 'Свойства умножения',
    kk: 'Көбейтудің қасиеттері',
    description: 'Переместительное, сочетательное и распределительное свойства.',
    caption: 'Основные равенства',
    explanation:
      'Перестановка множителей и изменение порядка их группировки сохраняют произведение.',
    detail:
      'Распределительное свойство позволяет умножить число на каждое слагаемое отдельно и сложить произведения.',
    terms: ['addition', 'factor', 'product'],
  },
] as const satisfies readonly {
  id: string
  title: string
  kk: string
  description: string
  caption: string
  explanation: string
  detail: string
  terms: readonly Term[]
}[]
export type Sheet = (typeof sheets)[number]
export const places = [
  { term: 'thousands', digit: 1, value: '1 000', label: 'Один куб из тысячи единиц' },
  { term: 'hundreds', digit: 2, value: '200', label: 'Две пластины по сто единиц' },
  { term: 'tens', digit: 4, value: '40', label: 'Четыре бруска по десять единиц' },
  { term: 'units', digit: 5, value: '5', label: 'Пять отдельных единиц' },
] as const
