import { courseTask, exercisePath, stages as phases } from '../course/bank'
import { probeById, surveyPath } from '../diagnostics/bank'
import { reasons, type SkipReason } from '../progress/ent'
import { base, question, stages } from '../quadratics/questions'
import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router'
import {
  ArrowRight,
  ArrowLeft,
  Lightbulb,
  History,
  Check,
  ChevronRight,
  NotebookPen,
} from 'lucide-react'
import { catalog, numberLabel, topicPath } from '../curriculum/ent'
import { edition2026 } from '../curriculum/ent/2026'
import { useProgress } from '../progress/useProgress'
import type { Attempt, Draft } from '../progress/ent'
import { repository, RevisionConflict } from '../progress/database/repository'
import { tasks, formats, context, complete, describe, taskById, type Task } from './tasks'
import s from './practice.module.css'

const labels = { correct: 'Верно', incorrect: 'Есть ошибка', skipped: 'Пропущено' }
const path = (task: Task) =>
  courseTask(task.id)
    ? exercisePath(courseTask(task.id)!)
    : probeById(task.id)
      ? surveyPath + '/' + task.id
      : question(task.id)
        ? base + '/' + task.id
        : '/practice/' + task.id
const topics = catalog(edition2026)
const topicFor = (q: Task) => topics.find((t) => t.topic.id === q.topic)!.topic
const time = (a: Attempt) =>
  Math.max(0, Math.round((Date.parse(a.submittedAt) - Date.parse(a.startedAt)) / 1000))
export function Result({ q, a }: { q: Task; a: Attempt }) {
  const missing = q.solution.filter((n) => !a.answer.includes(n))
  const extra = a.answer.filter((n) => !q.solution.includes(n))
  return (
    <div className={s.review}>
      <strong data-result={a.result}>{labels[a.result]}</strong>
      {a.result !== 'skipped' && <p>Ваш ответ — {describe(q, a.answer)}</p>}
      {q.rows ? (
        q.rows.map((row, i) => (
          <p key={row}>
            {row} → {q.choices[q.solution[i]!]} ·{' '}
            {a.result === 'skipped'
              ? 'пропуск'
              : a.answer[i] === q.solution[i]
                ? 'верная пара'
                : 'выбрано ' + q.choices[a.answer[i]!]}
          </p>
        ))
      ) : (
        <>
          {a.result !== 'correct' && <p>Правильный ответ — {describe(q, q.solution)}</p>}
          {q.format === 'multiple' && a.result === 'incorrect' && (
            <>
              {extra.length > 0 && <p>Лишний выбор — {describe(q, extra)}</p>}
              {missing.length > 0 && <p>Не выбрано — {describe(q, missing)}</p>}
            </>
          )}
        </>
      )}
      <h3>Разбор</h3>
      <p>{q.explanation}</p>
    </div>
  )
}
export function RecordLine({ a }: { a: Attempt }) {
  return (
    <div className={s.line}>
      <strong data-result={a.result}>{labels[a.result]}</strong>
      {a.skipReason && <span>{reasons[a.skipReason]}</span>}
      <span>
        Попытка {a.number}
        {a.number > 1 ? ' · повтор после разбора' : ''} ·{' '}
        {a.hint ? 'с подсказкой' : 'без подсказки'}
      </span>
      <span>
        {new Date(a.submittedAt).toLocaleString('ru-RU')} · {time(a)} с
      </span>
    </div>
  )
}
function Journal() {
  const { ent } = useProgress()
  const [limit, setLimit] = useState(30)
  return (
    <div className="page stack">
      <div className="spread">
        <h1>Журнал практики</h1>
        <Link className="text-link" to="/practice">
          <ArrowLeft size={16} />К примерам
        </Link>
      </div>
      <p>
        Здесь сохраняются ответы и пропуски. Время считается от начала работы до отправки, включая
        перерывы. Эти примеры не дают оценки готовности к ЕНТ.
      </p>
      {ent.notes.length > 0 && (
        <section className="panel pad stack">
          <h2>Заметки по темам</h2>
          {ent.notes.map((n) => (
            <Link
              className={s.note}
              key={n.topic}
              to={'/program/' + n.edition + '/topic/' + n.topic}
            >
              <b>{topics.find((t) => t.topic.id === n.topic)?.topic.title}</b>
              <p>{n.note}</p>
            </Link>
          ))}
        </section>
      )}
      <h2>История попыток · {ent.attempts.length}</h2>
      {!ent.attempts.length && (
        <p>Когда вы ответите на вопрос или пропустите его, здесь появится запись.</p>
      )}
      <div className={'panel ' + s.log}>
        {ent.attempts
          .slice(-limit)
          .reverse()
          .map((a) => {
            const q = taskById(a.task)!
            const lesson = question(q.id)
            const probe = probeById(q.id)
            const item = courseTask(q.id)
            return (
              <details key={a.id}>
                <summary>
                  <span>
                    {item && (
                      <span className="eyebrow">
                        {item.skill.name} · {phases[item.stage]} · {item.level}
                        <br />
                      </span>
                    )}
                    {probe && (
                      <span className="eyebrow">
                        Диагностика · Тема {numberLabel(probe.number)} · {probe.skill}
                        <br />
                      </span>
                    )}
                    {lesson && (
                      <span className="eyebrow">
                        {stages[lesson.phase]} · {lesson.level}
                        {lesson.follow ? ' · дополнительный вопрос' : ''}
                        <br />
                      </span>
                    )}
                    {q.prompt} {q.expression}
                  </span>
                  <RecordLine a={a} />
                </summary>
                {q.format === 'context' && <p>{context}</p>}
                <Result a={a} q={q} />
                <Link className="text-link" to={path(q)}>
                  К примеру <ArrowRight size={16} />
                </Link>
              </details>
            )
          })}
      </div>
      {ent.attempts.length > limit && (
        <button className="secondary" onClick={() => setLimit(limit + 30)}>
          Показать предыдущие попытки
        </button>
      )}
    </div>
  )
}

