import { buildRoute, evidence } from '../diagnostics/route'
import { courseTask, exercisePath, lessons, skillPath } from '../course/bank'
import { probeById, probePath, sets } from '../diagnostics/bank'
import { question, base } from '../quadratics/questions'
import { taskById, type Task } from '../practice/tasks'
import type { Ent } from '../progress/ent'
import { baseRoot, rootTask, rootTitle, stagePath, stages, stageNames, nextStage } from './model'

const bookmarkKey = 'math-lab.lesson-position.v1'
const pages = new Map<string, string>(
  lessons.flatMap(({ topic, skills }) =>
    skills.map((skill) => [skillPath(topic.id, skill), skill.name] as const),
  ),
)
for (const stage of stages)
  pages.set(stagePath(stage), rootTitle + ' · ' + stageNames[stages.indexOf(stage)])
export function remember(path: string) {
  const actual = path === baseRoot ? stagePath('square') : path
  if (pages.has(actual))
    try {
      localStorage.setItem(bookmarkKey, JSON.stringify({ path: actual, time: Date.now() }))
    } catch {
      /* Открытие урока возможно и без закладки. */
    }
}
export function clearLessonPosition() {
  try {
    localStorage.removeItem(bookmarkKey)
  } catch {
    /* Закладка доступна только в этом браузере. */
  }
}
export function taskPath(q: Task) {
  const roots = rootTask(q.id)
  if (roots) return stagePath(roots.stage)
  const course = courseTask(q.id)
  if (course) return exercisePath(course)
  const probe = probeById(q.id)
  if (probe) return probePath(probe)
  return question(q.id) ? base + '/' + q.id : '/practice/' + q.id
}
export function resume(ent: Ent) {
  const options: { path: string; title: string; time: number }[] = []
  try {
    const mark = JSON.parse(localStorage.getItem(bookmarkKey) ?? 'null')
    if (mark && pages.has(mark.path) && Number.isFinite(mark.time))
      options.push({ path: mark.path, title: pages.get(mark.path)!, time: mark.time })
  } catch {
    /* При отсутствии закладки используем записи журнала. */
  }
  for (const draft of ent.drafts) {
    const task = taskById(draft.task)
    if (task)
      options.push({ title: task.prompt, path: taskPath(task), time: Date.parse(draft.startedAt) })
  }
  const last = ent.attempts.at(-1)
  if (last) {
    const task = taskById(last.task)
    if (task) {
      const roots = rootTask(task.id)
      let path = taskPath(task)
      let title = task.prompt
      if (roots) {
        path = stagePath(last.result === 'correct' ? nextStage(roots.stage)! : roots.stage)
        title = pages.get(path)!
      } else if (probeById(task.id) || courseTask(task.id) || question(task.id)) {
        const probe = probeById(task.id)
        const ongoing = probe && evidence(ent)
        const route = buildRoute(ent).find((r) => !r.later)
        if (probe && sets.some((set) => set.main.id === probe.id) && ongoing && ongoing.next) {
          path = probePath(ongoing.next.main)
          title = 'Предварительная диагностика'
        } else if (route) {
          path = route.to
          title = route.title + ' · ' + route.set.topic.title
        }
      }
      options.push({ title, path, time: Date.parse(last.submittedAt) })
    }
  }
  const exam = ent.exams?.at(-1)
  if (exam && !exam.ended)
    options.push({
      title: 'Пробный тест',
      path: '/exam/' + exam.id,
      time: Date.parse(exam.started),
    })
  if (!options.length && ent.route?.focus) {
    const route = buildRoute(ent).find((step) => !step.later)
    if (route)
      return { path: route.to, title: route.title + ' · ' + route.set.topic.title, time: 0 }
  }
  return options.sort((a, b) => b.time - a.time)[0]
}
