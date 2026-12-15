import { example, measure } from './mathematics'

// Самопроверка не пишет попытки. Самостоятельная работа остаётся в банке занятия.
const other = { a: 9, b: 12, h: 8 }
const m = measure(other)
export const questions = [
  {
    prompt:
      'У основания стороны 3 и 4. Что произойдёт с длиной проекции AC, если увеличить высоту с 6 до 12?',
    options: ['Удвоится', 'Не изменится', 'Уменьшится'],
    answer: 1,
    reason:
      'Проекция зависит только от основания. AC = √(3² + 4²) = 5 при обеих высотах. Меняется длина AC₁.',
    dimensions: example,
  },
  {
    prompt: 'Найдите длину пространственной диагонали, если a = 9, b = 12, h = 8.',
    options: [m.p, other.b + other.h, m.d, m.p + other.h].map(String),
    answer: 2,
    reason:
      'Сначала найдите проекцию AC = √(9² + 12²) = ' +
      m.p +
      '. Затем AC₁ = √(' +
      m.p +
      '² + 8²) = ' +
      m.d +
      '.',
    dimensions: other,
  },
]
