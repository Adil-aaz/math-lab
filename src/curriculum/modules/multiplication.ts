import type { LearningModule } from '../types'
import { dictionary } from '../terminology/dictionary'

export const multiplication: LearningModule = {
  id: 'multiplication',
  subject: 'Арифметика',
  title: dictionary.multiplication,
  verification: 'UNVERIFIED',
  lessons: [
    {
      id: 'counting',
      title: 'Числа и счёт',
      objective: 'Научиться пересчитывать предметы по одному и объединять их в равные группы.',
      terms: ['number'],
    },
    {
      id: 'addition',
      title: 'Сложение',
      objective:
        'Разобраться, как соединить две группы предметов и записать сумму одинаковых слагаемых.',
      terms: ['number', 'addition'],
    },
    {
      id: 'introduction',
      title: 'Знакомство с умножением',
      objective: 'Понять, как записать сумму одинаковых слагаемых с помощью знака умножения.',
      terms: ['addition', 'multiplication'],
    },
    {
      id: 'arrays',
      title: 'Прямоугольные массивы',
      objective:
        'Научиться различать строки и столбцы, считать предметы в строке и находить общее количество предметов в прямоугольнике.',
      terms: ['multiplication', 'factor', 'product'],
    },
    {
      id: 'notation',
      title: 'Запись умножения',
      objective:
        'Научиться читать выражения со знаками × и ·, определять размер группы и число групп по записи.',
      terms: ['multiplication', 'factor', 'product'],
    },
    {
      id: 'properties',
      title: 'Свойства умножения',
      objective:
        'Понять, что происходит при умножении на ноль, на единицу и при перестановке множителей.',
      terms: ['factor', 'product'],
    },
    {
      id: 'tables',
      title: 'Таблица умножения',
      objective:
        'Замечать закономерности в таблице и находить неизвестные произведения с помощью знакомых примеров.',
      terms: ['multiplication', 'addition', 'product'],
    },
    {
      id: 'applications',
      title: 'Умножение в жизни',
      objective:
        'Находить одинаковые группы в бытовых задачах и рассчитывать количество предметов или стоимость покупки.',
      terms: ['multiplication', 'product'],
    },
    {
      id: 'practice',
      title: 'Самостоятельная практика',
      objective: 'Самостоятельно выбирать способ решения, выполнять вычисления и проверять ответы.',
      terms: ['factor', 'product'],
    },
    {
      id: 'assessment',
      title: 'Итоговая проверка',
      objective:
        'Проверить, насколько уверенно вы объясняете смысл умножения, считаете и решаете новые задачи.',
      terms: ['addition', 'multiplication', 'factor', 'product'],
    },
  ],
}
