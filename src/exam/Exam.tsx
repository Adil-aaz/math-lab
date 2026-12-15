import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router'
import { ArrowLeft, ArrowRight, Flag, Clock3, ChevronRight, History } from 'lucide-react'
import { useProgress } from '../progress/useProgress'
import { repository, RevisionConflict } from '../progress/database/repository'
import { Choices } from '../practice/Practice'
import { formats, describe } from '../practice/tasks'
import { numberLabel as num } from '../curriculum/ent'
import { edition2026 } from '../curriculum/ent/2026'
import { lessonPath } from '../course/bank'
import { getPaper, papers, topics, type PaperId, type ExamQuestion } from './bank'
import {
  clock,
  deadline,
  expired,
  progress,
  results,
  timedOut,
  type Action,
  type Run,
} from './session'
import p from '../practice/practice.module.css'
import s from './exam.module.css'

const date = (iso: string) =>
  new Date(iso).toLocaleString('ru-RU', { dateStyle: 'medium', timeStyle: 'short' })
const path = (run: Run) => '/exam/' + run.id
const caption = { right: 'Верно', wrong: 'Ошибка', partial: 'Ответ не завершён', blank: 'Пропуск' }
const labels = ['Один ответ', 'Общий контекст', 'Выбор ответов', 'Соответствие']
const indexGroups = [
  [0, 25],
  [25, 30],
  [30, 35],
  [35, 40],
] as const
const attemptNo = (runs: Run[], r: Run) =>
  runs.filter((v) => v.paper === r.paper).findIndex((v) => v.id === r.id) + 1
const mode = (r: Run) => (r.timed ? '80 минут' : 'Без таймера')
const notice =
  'Здесь показаны точные совпадения с ключом. Баллы ЕНТ и частичный зачёт не рассчитываются.'
function useSave() {
  const { revision } = useProgress()
  const [pending, setPending] = useState<number>()
  const [error, setError] = useState('')
  const busy = pending === revision
  async function save(action: Action) {
    if (busy) return false
    setPending(revision)
    setError('')
    try {
      await repository.exam(action, revision)
      return true
    } catch (e) {
      setPending(undefined)
      setError(
        e instanceof RevisionConflict
          ? 'Данные изменились в другой вкладке. Проверьте текущий ответ и повторите действие.'
          : 'Не удалось сохранить изменение. Проверьте место в браузере и повторите действие.',
      )
      return false
    }
  }
  return { save, busy, error }
}
type Save = ReturnType<typeof useSave>

function useCountdown(run?: Run) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (!run?.timed || run.ended) return
    const update = () => setNow(Date.now())
    update()
    const tick = setInterval(update, 500)
    window.addEventListener('focus', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(tick)
      window.removeEventListener('focus', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [run?.id, run?.timed, run?.ended])
  return now
}

// Outside the exam page, close a timed paper at its original deadline as well.
export function BackgroundDeadline() {
  const { ent, revision } = useProgress()
  const run = ent.exams?.at(-1)
  const due = run && !run.ended ? deadline(run) : Infinity
  useEffect(() => {
    if (!Number.isFinite(due)) return
    let pending = false
    let timer: number
    function check() {
      clearTimeout(timer)
      if (pending) return
      const left = due - Date.now()
      if (left > 0) {
        timer = window.setTimeout(check, Math.min(left, 2147483647))
        return
      }
      pending = true
      void repository.exam({ type: 'timeout' }, revision).catch(() => {
        pending = false
      })
    }
    check()
    window.addEventListener('focus', check)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('focus', check)
    }
  }, [due, revision])
  return null
}

