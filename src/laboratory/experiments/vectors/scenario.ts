import type { Question } from '../../components/SelfCheck'
import { initial, type Pair } from './mathematics'

export const questions: Question<Pair>[] = [
  {
    prompt: 'Чему равна длина вектора u = (−2; 1; 2)?',
    options: ['1', '3', '5', '9'],
    answer: 1,
    reason: 'Сумма квадратов координат равна 4 + 1 + 4 = 9. Длина равна √9 = 3.',
    dimensions: { u: [-2, 1, 2], v: [0, 3, 3] },
  },
  {
    prompt: 'При каком k векторы u = (−3; 0; 3) и v = (0; 3; k) перпендикулярны?',
    options: ['−3', '0', '3'],
    answer: 1,
    reason: 'Скалярное произведение равно 3k. Чтобы получить прямой угол, приравняйте 3k к нулю.',
    dimensions: { u: initial.u, v: [0, 3, 0] },
  },
  {
    prompt: 'Какой угол образуют u = (−3; 0; 3) и v = (0; 3; −3)?',
    options: ['60°', '90°', '120°', '180°'],
    answer: 2,
    reason:
      'Скалярное произведение равно −9. Произведение длин равно 18, поэтому cos α = −1/2 и α = 120°.',
    dimensions: { u: initial.u, v: [0, 3, -3] },
  },
]
