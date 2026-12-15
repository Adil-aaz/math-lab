import { useTime } from '../course/useTime'
import { reviewAt } from '../quadratics/schedule'
import { lessonPath } from '../course/bank'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import {
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  History,
  Lightbulb,
  Route,
  ClipboardList,
} from 'lucide-react'
import { numberLabel as num } from '../curriculum/ent'
import { useProgress } from '../progress/useProgress'
import { repository } from '../progress/database/repository'
import { reasons, type SkipReason } from '../progress/ent'
import { Choices, Result, RecordLine, useAttempt } from '../practice/Practice'
import {
  sets,
  probeById,
  probePath,
  surveyPath,
  routePath,
  type Probe,
  type SetOfProbes,
} from './bank'
import { buildRoute, evidence, status, suggest, topicPage } from './route'
import p from '../practice/practice.module.css'
import s from './diagnostics.module.css'

function Rail({ set, route }: { set?: SetOfProbes; route: boolean }) {
  const { ent } = useProgress()
  const { first } = evidence(ent)
  return (
    <aside className={p.rail}>
      <h2>Диагностика</h2>
      <p className="muted">Профильная математика · 2026</p>
      <nav aria-label="Проверка и маршрут">
        <Link to={surveyPath} aria-current={!set && !route ? 'page' : undefined}>
          <ClipboardList size={18} />
          Обзор тем
        </Link>
        <Link to={routePath} aria-current={route ? 'page' : undefined}>
          <Route size={18} />
          Мой маршрут
        </Link>
      </nav>
      <div className={s.matrix}>
        {[0, 1, 2].map((i) => (
          <section key={i}>
            <h3 className="eyebrow">Часть {i + 1}</h3>
            <div>
              {sets.slice(i * 6, i * 6 + 6).map((t) => {
                const a = first.get(t.main.id)
                const label = t.topic.title + ' · ' + status(a)
                return (
                  <Link
                    key={t.topic.id}
                    className="number"
                    to={probePath(t.main)}
                    aria-label={num(t.topic.number) + ' ' + label}
                    title={label}
                    aria-current={t === set ? 'step' : undefined}
                    data-state={a?.result === 'skipped' ? 'skip' : a ? 'done' : undefined}
                  >
                    {num(t.topic.number)}
                    {a && <span>{a.result === 'skipped' ? '–' : '✓'}</span>}
                  </Link>
                )
              })}
            </div>
          </section>
        ))}
      </div>
      <p className="muted">✓ Ответ дан – Пропуск</p>
      <Link className="text-link" to="/practice/journal">
        <History size={16} />
        Журнал практики
      </Link>
    </aside>
  )
}
function Overview() {
  const { ent } = useProgress()
  const { first, next, count } = evidence(ent)
  const [params] = useSearchParams()
  const part = Number(params.get('part'))
  const block = [1, 2, 3].includes(part) ? part : Math.ceil((next?.topic.number ?? 18) / 6)
  const items = sets.slice((block - 1) * 6, block * 6)
  const start =
    next && items.includes(next) ? next : (items.find((t) => !first.has(t.main.id)) ?? next)
  return (
    <>
      <div className="spread">
        <h1>Обзорная диагностика</h1>
        <Link className="text-link" to={routePath}>
          Мой маршрут
          <ArrowRight size={16} />
        </Link>
      </div>
      <div className={'panel ' + s.overview}>
        <div className={s.intro}>
          <div className="eyebrow">Предварительная проверка</div>
          <h2>18 тем · 3 части по 6 вопросов</h2>
          <p>
            Выберите любую тему или идите по порядку. Можно сделать перерыв в любой момент. Ответы
            сохраняются в браузере.
          </p>
          <div className="row">
            {start ? (
              <Link className="primary" to={probePath(start.main)}>
                {count || ent.drafts.some((d) => d.task === start.main.id)
                  ? 'Продолжить'
                  : 'Начать'}{' '}
                · {num(start.topic.number)}
                <ArrowRight size={16} />
              </Link>
            ) : (
              <Link to={routePath} className="primary">
                Посмотреть рекомендации
                <ArrowRight size={16} />
              </Link>
            )}
            <span className="muted">Пройдено вопросов — {count} из 18</span>
          </div>
        </div>
        <div className={s.tabs}>
          {[1, 2, 3].map((n) => (
            <Link
              key={n}
              aria-current={block === n ? 'page' : undefined}
              to={surveyPath + '?part=' + n}
            >
              Часть {n}
            </Link>
          ))}
        </div>
        {items.map((t) => {
          const a = first.get(t.main.id)
          const saved = ent.drafts.some((d) => d.task === t.main.id)
          return (
            <Link className={s.row} key={t.topic.id} to={probePath(t.main)}>
              <span className="number">{num(t.topic.number)}</span>
              <span>{t.topic.title}</span>
              <small>
                {saved
                  ? 'Черновик'
                  : !a
                    ? 'Открыть'
                    : a.result === 'skipped'
                      ? 'Пропуск'
                      : 'Ответ дан'}
              </small>
              <ChevronRight size={16} />
            </Link>
          )
        })}
      </div>
    </>
  )
}
function Recommendation({ set }: { set: SetOfProbes }) {
  const { ent } = useProgress()
  const { first } = evidence(ent)
  const pick = suggest(set, first)
  return (
    <section className={s.pick}>
      <h3>{pick.title}</h3>
      <p>{pick.why}</p>
      <Link className="text-link" to={pick.to}>
        {pick.action}
        <ArrowRight size={16} />
      </Link>
    </section>
  )
}
function Skills({ set }: { set: SetOfProbes }) {
  const { ent } = useProgress(),
    { first } = evidence(ent)
  const [params] = useSearchParams()
  const equation = sets.find((t) => t.topic.id === 'algebraic')?.pairs[0]?.[1]
  const signs = set.topic.id === 'powers' && params.get('from') === 'algebraic'
  return (
    <>
      <div className="spread">
        <h1>Проверка навыков</h1>
        <Link to={routePath} className="text-link">
          Мой маршрут
          <ArrowRight size={16} />
        </Link>
      </div>
      <article className={'panel ' + s.skills}>
        <header>
          <div className="eyebrow">Тема {num(set.topic.number)}</div>
          <h2>{set.topic.title}</h2>
          <Link className="text-link" to={lessonPath(set.topic.id)}>
            Все занятия и входные вопросы <ArrowRight size={16} />
          </Link>
        </header>
        {signs && equation ? (
          <section className={s.pick}>
            <h3>Почему нужны скобки</h3>
            <p>
              Если b = −3, то b² = (−3)² = (−3) · (−3) = 9. Скобки включают знак в основание
              степени. В записи −3² сначала вычисляют квадрат, затем ставят минус. Получается −9.
            </p>
            <Link className="text-link" to={probePath(equation)}>
              Вернуться к уравнению
              <ArrowRight size={16} />
            </Link>
          </section>
        ) : (
          <Recommendation set={set} />
        )}
        {set.pairs.map(([a, b], i) => (
          <section key={i}>
            <h3>
              {i === 0 ? 'Обзор' : 'Навык ' + i} · {a!.skill}
            </h3>
            <div className={s.pair}>
              {[a!, b!].map((q, j) => (
                <Link key={q.id} to={probePath(q)}>
                  <span>{j ? 'Второе задание' : 'Первое задание'}</span>
                  <small>
                    {ent.drafts.some((d) => d.task === q.id) ? 'Черновик' : status(first.get(q.id))}
                  </small>
                  <ChevronRight size={15} />
                </Link>
              ))}
            </div>
          </section>
        ))}
        <footer>Здесь показаны первые попытки. Повторы после разбора можно найти в журнале.</footer>
      </article>
    </>
  )
}
function Question({ q, set }: { q: Probe; set: SetOfProbes }) {
  const { ent } = useProgress()
  const { busy, error, draft, attempts, result, act } = useAttempt(q)
  const [skip, setSkip] = useState(false)
  const [reason, setReason] = useState<SkipReason | ''>('')
  const isMain = q === set.main
  const { first } = evidence(ent)
  const next = [...sets.slice(q.number), ...sets.slice(0, q.number - 1)].find(
    (t) => !first.has(t.main.id),
  )
  const retry = () => {
    setSkip(false)
    setReason('')
    void act('draft', { task: q.id, startedAt: new Date().toISOString(), answer: [], hint: false })
  }
  return (
    <>
      <div className="spread">
        <Link
          className="text-link"
          to={isMain ? surveyPath + '?part=' + Math.ceil(q.number / 6) : topicPage(q.topic)}
        >
          <ArrowLeft size={16} />
          {isMain ? 'К обзору' : 'К навыкам'}
        </Link>
        <Link className="text-link" to={routePath}>
          Мой маршрут
          <ArrowRight size={16} />
        </Link>
      </div>
      <article className={'panel ' + s.card}>
        <header className={'spread ' + p.bar}>
          <strong>
            {isMain
              ? 'Обзор · Часть ' + Math.ceil(q.number / 6)
              : q.part
                ? 'Навык ' + q.part
                : 'Новое условие'}
          </strong>
          <span className="number">ТЕМА {num(q.number)} / 18</span>
        </header>
        <div className={p.work}>
          <div className="eyebrow">
            {q.skill} · Попытка {result?.number ?? attempts.length + 1}
          </div>
          <h1>{q.prompt}</h1>
          <div className={s.math}>{q.expression}</div>
          {result ? (
            <>
              <Result q={q} a={result} />
              <RecordLine a={result} />
            </>
          ) : (
            <>
              <Choices
                q={q}
                busy={busy}
                answer={draft.answer}
                change={(answer) => void act('draft', { ...draft, answer })}
              />
              {isMain ? (
                draft.hint ? (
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
                )
              ) : (
                <p className="muted">Самостоятельный вопрос без подсказки и таймера.</p>
              )}
              {skip && (
                <label className={s.reason}>
                  Причина пропуска
                  <select
                    aria-label="Причина пропуска"
                    value={reason}
                    onChange={(e) => setReason(e.target.value as SkipReason | '')}
                  >
                    <option value="">Не указывать</option>
                    {Object.entries(reasons).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </>
          )}
          {error && <p role="alert">{error}</p>}
        </div>
        <div className={'spread ' + p.actions}>
          {result ? (
            <>
              <button disabled={busy} className="secondary" onClick={retry}>
                Ещё раз
              </button>
              {isMain ? (
                <Link className="primary" to={next ? probePath(next.main) : routePath}>
                  {next ? 'Дальше · ' + num(next.topic.number) : 'К маршруту'}
                  <ArrowRight size={16} />
                </Link>
              ) : (
                <Link className="primary" to={topicPage(q.topic)}>
                  К навыкам
                  <ArrowRight size={16} />
                </Link>
              )}
            </>
          ) : skip ? (
            <>
              <button className="secondary" onClick={() => setSkip(false)}>
                Отмена
              </button>
              <button
                disabled={busy}
                className="primary"
                onClick={() => void act('skip', draft, reason || undefined)}
              >
                Подтвердить пропуск
              </button>
            </>
          ) : (
            <>
              <button disabled={busy} className="secondary" onClick={() => setSkip(true)}>
                Пропустить
              </button>
              <button
                disabled={busy || !draft.answer.length}
                className="primary"
                onClick={() => void act('answer')}
              >
                Проверить
              </button>
            </>
          )}
        </div>
      </article>
      {result && (
        <div className="panel">
          <Recommendation set={set} />
        </div>
      )}
      <div className="spread">
        <Link className="text-link" to={topicPage(q.topic)}>
          Все вопросы темы {num(q.number)}
        </Link>
        <Link className="text-link" to="/practice/journal">
          Журнал
        </Link>
      </div>
      <p className="muted">
        Авторский вопрос MATH LAB. Первая попытка учитывается отдельно от повтора после разбора.
      </p>
    </>
  )
}
function Plan() {
  const { ent, revision } = useProgress()
  const now = useTime(reviewAt(ent.attempts))
  const rows = buildRoute(ent, now)
  const { focus, later } = ent.route ?? { focus: null, later: [] }
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  async function update(goal: string | null, paused: string[]) {
    setBusy(true)
    try {
      await repository.setRoute({ focus: goal, later: paused }, revision)
      setError(false)
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <div className="spread">
        <h1>Мой маршрут</h1>
        <Link to={surveyPath} className="text-link">
          <ArrowLeft size={16} />К обзору
        </Link>
      </div>
      <label className={s.reason}>
        Приоритетная тема
        <select
          aria-label="Приоритетная тема"
          value={focus ?? ''}
          disabled={busy}
          onChange={(e) =>
            void update(
              e.target.value || null,
              later.filter((id) => id !== e.target.value),
            )
          }
        >
          <option value="">По результатам проверки</option>
          {sets.map((t) => (
            <option value={t.topic.id} key={t.topic.id}>
              {num(t.topic.number)} · {t.topic.title}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p role="alert">Не удалось изменить маршрут. Обновите страницу и попробуйте снова.</p>
      )}
      {!rows.length && (
        <section className="panel pad stack">
          <h2>Пока нет ответов</h2>
          <p>
            Выберите приоритетную тему или начните с обзора. Для первого шага достаточно одного
            вопроса.
          </p>
          <Link className="text-link" to={probePath(sets[0]!.main)}>
            Начать обзор <ArrowRight size={16} />
          </Link>
        </section>
      )}
      {rows.map((row, i) => {
        const id = row.set.topic.id
        return (
          <article key={id} className={'panel ' + s.rec} data-first={i === 0 && !row.later}>
            <div className="spread">
              <span className="eyebrow">
                {row.later
                  ? 'Отложено'
                  : row.focus
                    ? 'Ваш приоритет'
                    : i === 0
                      ? 'Следующий шаг'
                      : 'Тема ' + num(row.set.topic.number)}
              </span>
              <button
                className="text-link"
                disabled={busy}
                onClick={() =>
                  void update(focus, row.later ? later.filter((x) => x !== id) : [...later, id])
                }
              >
                {row.later ? 'Вернуть в маршрут' : 'Отложить'}
              </button>
            </div>
            <h2>
              {num(row.set.topic.number)} · {row.set.topic.title}
            </h2>
            <h3>{row.title}</h3>
            <p>{row.why}</p>
            <div className="row">
              <Link to={row.to} className={i === 0 && !row.later ? 'primary' : 'secondary'}>
                {row.action}
                <ArrowRight size={16} />
              </Link>
              <Link className="text-link" to={topicPage(id)}>
                Все навыки
              </Link>
              <Link className="text-link" to={lessonPath(id)}>
                Занятия
              </Link>
            </div>
            {row.otherLesson && (
              <div>
                <p>{row.otherLesson.why}</p>
                <Link className="text-link" to={row.otherLesson.to}>
                  {row.otherLesson.action} <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </article>
        )
      })}
    </>
  )
}
export function Diagnostics() {
  const { step, topic } = useParams()
  const q = step ? probeById(step) : undefined
  const set = sets.find((t) => t.topic.id === (q?.topic ?? topic))
  const route = step === 'route'
  const { ent } = useProgress()
  const { answered, skipped, next } = evidence(ent)
  if ((step && !q && !route) || (topic && !set))
    return (
      <div className="fallback">
        <h1>Вопрос не найден</h1>
        <Link to={surveyPath}>К обзору</Link>
      </div>
    )
  return (
    <div className={p.shell}>
      <Rail set={set} route={route} />
      <div className={p.center}>
        {q && set ? (
          <Question key={q.id} q={q} set={set} />
        ) : set ? (
          <Skills set={set} />
        ) : route ? (
          <Plan />
        ) : (
          <Overview />
        )}
      </div>
      <aside className={p.side}>
        {set && (
          <>
            <h2>Тема {num(set.topic.number)}</h2>
            <Link className="text-link" to={'/program/2026/topic/' + set.topic.id}>
              {set.topic.title}
              <ChevronRight size={16} />
            </Link>
          </>
        )}
        <h2>Обзор · первые попытки</h2>
        <dl className={s.totals}>
          <div>
            <dt>Дан ответ</dt>
            <dd>{answered}</dd>
          </div>
          <div>
            <dt>Пропущено</dt>
            <dd>{skipped}</dd>
          </div>
          <div>
            <dt>Осталось</dt>
            <dd>{18 - answered - skipped}</dd>
          </div>
        </dl>
        {route && next && (
          <Link className="text-link" to={probePath(next.main)}>
            Продолжить обзор
            <ArrowRight size={16} />
          </Link>
        )}
        <h2>Как читать результаты</h2>
        <p>
          Один ответ помогает выбрать следующий вопрос. Подсказки и пропуски учитываются отдельно.
          Освоение темы и балл ЕНТ по этому обзору не определяются.
        </p>
        {route && (
          <p className={s.info}>
            Сначала идёт ваш выбор, затем повторные ошибки, отложенная проверка и новые навыки.
            Любую рекомендацию можно отложить и вернуть.
          </p>
        )}
        <Link className={'text-link ' + s.history} to="/practice/journal">
          Журнал практики
          <ArrowRight size={16} />
        </Link>
      </aside>
    </div>
  )
}
