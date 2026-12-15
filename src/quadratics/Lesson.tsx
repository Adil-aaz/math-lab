import { useTime } from '../course/useTime'
import { Navigate, Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, ArrowRight, Lightbulb, History, BookOpen } from 'lucide-react'
import { useProgress } from '../progress/useProgress'
import { TopicNotes } from '../workspace/Notes'
import { numberLabel } from '../curriculum/ent'
import { Choices, Result, useAttempt, RecordLine } from '../practice/Practice'
import { complete } from '../practice/tasks'
import { Formula, Graph, Methods } from './Theory'
import { base, group, stages, question, type Phase, type Stage, type Question } from './questions'
import { reviewAt, dueText } from './schedule'
import p from '../practice/practice.module.css'
import s from './lesson.module.css'

const keys = Object.keys(stages) as Stage[]
const path = (id: string) => base + '/' + id
const hints: Record<Stage, string> = {
  entry: 'Три вопроса проверяют отдельные шаги. Начните здесь или выберите любой раздел занятия.',
  formula:
    'Разберите переход от квадратного уравнения к полному квадрату. Работаем с действительными числами.',
  graph: 'Меняйте c. Найдите положение, при котором парабола касается оси x.',
  methods: 'Откройте шаги по очереди. Перед каждым шагом попробуйте выполнить его на бумаге.',
  training: 'Здесь можно брать подсказки. A, B и C обозначают авторскую оценку сложности.',
  control:
    'Четыре новые задачи без подсказок. После ответа доступен разбор. Для повтора через три дня нужно ответить на все четыре.',
  review:
    'Новые задачи проверяют, удалось ли сохранить навык. Просмотры и повторы не заменяют самостоятельный ответ.',
}

