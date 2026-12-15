import { probes } from '../../src/diagnostics/bank'
import { questions } from '../../src/quadratics/questions'
import { tasks } from '../../src/practice/tasks'
import { it, expect } from 'vitest'
import {
  exercises,
  lessons,
  levels,
  exercise,
  scheduled,
  variant,
  nextReview,
} from '../../src/course/bank'
import { emptyEnt, submit, type Ent } from '../../src/progress/ent'
import { initialProgress } from '../../src/progress/types'
import { parseBackup, fullText } from '../../src/progress/backup/backup'
import { correct, taskById } from '../../src/practice/tasks'
import { delay } from '../../src/quadratics/schedule'

const skills = lessons.flatMap((u) => u.skills)
it('Отдельные навыки во всех 18 темах, включая темы 09–11 и 13', () => {
  expect(lessons.map((u) => u.skills.length)).toEqual([
    2, 2, 2, 2, 2, 2, 2, 2, 4, 7, 5, 2, 4, 2, 3, 2, 2, 2,
  ])
  expect(new Set(skills.map((s) => s.id)).size).toBe(49)
  expect(exercises).toHaveLength(637)
  expect(new Set(exercises.map((q) => q.id)).size).toBe(637)
  for (const s of skills)
    for (const level of levels) {
      const variants = exercises.filter((q) => q.skill === s && q.level === level)
      const examples = [variant(s, 'B', 'example'), variant(s, 'C', 'deep')]
      expect(new Set([...variants, ...examples].map((q) => q.expression)).size, s.id + level).toBe(
        variants.length + 2,
      )
      expect(
        new Set(variants.map((q) => q.solution.map((i) => q.choices[i]).join())).size,
        s.id + level,
      ).toBeGreaterThan(1)
    }
})
it('Каждый ключ принимается, а ответ с одним изменением отклоняется', () => {
  for (const q of exercises) {
    expect(taskById(q.id)).toBe(q)
    expect(q.steps.length).toBeGreaterThanOrEqual(2)
    expect(q.choices.length).toBeGreaterThanOrEqual(3)
    expect(q.choices.length).toBeLessThanOrEqual(6)
    expect(q.choices.length).toEqual(new Set(q.choices).size)
    expect(JSON.stringify(q)).not.toMatch(/undefined|NaN/)
    expect(correct(q, q.solution)).toBe(true)
    const wrong = [...q.solution]
    wrong[0] = q.choices.findIndex((_, i) => !q.solution.includes(i))
    expect(correct(q, wrong)).toBe(false)
  }
})
// Контрольные ответы при параметре 5 рассчитаны отдельно от генераторов.
const keys: Record<string, string[]> = {
  surd: ['5√3', '6', '5'],
  values: ['65', '17.5', '10'],
  indices: ['6', '128', '3'],
  fractional: ['5', '25', '25'],
  circle: ['5', '-4', '5'],
  identity: ['5', '−1/5', '25'],
  factor: ['10', '2000', 'x − 5|x + 5'],
  cancel: ['125', '12', '10'],
  linear: ['5', '10', '5'],
  fraction: ['5', '10', '6'],
  'trig-eq': ['35°|155°', '10', '17.5'],
  'root-eq': ['24', '12', '5'],
  'exp-eq': ['5', '5', '5'],
  'log-eq': ['243', '13', '32'],
  'linear-pair': ['(5; 1)', '(10; 5)', '(5; 6)'],
  'nonlinear-pair': ['5', '26', '(6; 5)'],
  'trig-pair': ['5', '145', '215'],
  'root-pair': ['(25; 5)', '(12.5; 12.5)', '(5; 5)'],
  'exp-pair': ['(5; 32)', '(5; 32)', '(5; 1)'],
  'log-pair': ['(32; 5)', '(16; 2)', '(32; 2)'],
  'line-sign': ['x > 7', 'x ≤ -5', '[-4; 6)'],
  'quad-sign': ['[-5; 5]', '(1; 5)', '[3; 7]'],
  'ratio-sign': ['x > 5', '[-1; 5)', '(1; 7]'],
  'trig-sign': ['(5; 185)', '[25; 145]', '(17.5; 77.5)'],
  'sqrt-sign': ['[0; 25]', '[5; 14)', '[-20; 5)'],
  'exp-sign': ['x > 5', 'x ≤ -5', '(0; 5)'],
  'log-sign': ['(0; 32)', '(5; 14]', '(-5; -1]'],
  lines: ['(1; 5]', '[5; 8)', '[5; 7.5)'],
  ratios: ['(1; 5)', '[0; 5]', '(1; 5]'],
  curves: ['[0; 5)', '(-8; -5]', '(4; 5]'],
  exponents: ['(0; 5]', '[1; 5]', '[-1; 5)'],
  logs: ['[1; 5)', '(3; 32]', '(5; 8)'],
  arithmetic: ['25', '5', '125'],
  geometric: ['40', '55', '75'],
  derivative: ['10', '5', '-24'],
  integral: ['5x²', '28', '14.5'],
  model: ['5', '50', '50'],
  motion: ['5', '19', '26'],
  angles: ['85', '65', '15'],
  'circle-plane': ['7', '4|5|6', '20'],
  length: ['25', '150', '10'],
  dot2: ['8', '7', '-10'],
  move2: ['-5', '5', '(5; −1)|(1; 5)'],
  poly: ['7', '6', '15'],
  section: ['30', '25', '300'],
  diagonal: ['75', '35', '25'],
  volume: ['25', '50', '35'],
  dot3: ['8', '15', '7'],
  move3: ['-5', '9', '11'],
}
it('147 контрольных ответов A/B/C на все 49 групп', () => {
  for (const s of skills)
    expect(
      levels.map((l) => s.generate[l](5).answers.join('|')),
      s.id,
    ).toEqual(keys[s.id])
})
it('Перенос результатов и срок повтора после самостоятельных задач', () => {
  let ent: Ent = emptyEnt
  const unit = lessons[9]!,
    s = unit.skills[1]!
  for (const q of exercises.filter((q) => q.stage !== 'review')) {
    ent = submit(
      ent,
      {
        task: q.id,
        answer: q.solution,
        hint: q.stage === 'train',
        startedAt: new Date().toISOString(),
      },
      false,
    )
  }
  const time = scheduled(s, ent.attempts)!
  expect(time).toBe(
    Date.parse(ent.attempts.find((a) => a.task === exercise(s, 'control', 'C').id)!.submittedAt) +
      delay,
  )
  expect(
    scheduled(
      s,
      ent.attempts.filter((a) => a.task !== exercise(s, 'control', 'B').id),
    ),
  ).toBeUndefined()
  expect(nextReview(unit, ent.attempts, time)?.stage).toBe('review')
  expect(parseBackup(fullText(initialProgress, ent))).toMatchObject({ version: 3, ent })
})

it('Условия занятий и разборов не повторяют старые упражнения, диагностику и друг друга', () => {
  const used = new Set([...probes, ...questions, ...tasks].map((t) => t.expression))
  const examples = skills.flatMap((s) => [variant(s, 'B', 'example'), variant(s, 'C', 'deep')])
  for (const q of [...exercises, ...examples]) {
    expect(used.has(q.expression), q.expression).toBe(false)
    used.add(q.expression)
  }
})