export function Choices({
  q,
  answer,
  change,
  busy,
}: {
  q: Task
  answer: number[]
  change: (a: number[]) => void
  busy: boolean
}) {
  if (q.rows)
    return (
      <div className={s.pairs}>
        {q.rows.map((row, i) => (
          <label key={row}>
            <span>{row}</span>
            <select
              disabled={busy}
              aria-label={row}
              value={answer[i] ?? -1}
              onChange={(e) =>
                change(
                  q.rows!.map((_, j) => (j === i ? Number(e.target.value) : (answer[j] ?? -1))),
                )
              }
            >
              <option value={-1}>Выберите значение</option>
              {q.choices.map((c, j) => (
                <option key={c} value={j}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    )
  const multi = q.format === 'multiple'
  return (
    <fieldset className={s.choices} disabled={busy}>
      <legend>{multi ? 'Выберите все подходящие варианты' : 'Выберите один вариант'}</legend>
      {q.choices.map((c, i) => (
        <label key={c}>
          <input
            name="answer"
            type={multi ? 'checkbox' : 'radio'}
            checked={answer.includes(i)}
            onChange={(e) =>
              change(
                multi ? (e.target.checked ? [...answer, i] : answer.filter((x) => x !== i)) : [i],
              )
            }
          />
          <span>{String.fromCharCode(65 + i)}</span>
          {c}
        </label>
      ))}
    </fieldset>
  )
}
export function useAttempt(q: Task) {
  const { ent, revision } = useProgress()
  const [start] = useState(() => new Date().toISOString())
  const [pending, setPending] = useState<number>()
  const [error, setError] = useState('')
  const busy = pending === revision
  const attempts = ent.attempts.filter((a) => a.task === q.id)
  const open = ent.drafts.find((d) => d.task === q.id)
  const result = open ? undefined : attempts.at(-1)
  const draft: Draft = open ?? { task: q.id, startedAt: start, hint: false, answer: [] }
  async function act(action: 'draft' | 'answer' | 'skip', value = draft, reason?: SkipReason) {
    if (busy) return
    setPending(revision)
    setError('')
    try {
      if (action === 'draft') await repository.draft(value, revision)
      else await repository.submit(value, action === 'skip', revision, reason)
    } catch (e) {
      setPending(undefined)
      setError(
        e instanceof RevisionConflict
          ? 'Записи изменились. Проверьте выбор и повторите действие.'
          : 'Не удалось сохранить действие. Проверьте свободное место.',
      )
    }
  }
  return { busy, error, draft, attempts, result, act }
}
function Example({ q }: { q: Task }) {
  const navigate = useNavigate()
  const { ent } = useProgress()
  const { busy, error, draft, attempts, result, act } = useAttempt(q)
  const index = tasks.indexOf(q),
    next = tasks[index + 1],
    topic = topicFor(q)
  return (
    <div className={s.shell}>
      <aside className={s.rail}>
        <h2>Форматы ответов</h2>
        <p className="muted">8 авторских примеров</p>
        <nav aria-label="Проверочные примеры">
          {tasks.map((t, i) => {
            const last = ent.attempts.filter((a) => a.task === t.id).at(-1)
            return (
              <Link key={t.id} to={path(t)} aria-current={q === t ? 'page' : undefined}>
                <span className="number">{numberLabel(i + 1)}</span>
                <span>
                  {t.format === 'context' ? 'Контекст · ' + i + ' из 5' : formats[t.format]}
                </span>
                {ent.drafts.some((d) => d.task === t.id) ? (
                  <NotebookPen aria-label="В работе" size={16} />
                ) : last ? (
                  <span data-result={last.result} aria-label={labels[last.result]}>
                    {last.result === 'correct' ? (
                      <Check size={17} />
                    ) : last.result === 'skipped' ? (
                      '–'
                    ) : (
                      '×'
                    )}
                  </span>
                ) : null}
              </Link>
            )
          })}
        </nav>
      </aside>
      <div className={s.center}>
        <header className="spread">
          <h1>Практика</h1>
          <Link className="text-link" to="/practice/journal">
            <History size={17} />
            Журнал практики
          </Link>
        </header>
        <select
          aria-label="Выбрать пример"
          className={s.mobile}
          value={q.id}
          onChange={(e) => navigate('/practice/' + e.target.value)}
        >
          {tasks.map((t, i) => (
            <option key={t.id} value={t.id}>
              {numberLabel(i + 1)} ·{' '}
              {t.format === 'context' ? 'Контекст ' + i + ' из 5' : formats[t.format]}
            </option>
          ))}
        </select>
        <article className="panel">
          <div className={'spread ' + s.bar}>
            <strong>{formats[q.format]}</strong>
            <span className="number">{numberLabel(index + 1)} / 08</span>
          </div>
          {q.format === 'context' && (
            <section className={s.context}>
              <h3>Амфитеатр · вопрос {index} из 5</h3>
              <p>{context}</p>
            </section>
          )}
          <div className={s.work}>
            <div className="eyebrow">
              Попытка {result ? result.number : attempts.length + 1} ·{' '}
              {(result ?? draft).hint ? 'с подсказкой' : 'без подсказки'}
            </div>
            <h2>{q.prompt}</h2>
            {q.expression && <div className={s.math}>{q.expression}</div>}
            {result ? (
              <Result q={q} a={result} />
            ) : (
              <>
                <Choices
                  busy={busy}
                  q={q}
                  answer={draft.answer}
                  change={(answer) => void act('draft', { ...draft, answer })}
                />
                {draft.hint ? (
                  <p className={s.hint}>{q.hint}</p>
                ) : (
                  <button
                    className="text-link"
                    disabled={busy}
                    onClick={() => void act('draft', { ...draft, hint: true })}
                  >
                    <Lightbulb size={17} />
                    Подсказка
                  </button>
                )}
              </>
            )}
            {error && <p role="alert">{error}</p>}
          </div>
          <div className={'spread ' + s.actions}>
            {result ? (
              <>
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() =>
                    void act('draft', {
                      task: q.id,
                      answer: [],
                      startedAt: new Date().toISOString(),
                      hint: false,
                    })
                  }
                >
                  Ещё раз
                </button>
                <Link className="primary" to={next ? path(next) : '/practice/journal'}>
                  {next ? 'Дальше' : 'К журналу'} <ArrowRight size={16} />
                </Link>
              </>
            ) : (
              <>
                <button className="secondary" disabled={busy} onClick={() => void act('skip')}>
                  Пропустить
                </button>
                <button
                  className="primary"
                  disabled={busy || !complete(q, draft.answer)}
                  onClick={() => void act('answer')}
                >
                  Проверить
                </button>
              </>
            )}
          </div>
        </article>
        <p className="muted">
          Авторские примеры MATH LAB для знакомства с форматами. Баллы ЕНТ и уровень освоения темы
          не рассчитываются.
        </p>
      </div>
      <aside className={s.side}>
        <h2>Тема {numberLabel(topic.number)}</h2>
        <Link className="text-link" to={topicPath(edition2026, topic)}>
          {topic.title}
          <ChevronRight size={16} />
        </Link>
        <h2>Занятие · Тема 05</h2>
        <Link className="text-link" to={base}>
          Квадратные уравнения
          <ChevronRight size={16} />
        </Link>
        <h2>Мои попытки</h2>
        {!attempts.length ? (
          <p>
            Ответ или пропуск появится здесь после отправки. Использование подсказки тоже
            сохранится.
          </p>
        ) : (
          attempts
            .slice(-10)
            .reverse()
            .map((a) => (
              <div key={a.id}>
                <RecordLine a={a} />
                {a.answer.length > 0 && <p>{describe(q, a.answer)}</p>}
              </div>
            ))
        )}
        {attempts.length > 10 && (
          <Link className="text-link" to="/practice/journal">
            Весь журнал
          </Link>
        )}{' '}
      </aside>
    </div>
  )
}
export function Practice() {
  const { id } = useParams()
  if (id === 'journal') return <Journal />
  const q = id ? tasks.find((t) => t.id === id) : tasks[0]
  return q ? (
    <Example q={q} key={q.id} />
  ) : (
    <div className="fallback">
      <h1>Пример не найден</h1>
      <Link to="/practice">К практике</Link>
    </div>
  )
}