function QuestionCard({ q }: { q: Question }) {
  const { busy, error, draft, attempts, result, act } = useAttempt(q)
  const { ent } = useProgress()
  const list = group(q.phase),
    index = list.findIndex((v) => v.id === q.main)
  const next = list[index + 1]
  const after =
    next?.id ??
    ({ entry: 'formula', training: 'control', control: 'review', review: 'summary' } as const)[
      q.phase
    ]
  const assisted = q.follow || q.phase === 'training'
  const extra = q.main + '-step'
  const retryNeeded = result && (result.result !== 'correct' || result.hint)
  const triedExtra = ent.attempts.some((a) => a.task === extra)
  const retry = () =>
    void act('draft', { task: q.id, answer: [], startedAt: new Date().toISOString(), hint: false })
  return (
    <>
      <div className={s.tabs} aria-label="Вопросы раздела">
        {list.map((item, i) => {
          const latest = ent.attempts.filter((a) => a.task === item.id).at(-1)
          return (
            <Link key={item.id} aria-current={index === i ? 'step' : undefined} to={path(item.id)}>
              {q.phase === 'entry' ? 'Вопрос ' + (i + 1) : item.level + ' · ' + (i + 1)}
              {latest && (
                <span
                  data-result={latest.result}
                  aria-label={
                    latest.result === 'correct'
                      ? 'Верно'
                      : latest.result === 'skipped'
                        ? 'Пропуск'
                        : 'Ошибка'
                  }
                >
                  {latest.result === 'correct' ? '✓' : latest.result === 'skipped' ? '–' : '×'}
                </span>
              )}
            </Link>
          )
        })}
      </div>
      <article className={'panel ' + s.card}>
        <header className={'spread ' + p.bar}>
          <strong>{q.follow ? 'Дополнительный вопрос' : stages[q.phase]}</strong>
          <span className="number">
            {index + 1} / {list.length}
          </span>
        </header>
        <div className={p.work}>
          <div className="eyebrow">
            {q.skill} · Попытка {result?.number ?? attempts.length + 1}
          </div>
          <h2>{q.prompt}</h2>
          {q.expression && <div className={s.equation}>{q.expression}</div>}
          {result ? (
            <>
              <Result q={q} a={result} />
              {retryNeeded && (
                <div className={s.advice}>
                  <p>
                    {q.follow
                      ? 'Вернитесь к объяснению и проверьте этот шаг ещё раз.'
                      : 'Проверьте этот шаг на отдельном вопросе. Он не изменит первую попытку.'}
                  </p>
                  <Link className="text-link" to={path(q.read) + '?from=' + q.id}>
                    <BookOpen size={16} />
                    {stages[q.read]}
                  </Link>
                </div>
              )}
              {!q.follow && q.phase === 'entry' && !next && (
                <p>Входные вопросы касаются отдельных шагов. По ним нельзя судить о всей теме.</p>
              )}
            </>
          ) : (
            <>
              <Choices
                q={q}
                busy={busy}
                answer={draft.answer}
                change={(answer) => void act('draft', { ...draft, answer })}
              />
              {assisted &&
                (draft.hint ? (
                  <p className={p.hint}>{q.hint}</p>
                ) : (
                  <button
                    disabled={busy}
                    className="text-link"
                    onClick={() => void act('draft', { ...draft, hint: true })}
                  >
                    <Lightbulb size={16} />
                    Подсказка
                  </button>
                ))}
            </>
          )}
          {error && <p role="alert">{error}</p>}
        </div>
        <div className={'spread ' + p.actions}>
          {result ? (
            <>
              <button className="secondary" disabled={busy} onClick={retry}>
                Ещё раз
              </button>
              {retryNeeded && !q.follow && (
                <Link className="primary" to={path(extra)}>
                  {triedExtra ? 'К доп. вопросу' : 'Проверить шаг'}
                </Link>
              )}
              <Link className={retryNeeded && !q.follow ? 'text-link' : 'primary'} to={path(after)}>
                {next
                  ? 'Дальше'
                  : q.phase === 'entry'
                    ? 'К объяснению'
                    : q.phase === 'training'
                      ? 'К самостоятельной работе'
                      : q.phase === 'control'
                        ? 'К повторению'
                        : 'К итогам'}
                <ArrowRight size={16} />
              </Link>
            </>
          ) : (
            <>
              <button disabled={busy} className="secondary" onClick={() => void act('skip')}>
                Пропустить
              </button>
              <button
                disabled={busy || !complete(q, draft.answer)}
                className="primary"
                onClick={() => void act('answer')}
              >
                Проверить
              </button>
            </>
          )}
        </div>
      </article>
      {q.follow && (
        <Link className="text-link" to={path(q.main)}>
          <ArrowLeft size={16} />К исходной задаче
        </Link>
      )}
      {result && <RecordLine a={result} />}
    </>
  )
}
function Results({ phase }: { phase: Phase }) {
  const { ent } = useProgress()
  return (
    <div className={s.results}>
      <h3>{stages[phase]} · первые попытки</h3>
      {group(phase).map((q) => {
        const a = ent.attempts.find((a) => a.task === q.id)
        return (
          <Link key={q.id} to={path(q.id)}>
            <span>
              {q.level} · {q.skill}
            </span>
            <span data-result={a?.result}>
              {!a
                ? 'Открыть'
                : a.result === 'skipped'
                  ? 'Пропуск'
                  : a.result === 'correct'
                    ? 'Верно'
                    : 'Ошибка'}
            </span>
          </Link>
        )
      })}
    </div>
  )
}
export function Lesson() {
  const [params] = useSearchParams()
  const { step = 'entry' } = useParams()
  const navigate = useNavigate()
  const { ent } = useProgress()
  const due = reviewAt(ent.attempts)
  const now = useTime(due)
  const ready = due !== undefined && now >= due
  const selected = question(step)
  const stage = selected?.phase ?? (step === 'summary' ? 'review' : keys.find((k) => k === step))
  if (!stage)
    return (
      <div className="fallback">
        <h1>Шаг не найден</h1>
        <Link to={base}>К занятию</Link>
      </div>
    )
  const waiting = stage === 'review' && !ready
  const theory = stage === 'formula' || stage === 'graph' || stage === 'methods'
  const summary = step === 'summary' && ready
  const phase = stage as Phase
  const list = theory ? [] : group(phase)
  const answered = (q: Question) =>
    ent.attempts.some((a) => a.task === q.id && a.result !== 'skipped')
  const active =
    selected ??
    list.find((q) => ent.drafts.some((d) => d.task === q.id)) ??
    list.find((q) => !answered(q)) ??
    list[0]
  if (!selected && active && !waiting && !summary) return <Navigate replace to={path(active.id)} />
  const from = question(params.get('from') ?? '')
  const upcoming = keys[keys.indexOf(stage) + 1]
  return (
    <div className={p.shell}>
      <aside className={p.rail}>
        <h2>План занятия</h2>
        <p className="muted">Тема 05 · Уравнения</p>
        <nav aria-label="План занятия">
          {keys.map((k, i) => (
            <Link key={k} to={path(k)} aria-current={stage === k ? 'page' : undefined}>
              <span className="number">{numberLabel(i + 1)}</span>
              {stages[k]}
            </Link>
          ))}
        </nav>
        <Link className="text-link" to="/program/2026/topic/algebraic">
          <ArrowLeft size={16} />К теме 05
        </Link>
      </aside>
      <div className={p.center}>
        <header className="spread">
          <h1>Квадратные уравнения</h1>
          <Link className="text-link" to="/practice/journal">
            <History size={16} />
            Журнал
          </Link>
        </header>
        <select
          className={p.mobile}
          aria-label="План занятия"
          value={stage}
          onChange={(e) => navigate(path(e.target.value))}
        >
          {keys.map((k, i) => (
            <option key={k} value={k}>
              {i + 1}. {stages[k]}
            </option>
          ))}
        </select>
        {theory ? (
          <article className="panel">
            <div className={'spread ' + p.bar}>
              <strong>{stages[stage]}</strong>
              {from && (
                <Link className="text-link" to={path(from.id)}>
                  К вопросу
                </Link>
              )}
            </div>
            {stage === 'formula' ? <Formula /> : stage === 'graph' ? <Graph /> : <Methods />}
            <div className={'spread ' + p.actions}>
              <Link className="secondary" to={path(keys[keys.indexOf(stage) - 1]!)}>
                Назад
              </Link>
              <Link className="primary" to={path(from?.id ?? upcoming!)}>
                {from ? 'Вернуться к вопросу' : stages[upcoming!]}
                <ArrowRight size={16} />
              </Link>
            </div>
          </article>
        ) : waiting || summary ? (
          <article className={'panel ' + s.text}>
            <h2>{summary ? 'Итоги занятия' : 'Отложенная проверка'}</h2>
            {summary ? (
              <>
                <Results phase="review" />
                <p>
                  Первые ответы и повторы хранятся раздельно. В теме 05 также есть линейные и
                  дробно-рациональные уравнения. Итоги этого занятия не подтверждают освоение всей
                  темы.
                </p>
              </>
            ) : due ? (
              <p>
                Три новых задания без подсказок откроются <strong>{dueText(due)}</strong> по времени
                устройства. Интервал в 72 часа помогает проверить, сохранился ли навык.
              </p>
            ) : (
              <p>
                Ответьте на четыре самостоятельных вопроса. Пропущенные можно открыть снова и нажать
                «Ещё раз». Через 72 часа после последнего необходимого ответа появятся три новые
                задачи.
              </p>
            )}
            <Results phase="control" />
            <Link className="text-link" to={summary ? '/practice/journal' : path('control')}>
              {summary ? 'Все попытки в журнале' : 'К самостоятельной работе'}
              <ArrowRight size={16} />
            </Link>
          </article>
        ) : (
          active && <QuestionCard key={active.id} q={active} />
        )}
        <p className="muted">
          Авторские материалы MATH LAB · Сложность предварительная · Без начисления баллов ЕНТ
        </p>
        <Link className={'text-link ' + s.back} to="/program/2026/topic/algebraic">
          <ArrowLeft size={16} />К теме 05
        </Link>
      </div>
      <aside className={p.side}>
        <h2>{stage === 'entry' ? 'С чего начать' : stages[stage]}</h2>
        <p>{hints[stage]}</p>
        {stage !== 'review' && ready && group('review').every(answered) && (
          <Link className="text-link" to={path('summary')}>
            Итоги занятия
          </Link>
        )}
        {due && (
          <div>
            <Link className="text-link" to={path('review')}>
              {ready ? 'Повторение доступно' : 'Повторение · ' + dueText(due)}
            </Link>
          </div>
        )}
        <div>
          <TopicNotes topic="algebraic" />
        </div>
      </aside>
    </div>
  )
}
