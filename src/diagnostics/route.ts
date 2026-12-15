import {
  courseTask,
  exercisePath,
  exercise,
  lessons,
  nextReview,
  skillPath,
  lessonPath,
} from '../course/bank'
import { dueText, reviewAt } from '../quadratics/schedule'
import { base, group, question, stages, type Question } from '../quadratics/questions'
import type { Ent, Attempt } from '../progress/ent'
import { sets, probePath, surveyPath, type Probe, type SetOfProbes } from './bank'

export const topicPage = (id: string) => surveyPath + '/topic/' + id
export function evidence(ent: Ent) {
  const first = new Map<string, Attempt>()
  for (const a of ent.attempts) if (a.number === 1) first.set(a.task, a)
  const answers = sets.map((s) => first.get(s.main.id))
  const skipped = answers.filter((a) => a?.result === 'skipped').length
  const count = answers.filter(Boolean).length
  const next =
    sets.find((s) => ent.drafts.some((d) => d.task === s.main.id) && !first.has(s.main.id)) ??
    sets.find((s) => !first.has(s.main.id))
  return { first, skipped, count, next, answered: count - skipped }
}
export function status(a?: Attempt) {
  if (!a) return 'Нет ответа'
  if (a.result === 'skipped') return 'Пропуск'
  return (a.result === 'correct' ? 'Верно' : 'Ошибка') + (a.hint ? ' с подсказкой' : '')
}
function decision(title: string, why: string, to: string, action: string, rank: number) {
  return { title, why, to, action, rank }
}
export function suggest(set: SetOfProbes, first: Map<string, Attempt>) {
  const { main, pairs } = set
  const attempt = first.get(main.id)
  const compare = pairs[0]![1]!
  const second = first.get(compare.id)
  const steps = pairs.slice(1)
  const ask = (q: Probe, title: string, why: string, rank = 3) =>
    decision(title, why, probePath(q), 'Открыть вопрос', rank)
  const wrong = (q: Probe) => first.get(q.id)?.result === 'incorrect' && !first.get(q.id)?.hint
  const practiced = steps.flat().some((q) => first.has(q.id))
  // Сравниваем разные задания. Повтор уже разобранного вопроса не даёт нового свидетельства.
  const sequence = [...first.keys()]
  for (const pair of steps) {
    const [one, two] = pair as [Probe, Probe]
    if (wrong(one) && wrong(two)) {
      // Новое условие после двух ошибок даёт ещё одно наблюдение, но не подтверждает освоение.
      if (
        second?.result === 'correct' &&
        !second.hint &&
        pair.every((q) => sequence.indexOf(q.id) < sequence.indexOf(compare.id))
      )
        continue
      const signs = one.topic === 'algebraic' && one.part === 2
      if (!signs && !second)
        return decision(
          'Повторить навык',
          'Две ошибки без подсказки в разных заданиях на навык «' +
            one.skill +
            '». Сравните разборы в разделе «Все навыки» и попробуйте задачу целиком.',
          probePath(compare),
          'К новой задаче',
          0,
        )
      return decision(
        'Повторить навык',
        'Две ошибки без подсказки в разных заданиях на навык «' +
          one.skill +
          '». ' +
          (signs
            ? 'В теме 02 разберите знак перед квадратом и вернитесь к уравнению.'
            : 'Сравните решения по шагам, затем вернитесь к теме.'),
        signs ? topicPage('powers') + '?from=algebraic' : probePath(one),
        signs ? 'К степеням' : 'Сравнить с разбором',
        0,
      )
    }
  }
  for (const pair of steps) {
    const error = pair.find(wrong)
    const another = pair.find((q) => !first.has(q.id))
    if (error && another)
      return ask(
        another,
        'Проверить ещё раз',
        'Одна ошибка в шаге «' + error.skill + '». Нужен другой пример на тот же навык.',
        2,
      )
  }
  if (!attempt && !practiced && !second)
    return ask(main, 'Недостаточно данных', 'Начните с обзорного вопроса по этой теме.', 6)
  if (!second && attempt?.result === 'skipped')
    return ask(
      compare,
      'Недостаточно данных',
      'Обзорный вопрос пропущен. Попробуйте другое условие без ограничения времени.',
      3,
    )
  if (!second && attempt?.hint)
    return ask(
      compare,
      'Проверить без помощи',
      'Вы открыли подсказку. Новый пример позволит проверить тот же навык самостоятельно.',
      2,
    )
  if (!second && attempt?.result === 'correct' && !practiced)
    return ask(
      compare,
      'Изменить условие',
      'На первый вопрос вы ответили верно без подсказки. Проверьте метод на новых данных.',
      4,
    )
  for (const pair of pairs) {
    const unused = pair.find((q) => !first.has(q.id))
    if (unused && pair.some((q) => first.get(q.id)?.result === 'skipped'))
      return ask(
        unused,
        'Недостаточно данных',
        'Один вопрос пропущен. Попробуйте другой пример без ограничения времени.',
      )
  }
  const missing = pairs.find((pair) => pair.every((q) => first.get(q.id)?.result === 'skipped'))
  if (missing)
    return decision(
      'Недостаточно данных',
      'Оба вопроса на навык «' +
        missing[0]!.skill +
        '» пропущены. В разборе выберите «Ещё раз», чтобы потренироваться без таймера. Для независимой проверки понадобятся новые задания.',
      probePath(missing[0]!),
      'К разбору',
      3,
    )
  if (!attempt) return ask(main, 'Вернуться к задаче', 'Теперь попробуйте обзорный вопрос целиком.')
  if (attempt.result === 'correct' && !attempt.hint && second?.result === 'correct' && !practiced)
    return decision(
      'Перейти к следующему шагу',
      'Два варианта решены самостоятельно. ' +
        (main.topic === 'algebraic'
          ? 'Попробуйте решить уравнение целиком на занятии.'
          : 'Проверьте, как вы выполняете отдельные шаги. Для вывода обо всей теме нужны и другие задачи.'),
      main.topic === 'algebraic' ? base : probePath(steps[0]![0]!),
      main.topic === 'algebraic' ? 'К занятию' : 'К проверке',
      5,
    )
  const next = steps.map((pair) => pair[0]!).find((q) => !first.has(q.id))
  if (next) {
    if (wrong(main) || wrong(compare))
      return ask(
        next,
        'Уточнить шаг',
        'В обзорной задаче есть ошибка. Причина пока неизвестна. Отдельно проверим «' +
          next.skill +
          '».',
        2,
      )
    return ask(
      next,
      'Проверить навык',
      'Проверьте отдельно «' + next.skill + '». Результат одного задания не описывает всю тему.',
      4,
    )
  }
  if (!second)
    return ask(
      compare,
      'Вернуться к задаче',
      'Вы уже пробовали отдельные шаги. Теперь соедините их в новом примере без помощи.',
    )
  const unused = steps.flat().find((q) => !first.has(q.id))
  if (unused)
    return ask(
      unused,
      'Закрепить навык',
      'Попробуйте другой вопрос по навыку «' + unused.skill + '». Это не итоговая оценка.',
      5,
    )
  const mixed = pairs.some((pair) => pair.some(wrong))
  return decision(
    'Сопоставить ответы',
    mixed
      ? 'Результаты различаются. Посмотрите первые ответы и разбор ошибок.'
      : 'Вопросы пройдены. Для вывода о владении темой нужны новые задачи и проверка спустя время.',
    '/practice/journal',
    'К журналу',
    7,
  )
}
function quadraticStep(ent: Ent, first: Map<string, Attempt>, now: number) {
  const due = reviewAt(ent.attempts)
  const latest = ent.attempts.filter((a) => question(a.task)).at(-1)
  const draft = ent.drafts.map((d) => question(d.task)).find((q) => q !== undefined)
  if (!latest && !draft) return
  const completed = new Set(ent.attempts.filter((a) => a.result !== 'skipped').map((a) => a.task))
  const pending = (q: Question) => !completed.has(q.id)
  const score = (phase: 'control' | 'review') => {
    const list = group(phase)
    const right = list.filter((q) => first.get(q.id)?.result === 'correct').length
    return stages[phase] + ' · ' + right + ' из ' + list.length
  }
  if (due !== undefined && now >= due) {
    const remaining = group('review').filter(pending)
    if (remaining.length)
      return decision(
        'Пора повторить',
        'Квадратные уравнения. Прошло 72 часа. Осталось заданий — ' + remaining.length + '.',
        base + '/review',
        'К повторению',
        1,
      )
    return decision(
      'Итоги занятия',
      'Квадратные уравнения. Верно с первой попытки. ' +
        score('control') +
        '. ' +
        score('review') +
        '.',
      base + '/summary',
      'Посмотреть итоги',
      5,
    )
  }
  if (draft && draft.phase !== 'review')
    return decision(
      'Продолжить занятие',
      'Квадратные уравнения. Сохранён черновик задания «' + draft.skill + '».',
      base + '/' + draft.id,
      'К черновику',
      3,
    )
  if (due !== undefined)
    return decision(
      'Повторение запланировано',
      'Квадратные уравнения. Верно с первой попытки. ' +
        score('control') +
        '. Новые задачи откроются ' +
        dueText(due) +
        '.',
      base + '/review',
      'К результатам',
      5,
    )
  if (!latest) return
  const last = question(latest.task)!
  const next = group(last.phase).find(pending)
  const step = next?.id ?? (last.phase === 'entry' ? 'formula' : 'control')
  return decision(
    'Продолжить занятие',
    'Квадратные уравнения. ' +
      stages[last.phase] +
      ' · «' +
      last.skill +
      '» — ' +
      status(latest).toLowerCase() +
      '.',
    base + '/' + step,
    'К занятию',
    3,
  )
}

