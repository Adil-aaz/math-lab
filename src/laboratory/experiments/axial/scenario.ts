import type { Question } from '../../components/SelfCheck'
import type { Settings } from './mathematics'
export const questions: Question<Settings>[] = [
  {
    prompt: 'Радиус цилиндра равен 4, высота равна 3. Чему равна площадь осевого сечения?',
    options: ['12', '16', '24', '48'],
    answer: 2,
    reason: 'Ширина прямоугольника равна диаметру 8. Умножаем на высоту и получаем 8 × 3 = 24.',
    dimensions: { solid: 'cylinder', r: 4, h: 3 },
  },
  {
    prompt: 'Диаметр основания конуса равен 10, высота равна 12. Найдите образующую.',
    options: ['13', '15', '17', '22'],
    answer: 0,
    reason: 'Радиус равен 10 ÷ 2 = 5. По теореме Пифагора ℓ = √(5² + 12²) = 13.',
    dimensions: { solid: 'cone', r: 5, h: 12 },
  },
  {
    prompt: 'Образующая конуса равна 15, радиус равен 9. Какова площадь осевого сечения?',
    options: ['54', '108', '135', '216'],
    answer: 1,
    reason: 'Высота равна √(15² − 9²) = 12. Площадь треугольника равна 18 × 12 ÷ 2 = 108.',
    dimensions: { solid: 'cone', r: 9, h: 12 },
  },
]
