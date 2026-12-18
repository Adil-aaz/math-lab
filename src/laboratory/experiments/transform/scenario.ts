import type { Question } from '../../components/SelfCheck'
import { initial, type Settings } from './mathematics'

export const questions: Question<Settings>[] = [
  {
    prompt: 'Точку A(2; −3; 4) отразили относительно плоскости Oxz. Какая точка получилась?',
    options: ['(2; 3; 4)', '(2; −3; −4)', '(−2; 3; −4)'],
    answer: 0,
    reason: 'Ось y перпендикулярна Oxz. Меняется только знак второй координаты.',
    dimensions: { ...initial, plane: 'Oxz', a: [2, -3, 4] },
  },
  {
    prompt: 'Точка A(1; 3; 2) симметрична A′ относительно C(3; 1; 0). Найдите x′.',
    options: ['−1', '2', '5', '7'],
    answer: 2,
    reason: 'Центр C лежит посередине AA′. Поэтому x′ = 2 · 3 − 1 = 5.',
    dimensions: { ...initial, kind: 'center', a: [1, 3, 2], center: [3, 1, 0] },
  },
  {
    prompt:
      'Точку A(1; 3; 2) отразили в Oxy и перенесли на v = (3; −1; 3). Чему равна сумма координат результата?',
    options: ['3', '7', '9', '11'],
    answer: 1,
    reason:
      'После отражения получаем B(1; 3; −2). Прибавляем v и получаем A′(4; 2; 1). Сумма равна 7.',
    dimensions: { ...initial, kind: 'chain', a: [1, 3, 2], vector: [3, -1, 3] },
  },
]