export function buildRoute(ent: Ent, now = Date.now()) {
  const { first } = evidence(ent)
  const quadratic = quadraticStep(ent, first, now)
  const rows = sets.flatMap((set) => {
    const id = set.topic.id
    const focus = ent.route?.focus === id
    const started = set.pairs
      .flat()
      .some((q) => first.has(q.id) || ent.drafts.some((d) => d.task === q.id))
    const unit = lessons.find((u) => u.topic.id === id)!
    const dueExercise = nextReview(unit, ent.attempts, now)
    const work = ent.attempts.filter(
      (a) => a.topic === id && (courseTask(a.task) || question(a.task)),
    )
    const last = work.at(-1)
    const task = last && courseTask(last.task)
    const lesson = id === 'algebraic' ? quadratic : undefined
    const later = ent.route?.later.includes(id) ?? false
    if (!started && !focus && !lesson && !later && !dueExercise && !task) return []
    let suggestion = suggest(set, first)
    if (task && last && suggestion.rank > 0) {
      const repair = exercise(task.skill, 'repair', task.level)
      const fresh = !first.has(repair.id)
      const error = last.result === 'incorrect'
      suggestion = error
        ? decision(
            'Разобрать ошибку',
            'Последняя попытка по навыку «' +
              task.skill.name +
              '» была с ошибкой. ' +
              (fresh ? 'Попробуйте другой пример после разбора.' : 'Сравните решение с примерами.'),
            fresh ? exercisePath(repair) : skillPath(id, task.skill),
            fresh ? 'Новая задача' : 'К объяснению',
            2,
          )
        : decision(
            'Продолжить занятие',
            'Вы работали над навыком «' +
              task.skill.name +
              '». В плане видны первые ответы и оставшиеся проверки.',
            skillPath(id, task.skill),
            'К занятию',
            4,
          )
    } else if (suggestion.rank === 7)
      suggestion = decision('Выбрать занятие', suggestion.why, lessonPath(id), 'К занятиям', 5)
    if (dueExercise && suggestion.rank > 0)
      suggestion = decision(
        'Пора повторить',
        'После самостоятельной работы прошло 72 часа. Проверьте навык «' +
          dueExercise.skill.name +
          '» на новых данных.',
        exercisePath(dueExercise),
        'К повторению',
        1,
      )
    else if (lesson && suggestion.rank > 0 && (!task || lesson.rank === 1)) suggestion = lesson
    return [
      { set, focus, later, ...suggestion, otherLesson: lesson !== suggestion ? lesson : undefined },
    ]
  })
  return rows.sort(
    (a, b) =>
      Number(a.later) - Number(b.later) ||
      Number(b.focus) - Number(a.focus) ||
      a.rank - b.rank ||
      a.set.topic.number - b.set.topic.number,
  )
}
