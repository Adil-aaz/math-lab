import type { Task } from '../practice/tasks'
export const baseRoot = '/lesson/square-root'
export const rootTitle = 'Квадратный корень: что это и как его понимать?'
export const stages = [
  'square',
  'area',
  'meaning',
  'between',
  'notation',
  'product',
  'sum',
  'examples',
  'practice-side',
  'practice-product',
  'check-area',
  'check-sum',
  'finish',
] as const
export type Stage = (typeof stages)[number]
export const stagePath = (stage: Stage) => baseRoot + '/' + stage
export const stageNames = [
  'Квадрат числа',
  'Площадь и сторона',
  'Что означает корень',
  'Между целыми числами',
  'Как читать запись',
  'Корень произведения',
  'Корень суммы',
  'Разбор примеров',
  'Практика со стороной',
  'Практика с произведением',
  'Задача о плитке',
  'Сравнение длин',
  'Итоги урока',
]
export type RootQuestion = Task & { stage: Stage; guided: boolean; feedback: string[] }
function task(
  stage: Stage,
  guided: boolean,
  prompt: string,
  choices: string[],
  solution: number,
  hint: string,
  explanation: string,
  feedback: string[],
): RootQuestion {
  return {
    id: 'root-v1-' + stage,
    stage,
    guided,
    topic: 'radicals',
    format: 'single',
    prompt,
    choices,
    solution: [solution],
    hint,
    explanation,
    feedback,
  }
}
export const rootTasks = [
  task(
    'practice-side',
    true,
    'Площадь квадрата 36 см². Какова длина стороны?',
    ['6 см', '18 см', '−6 см'],
    0,
    'Подберите положительное число, которое при умножении на себя даёт 36.',
    '6 × 6 = 36. Длина стороны равна 6 см.',
    [
      '',
      'Деление площади пополам даёт 18. Проверьте сторону умножением на себя. 18 × 18 = 324.',
      'Квадрат числа −6 равен 36, но длина стороны положительна. Возьмите положительное значение.',
    ],
  ),
  task(
    'practice-product',
    true,
    'Как точно записать √45 с меньшим числом под корнем?',
    ['9√5', '3√5', '3 + √5'],
    1,
    'Найдите полный квадрат среди множителей 45.',
    '45 = 9 × 5. Поэтому √45 = √9 × √5 = 3√5. Проверка в квадрате даёт 9 × 5 = 45.',
    [
      'Из множителя 9 нужно извлечь корень. Если оставить 9 снаружи, квадрат результата будет 81 × 5.',
      '',
      'Здесь 9 и 5 перемножаются. После извлечения корней действие остаётся умножением.',
    ],
  ),
  task(
    'check-area',
    false,
    'Квадратная плитка занимает 50 см². Между какими целыми числами лежит длина её стороны в сантиметрах?',
    ['6 и 7', '7 и 8', '24 и 25'],
    1,
    '',
    '7² = 49, 8² = 64. Площадь 50 лежит между ними, значит сторона больше 7 и меньше 8.',
    [
      'Даже квадрат со стороной 7 занимает только 49 см². Для площади 50 нужна чуть большая сторона.',
      '',
      'Половина площади не даёт длину. Уже 24 × 24 = 576, что гораздо больше 50.',
    ],
  ),
  task(
    'check-sum',
    false,
    'Два квадрата занимают 9 и 16 м². Третий квадрат занимает столько же, сколько первые два вместе. Какова длина его стороны?',
    ['7 м', '25 м', '5 м'],
    2,
    '',
    'Сложите площади. 9 + 16 = 25 м². Сторона нового квадрата равна 5 м, потому что 5 × 5 = 25.',
    [
      '7 получается при сложении сторон 3 и 4. Квадрат со стороной 7 занял бы 49 м². В условии складываются площади.',
      '25 — площадь в квадратных метрах. Чтобы перейти к длине в метрах, найдите положительное число, квадрат которого равен 25.',
      '',
    ],
  ),
]
export const rootTask = (id: string) => rootTasks.find((q) => q.id === id)
export const nextStage = (stage: Stage) => stages[stages.indexOf(stage) + 1]
export function squareReading(area: number) {
  const side = Math.sqrt(area)
  const low = Math.floor(side)
  return {
    side,
    low,
    exact: low * low === area,
    display: side.toLocaleString('ru-RU', { maximumFractionDigits: 3 }),
  }
}