function Setup({
  runs,
  active,
  store,
  now,
}: {
  runs: Run[]
  active?: Run
  store: Save
  now: number
}) {
  const [paper, select] = useState<PaperId>(
    () => papers.find((p) => !runs.some((r) => r.paper === p.code))?.code ?? '01',
  )
  const [timed, setTimed] = useState(true)
  const navigate = useNavigate()
  const [startId, setStartId] = useState('')
  useEffect(() => {
    if (active && active.id === startId) navigate(path(active))
  }, [active, startId, navigate])
  const tries = runs.filter((r) => r.paper === paper).length
  const finished = runs.filter((r) => r.ended).reverse()
  return (
    <div className={s.page}>
      <div className="spread">
        <h1>Пробный тест</h1>
        <Link className="text-link" to="/program">
          Карта программы <ArrowRight size={16} />
        </Link>
      </div>
      <div className={s.overview}>
        <article className={'panel ' + s.intro}>
          <div className="eyebrow">Профильная математика · 2026</div>
          <h2>{active ? 'Вариант ' + active.paper + ' в работе' : 'Выберите вариант'}</h2>
          {active ? (
            <>
              <p>
                Заполнено {progress(active).count} из 40 ·{' '}
                {active.timed ? 'Осталось ' + clock(deadline(active) - now) : mode(active)}
              </p>
              <Link className="primary" to={path(active)}>
                Продолжить тест <ArrowRight size={16} />
              </Link>
            </>
          ) : (
            <>
              <div className={s.papers}>
                {papers.map((t) => {
                  const seen = runs.some((r) => r.paper === t.code)
                  return (
                    <button
                      type="button"
                      key={t.code}
                      aria-pressed={t.code === paper}
                      onClick={() => select(t.code)}
                      disabled={store.busy}
                    >
                      <b>Вариант {t.code}</b>
                      <small>{seen ? 'Повтор' : 'Новый'}</small>
                    </button>
                  )
                })}
              </div>
              <fieldset className={s.mode}>
                <legend>Время на работу</legend>
                <label>
                  <input
                    type="radio"
                    name="timer"
                    checked={timed}
                    onChange={() => setTimed(true)}
                  />
                  80 минут
                </label>
                <label>
                  <input
                    type="radio"
                    name="timer"
                    checked={!timed}
                    onChange={() => setTimed(false)}
                  />
                  Без таймера
                </label>
              </fieldset>
              <p>
                {timed
                  ? '80 минут — учебный ориентир. Таймер идёт даже при закрытой вкладке. Когда время закончится, приложение сдаст сохранённые ответы.'
                  : 'Решайте в своём темпе. Можно закрыть вкладку и вернуться к работе в том же браузере.'}
              </p>
              {tries > 0 && (
                <p className={s.caution}>
                  В этом варианте те же задания. Попытка № {tries + 1} будет отмечена как повтор.
                </p>
              )}
              <button
                className="primary"
                disabled={store.busy}
                onClick={() => {
                  const id = crypto.randomUUID()
                  setStartId(id)
                  void store.save({ type: 'start', id, paper, timed })
                }}
              >
                Начать тест <ArrowRight size={17} />
              </button>
            </>
          )}
        </article>
        <aside className={'panel ' + s.summary}>
          <h2>40 заданий</h2>
          {edition2026.formats.map((f) => (
            <div key={f.label}>
              <span>{f.label}</span>
              <b className="number">{f.count}</b>
            </div>
          ))}
          <p>Уровни A · 20  B · 12  C · 8</p>
          <p>
            Авторские варианты MATH LAB. Подсказки отключены, разбор доступен после сдачи. {notice}
          </p>
        </aside>
      </div>
      <div className="spread">
        <h2 className="row">
          <History size={19} /> История тестов
        </h2>
        <span className="muted">
          Полностью заполнено — {finished.filter((r) => progress(r).full).length}
        </span>
      </div>
      {!finished.length ? (
        <p>После сдачи здесь появятся ваши результаты.</p>
      ) : (
        <div className={'panel ' + s.history}>
          {finished.map((r) => {
            const stat = results(r)
            return (
              <section key={r.id}>
                <div>
                  <strong>
                    Вариант {r.paper} ·{' '}
                    {attemptNo(runs, r) > 1 ? 'Повтор № ' + attemptNo(runs, r) : 'Первая попытка'}
                  </strong>
                  <p>
                    {date(r.ended!)} · {mode(r)}
                  </p>
                </div>
                <div>
                  <strong>
                    {stat.full ? 'Верно ' + stat.right + ' из 40' : 'Неполная работа'}
                  </strong>
                  <p>
                    {stat.full ? 'Все ответы даны' : 'Заполнено ' + progress(r).count + ' из 40'}
                    {timedOut(r) ? ' · Время истекло' : ''}
                  </p>
                </div>
                {active ? (
                  <span className="muted">Разбор после сдачи</span>
                ) : (
                  <Link className="text-link" to={path(r)}>
                    Результат <ChevronRight size={16} />
                  </Link>
                )}
              </section>
            )
          })}
        </div>
      )}
      <p className="muted">
        Сравнивайте полностью заполненные первые попытки в одинаковом режиме. Рабочая основа —
        спецификация 2026 года. Редакция на 2027 год требует подтверждения.
      </p>
    </div>
  )
}

