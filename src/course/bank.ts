import { catalog } from '../curriculum/ent'
import { edition2026 } from '../curriculum/ent/2026'
import type { Task } from '../practice/tasks'
import type { Attempt } from '../progress/ent'
import { delay } from '../quadratics/schedule'
import { numbers } from './numbers'
import { equations } from './equations'
import { inequalities } from './inequalities'
import { analysis } from './analysis'
import { geometry } from './geometry'
import type { Skill } from './model'

const groups: Record<string, Skill[]> = {
  ...numbers,
  ...equations,
  ...inequalities,
  ...analysis,
  ...geometry,
}
export const lessons = catalog(edition2026).map(({ topic }) => ({
  topic,
  skills: groups[topic.id]!,
}))
export type Unit = (typeof lessons)[number]
export const levels = ['A', 'B', 'C'] as const
export type Level = (typeof levels)[number]
export const stages = {
  entry: 'Входная проверка',
  train: 'Тренировка',
  control: 'Самостоятельная работа',
  repair: 'После разбора',
  review: 'Через 3 дня',
}
type Stage = keyof typeof stages
export type Exercise = Task & { skill: Skill; stage: Stage; level: Level; steps: string[] }
export const lessonPath = (topic: string) => '/lesson/course/' + topic
export const skillPath = (topic: string, skill: Skill) => lessonPath(topic) + '/' + skill.id
export const exercisePath = (q: Exercise) =>
  skillPath(q.topic, q.skill) + '/' + q.stage + '-' + q.level

// Порядок вариантов и числовые параметры входят в версию 1. Не менять для опубликованных ключей.
function seed(key: string) {
  let hash = 2166136261
  for (const c of key) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619)
  return hash >>> 0
}
function shuffled<T>(items: T[], key: string) {
  return items
    .map((item, i) => ({ item, order: seed(key + '/' + i + '/choice') }))
    .sort((a, b) => a.order - b.order)
    .map((t) => t.item)
}
const slots = ['entry', 'train', 'control', 'review', 'repair', 'example', 'deep'] as const
function decimalText(text: string) {
  return text.replace(/(\d)\.(?=\d)/g, '$1,')
}

export function variant(s: Skill, level: Level, slot: (typeof slots)[number]) {
  // Разводим условия разных уровней и уже опубликованных вопросов диагностики.
  const pools: Record<string, number[]> = {
    'exp-eq-A': [3, 4, 10, 6, 7, 8, 9],
    'linear-pair-B': [10, 4, 5, 6, 7, 8, 9],
    'root-eq-C': [10, 4, 5, 6, 7, 8, 9],
    'circle-plane-B': [10, 11, 12, 13, 14, 15, 16],
    'arithmetic-C': [10, 11, 12, 13, 14, 15, 16],
  }
  const pool = pools[s.id + '-' + level] ?? [3, 4, 5, 6, 7, 8, 9]
  const n = shuffled(pool, s.id + level)[slots.indexOf(slot)]!
  // Форматируем после генерации, чтобы сохранить исходный порядок ответов.
  const problem = s.generate[level](n)
  return {
    prompt: decimalText(problem.prompt),
    expression: decimalText(problem.expression),
    answers: problem.answers.map(decimalText),
    distractors: problem.distractors.map(decimalText),
    steps: problem.steps.map(decimalText),
    rows: problem.rows?.map(decimalText),
  }
}
const make = (topic: string, skill: Skill, stage: Stage, level: Level): Exercise => {
  const id = 'course-' + skill.id + '-' + stage + '-' + level
  const q = variant(skill, level, stage)
  const choices = shuffled([...new Set([...q.answers, ...q.distractors])], id)
  const solution = q.answers.map((a) => choices.indexOf(a))
  return {
    id,
    topic,
    skill,
    stage,
    level,
    steps: q.steps,
    expression: q.expression,
    prompt: q.prompt,
    choices,
    solution,
    rows: q.rows,
    format: q.rows ? 'matching' : solution.length > 1 ? 'multiple' : 'single',
    explanation: q.steps.join(' '),
    hint: q.steps[0]!,
  }
}
export const exercises = lessons.flatMap(({ topic, skills }) =>
  skills.flatMap((s) =>
    (Object.keys(stages) as Stage[]).flatMap((stage) =>
      (stage === 'entry' ? (['A'] as const) : levels).map((level) =>
        make(topic.id, s, stage, level),
      ),
    ),
  ),
)
const byId = new Map(exercises.map((q) => [q.id, q]))
export const courseTask = (id: string) => byId.get(id)
export const exercise = (s: Skill, stage: Stage, level: Level = 'A') =>
  byId.get('course-' + s.id + '-' + stage + '-' + level)!
export function scheduled(s: Skill, attempts: Attempt[]) {
  const times = levels.map(
    (l) =>
      attempts.find((a) => a.task === exercise(s, 'control', l).id && a.result !== 'skipped')
        ?.submittedAt,
  )
  if (times.some((t) => !t)) return undefined
  return Math.max(...times.map((t) => Date.parse(t!))) + delay
}
export function nextReview(unit: Unit, attempts: Attempt[], now: number) {
  for (const skill of unit.skills) {
    const due = scheduled(skill, attempts)
    if (due === undefined || due > now) continue
    const q = levels
      .map((l) => exercise(skill, 'review', l))
      .find((t) => !attempts.some((a) => a.task === t.id && a.result !== 'skipped'))
    if (q) return q
  }
}