function Palette({
  run,
  cursor,
  jump,
  busy,
  report,
}: {
  run: Run
  cursor: number
  jump: (i: number) => void
  busy: boolean
  report?: ReturnType<typeof results>
}) {
  const { answered } = progress(run)
  const details = useRef<HTMLDetailsElement>(null)
  const grid = (
    <div className={s.palette}>
      {indexGroups.map(([start, end], i) => (
        <section key={start}>
          <h3>{labels[i]}</h3>
          <div>
            {answered.slice(start, end).map((done, j) => {
              const k = j + start
              const marked = run.flags.includes(k)
              const state = report?.rows[k]?.state
              const label = state
                ? caption[state]
                : done
                  ? 'Ответ дан'
                  : run.answers[k]!.some((v) => v >= 0)
                    ? 'Не завершено'
                    : 'Без ответа'
              return (
                <button
                  type="button"
                  key={k}
                  className="number"
                  disabled={busy}
                  data-state={state ?? (done ? 'filled' : 'blank')}
                  aria-current={cursor === k ? 'step' : undefined}
                  title={label}
                  aria-label={'Задание ' + (k + 1) + ' · ' + label + (marked ? ' · Отмечено' : '')}
                  onClick={() => {
                    jump(k)
                    if (details.current) details.current.open = false
                  }}
                >
                  {num(k + 1)}
                  {marked && <span className={s.dot} aria-hidden="true" />}
                  {(done || state) && (
                    <small>
                      {state ? (state === 'right' ? '✓' : state === 'wrong' ? '×' : '–') : '✓'}
                    </small>
                  )}
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
  return (
    <>
      <aside className={s.rail}>
        <strong>Вариант {run.paper}</strong>
        {grid}
        <p className="muted">
          {report ? '✓ Верно × Ошибка – Пропуск или неполный ответ' : '✓ Ответ дан ◥ Отмечено'}
        </p>
      </aside>
      <details className={s.mobile} ref={details}>
        <summary>Все задания · {progress(run).count} из 40</summary>
        {grid}
      </details>
    </>
  )
}
function Context({ q, run }: { q: ExamQuestion; run: Run }) {
  if (q.format !== 'context') return null
  const { context } = getPaper(run.paper)
  return (
    <section className={p.context}>
      <h3>{context.title} · 26–30</h3>
      <p>{context.text}</p>
    </section>
  )
}
function Problem({ q }: { q: ExamQuestion }) {
  return (
    <>
      <h1>{q.prompt}</h1>
      {q.expression && (
        <div className={q.expression.length > 46 ? s.story : s.math}>{q.expression}</div>
      )}
    </>
  )
}
function Confirm({ run, store, close }: { run: Run; store: Save; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  const count = progress(run).count
  return (
    <dialog
      className={s.confirm}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <h2>Сдать вариант {run.paper}?</h2>
      <p>
        Заполнено {count} из 40. Отмечено для проверки — {run.flags.length}.
      </p>
      {count < 40 && (
        <p className={s.caution}>
          Осталось без полного ответа — {40 - count}. Работа попадёт в историю как неполная.
        </p>
      )}
      <p>После сдачи изменить ответы нельзя. Откроются решения и разбор ошибок.</p>
      {store.error && <p role="alert">{store.error}</p>}
      <div className="row">
        <button className="secondary" disabled={store.busy} onClick={close}>
          Вернуться к тесту
        </button>
        <button
          className="primary"
          disabled={store.busy}
          onClick={() => void store.save({ type: 'finish' })}
        >
          Подтвердить сдачу
        </button>
      </div>
    </dialog>
  )
}
function Test({ run, store, now }: { run: Run; store: Save; now: number }) {
  const [confirm, setConfirm] = useState(false)
  const { cursor } = run
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [cursor])
  const { answered, count } = progress(run)
  const q = getPaper(run.paper).questions[cursor]!
  const a = run.answers[cursor]!
  const flagged = run.flags.includes(cursor)
  const busy = store.busy || expired(run, now)
  const jump = (index: number) => {
    if (!busy) void store.save({ type: 'go', index })
  }
  const remaining = deadline(run) - now
  const nextBlank = Array.from({ length: 40 }, (_, i) => (cursor + 1 + i) % 40).find(
    (i) => !answered[i] && i !== cursor,
  )
  return (
    <div className={s.shell}>
      <Palette run={run} cursor={cursor} jump={jump} busy={busy} />
      <div className={s.center}>
        <div className="spread">
          <Link className="text-link" to="/exam">
            <ArrowLeft size={16} />
            Вариант {run.paper}
          </Link>
          <div className={s.timer} data-low={remaining < 300000}>
            <Clock3 size={17} />{' '}
            {run.timed ? <span role="timer">{clock(remaining)}</span> : 'Без таймера'}
          </div>
          <button className="primary" disabled={busy} onClick={() => setConfirm(true)}>
            Сдать тест
          </button>
        </div>
        <article className="panel">
          <header className={'spread ' + p.bar}>
            <strong>Задание {cursor + 1} из 40</strong>
            <button
              className="text-link"
              disabled={busy}
              aria-pressed={flagged}
              onClick={() => void store.save({ type: 'flag' })}
            >
              <Flag size={16} fill={flagged ? 'currentColor' : 'none'} />
              {flagged ? 'Снять отметку' : 'Отметить'}
            </button>
          </header>
          <Context run={run} q={q} />
          <div className={p.work} key={cursor}>
            <div className="eyebrow">{formats[q.format]}</div>
            <Problem q={q} />
            <Choices
              q={q}
              busy={busy}
              answer={a}
              change={(answer) => void store.save({ type: 'answer', answer })}
            />
            <div className="spread">
              <button
                className="text-link"
                disabled={busy || !a.some((v) => v >= 0)}
                onClick={() => void store.save({ type: 'answer', answer: [] })}
              >
                Сбросить ответ
              </button>
              <small className="muted">
                {store.busy
                  ? 'Сохранение…'
                  : store.error
                    ? 'Ошибка записи'
                    : 'Сохранено в браузере'}
              </small>
            </div>
          </div>
          <div className={'spread ' + p.actions}>
            <button
              className="secondary"
              disabled={!cursor || busy}
              onClick={() => jump(cursor - 1)}
            >
              <ArrowLeft size={16} />
              Назад
            </button>
            {cursor < 39 ? (
              <button className="primary" disabled={busy} onClick={() => jump(cursor + 1)}>
                Дальше <ArrowRight size={16} />
              </button>
            ) : (
              <button className="primary" disabled={busy} onClick={() => setConfirm(true)}>
                К сдаче
              </button>
            )}
          </div>
        </article>
        {expired(run, now) && store.error && (
          <button className="secondary" onClick={() => void store.save({ type: 'timeout' })}>
            Повторить сохранение
          </button>
        )}
      </div>
      <aside className={s.side}>
        <h2>Ход работы</h2>
        <p>Заполнено {count} из 40</p>
        <progress max="40" value={count} aria-label="Заполнено" />
        {nextBlank !== undefined && (
          <button className="text-link" disabled={busy} onClick={() => jump(nextBlank)}>
            К заданию без ответа <ArrowRight size={15} />
          </button>
        )}
        <h2>Проверить перед сдачей</h2>
        {run.flags.length ? (
          <div className="row">
            {run.flags.map((i) => (
              <button className="secondary" disabled={busy} key={i} onClick={() => jump(i)}>
                {num(i + 1)}
              </button>
            ))}
          </div>
        ) : (
          <p>Отметьте флажком задания, к которым хотите вернуться.</p>
        )}
        <h2>Условия</h2>
        <p>
          {run.timed
            ? 'Таймер продолжает идти при выходе из теста. По истечении времени работа сдаётся автоматически.'
            : 'Вы можете продолжить в этом браузере позже.'}{' '}
          Верные ответы откроются после сдачи.
        </p>
      </aside>
      {confirm && !expired(run, now) && (
        <Confirm run={run} store={store} close={() => setConfirm(false)} />
      )}
    </div>
  )
}

function Analysis({ run, index }: { run: Run; index: number }) {
  const { q, state, answer } = results(run).rows[index]!
  const topic = topics.find((t) => t.id === q.topic)!
  const missed = q.solution.filter((v) => !answer.includes(v)),
    extra = answer.filter((v) => !q.solution.includes(v))
  return (
    <article className="panel">
      <header className={'spread ' + p.bar}>
        <strong>
          Задание {index + 1} · {q.level}
        </strong>
        <b className={s.result} data-state={state}>
          {caption[state]}
        </b>
      </header>
      <Context run={run} q={q} />
      <div className={p.work}>
        <Problem q={q} />
        {q.rows ? (
          q.rows.map((row, i) => {
            const selected = answer[i] ?? -1
            const right = q.solution[i]!
            return (
              <section key={row} className={s.pair}>
                <strong>{row}</strong>
                <p>Ваш выбор — {selected < 0 ? 'нет ответа' : q.choices[selected]}</p>
                <p>{selected === right ? 'Верная пара' : 'Верная пара — ' + q.choices[right]}</p>
              </section>
            )
          })
        ) : (
          <div className={s.responses}>
            <p>Ваш ответ — {answer.length ? describe(q, answer) : 'нет ответа'}</p>
            <p>Правильный ответ — {describe(q, q.solution)}</p>
            {q.format === 'multiple' && state === 'wrong' && (
              <>
                {!!extra.length && <p>Лишний выбор — {describe(q, extra)}</p>}
                {!!missed.length && <p>Не выбрано — {describe(q, missed)}</p>}
              </>
            )}
          </div>
        )}
        <div className={p.hint}>
          <h3>Разбор</h3>
          <p>{q.explanation}</p>
        </div>
        <Link to={lessonPath(q.topic)} className="text-link">
          Тема {num(topic.number)} · {topic.title} <ChevronRight size={16} />
        </Link>
      </div>
    </article>
  )
}
function Report({ run, attempt }: { run: Run; attempt: number }) {
  const [index, setIndex] = useState<number>()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  const stat = results(run)
  const trouble = stat.rows.filter((r) => r.state !== 'right')
  const jump = (i?: number) => {
    setIndex(i)
    window.scrollTo(0, 0)
  }
  const next = trouble.find((t) => t.index > (index ?? -1)) ?? trouble[0]
  return (
    <div className={s.shell}>
      <Palette run={run} cursor={index ?? -1} jump={jump} busy={false} report={stat} />
      <div className={s.center}>
        <div className="spread">
          <Link className="text-link" to="/exam">
            <ArrowLeft size={16} />
            История тестов
          </Link>
          {index !== undefined && (
            <button className="text-link" onClick={() => jump()}>
              К итогам
            </button>
          )}
        </div>
        {index === undefined ? (
          <>
            <h1>Итоги · Вариант {run.paper}</h1>
            <article className={'panel ' + s.intro}>
              <div className="eyebrow">
                {attempt > 1 ? 'Повтор № ' + attempt : 'Первая попытка'} · {mode(run)}
              </div>
              <h2>{stat.full ? 'Все ответы даны' : 'Неполная работа'}</h2>
              <p>
                {timedOut(run) ? 'Время истекло. Ответы сданы автоматически.' : 'Работа сдана.'}{' '}
                {date(run.ended!)}
              </p>
              <div className={s.metrics}>
                {[
                  ['Верно', stat.right],
                  ['С ошибкой', stat.wrong],
                  ['Пропуск', stat.blank],
                  ['Не завершено', stat.partial],
                ].map(([label, n]) => (
                  <div key={label}>
                    <strong className="number">{n}</strong>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
              <p>
                {!stat.full && 'Эта работа не входит в число полностью заполненных. '}
                {notice}
              </p>
              <div className="row">
                {next && (
                  <button className="primary" onClick={() => jump(next.index)}>
                    Разобрать ошибки и пропуски <ArrowRight size={16} />
                  </button>
                )}
                <button className="secondary" onClick={() => jump(0)}>
                  Все решения
                </button>
              </div>
            </article>
            <article className={'panel ' + s.summary}>
              <h2>Верно по формату</h2>
              {indexGroups.map(([start, end], i) => (
                <div key={start}>
                  <span>{labels[i]}</span>
                  <b>
                    {stat.rows.slice(start, end).filter((r) => r.state === 'right').length} из{' '}
                    {end - start}
                  </b>
                </div>
              ))}
            </article>
          </>
        ) : (
          <>
            <Analysis run={run} index={index} />
            <div className="spread">
              <button className="secondary" disabled={index === 0} onClick={() => jump(index - 1)}>
                Назад
              </button>
              {next && next.index !== index && (
                <button className="text-link" onClick={() => jump(next.index)}>
                  К разбору № {next.index + 1}
                </button>
              )}
              <button
                className="primary"
                onClick={() => jump(index === 39 ? undefined : index + 1)}
              >
                {index === 39 ? 'К итогам' : 'Дальше'}
                <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
      </div>
      <aside className={s.side}>
        <h2>Верно по уровню</h2>
        {edition2026.levels.map((l) => (
          <div className={'spread ' + s.line} key={l.id}>
            <span>
              {l.id} · {l.label}
            </span>
            <b>
              {stat.rows.filter((r) => r.q.level === l.id && r.state === 'right').length} из{' '}
              {l.count}
            </b>
          </div>
        ))}
        <h2>Задания для разбора</h2>
        {topics.map((t) => {
          const issues = trouble.filter((r) => r.q.topic === t.id)
          if (!issues.length) return null
          return (
            <button key={t.id} className={s.repeat} onClick={() => jump(issues[0]!.index)}>
              {num(t.number)} · {t.title} <ChevronRight size={16} />
            </button>
          )
        })}
        {!trouble.length && <p>Все ответы совпали с ключом этого варианта.</p>}
        <h2>Время работы</h2>
        <p>{clock(Date.parse(run.ended!) - Date.parse(run.started))} · включая перерывы</p>
      </aside>
    </div>
  )
}
export function Exam() {
  const { runId } = useParams()
  const { ent } = useProgress()
  const runs = ent.exams ?? []
  const active = runs.find((r) => !r.ended)
  const now = useCountdown(active)
  const store = useSave()
  const run = runs.find((r) => r.id === runId)
  const timeout = active && expired(active, now)
  useEffect(() => {
    if (timeout && !store.busy && !store.error) void store.save({ type: 'timeout' })
  }, [timeout, store.busy, store.error])
  return (
    <>
      {store.error && (
        <div role="alert" className={s.warning}>
          {store.error}{' '}
          {timeout && !runId && (
            <button className="secondary" onClick={() => void store.save({ type: 'timeout' })}>
              Повторить сохранение
            </button>
          )}
        </div>
      )}
      {!runId ? (
        <Setup active={active} runs={runs} store={store} now={now} />
      ) : !run ? (
        <div className="fallback">
          <h1>Вариант не найден</h1>
          <Link to="/exam">К пробному тесту</Link>
        </div>
      ) : !run.ended ? (
        <Test key={run.id} run={run} store={store} now={now} />
      ) : active ? (
        <div className="fallback">
          <h1>Разбор откроется после сдачи</h1>
          <Link to={path(active)}>Продолжить тест</Link>
        </div>
      ) : (
        <Report key={run.id} run={run} attempt={attemptNo(runs, run)} />
      )}
    </>
  )
}
