import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router'
import { ArrowLeft, ArrowRight, ChevronRight, Lightbulb, History } from 'lucide-react'
import { numberLabel as num } from '../curriculum/ent'
import { topicPage, status } from '../diagnostics/route'
import { useProgress } from '../progress/useProgress'
import { TopicNotes } from '../workspace/Notes'
import { Choices, Result, RecordLine, useAttempt } from '../practice/Practice'
import { complete } from '../practice/tasks'
import { dueText } from '../quadratics/schedule'
import {
  lessons,
  lessonPath,
  skillPath,
  exercisePath,
  exercise,
  levels,
  stages,
  variant,
  scheduled,
  courseTask,
  type Unit,
  type Exercise,
  type Level,
} from './bank'
import type { Skill } from './model'
import { useTime } from './useTime'
import { Lab } from './Lab'
import { checkAnswer } from '../laboratory/experiments/axial/lesson'
import { Laboratory } from '../laboratory/Laboratory'
import { experimentFor } from '../laboratory/registry'
import p from '../practice/practice.module.css'
import s from './course.module.css'

function Menu({ unit }: { unit: Unit }) {
  const { ent } = useProgress()
  return (
    <>
      <h1>{unit.topic.title}</h1>
      <article className="panel">
        <header className={p.bar}>
          <h2>Выберите навык</h2>
          <p>
            Начните с короткой проверки или откройте объяснение. У каждого навыка свои задания и
            срок повторения.
          </p>
        </header>
        {unit.topic.id === 'algebraic' && (
          <Link className={s.item} to="/lesson/quadratics">
            <div>
              <strong>Квадратные уравнения</strong>
              <p>Дискриминант, парабола и выбор метода</p>
            </div>
            <ChevronRight size={18} />
          </Link>
        )}
        {unit.skills.map((skill) => {
          const entry = exercise(skill, 'entry')
          const controls = levels.filter((l) =>
            ent.attempts.some(
              (a) => a.task === exercise(skill, 'control', l).id && a.result !== 'skipped',
            ),
          )
          return (
            <section key={skill.id} className={s.item}>
              <div>
                <Link className={s.title} to={skillPath(entry.topic, skill)}>
                  {skill.name} <ChevronRight size={16} />
                </Link>
                <p>
                  Вход · {status(ent.attempts.find((a) => a.task === entry.id))} Контроль ·{' '}
                  {controls.length} из 3
                </p>
              </div>
              <div className="row">
                <Link className="text-link" to={exercisePath(entry)}>
                  Входной вопрос
                </Link>
                <Link className="secondary" to={skillPath(entry.topic, skill)}>
                  К занятию
                </Link>
              </div>
            </section>
          )
        })}
      </article>
      <p className="muted">
        A — базовые задачи, B — применение метода, C — сочетание нескольких шагов. Уровни указаны
        авторами MATH LAB.
      </p>
    </>
  )
}
function Example({ skill, level }: { skill: Skill; level: Level }) {
  const [shown, setShown] = useState(0)
  const q = variant(skill, level, level === 'B' ? 'example' : 'deep')
  return (
    <section className={s.example}>
      <div className="eyebrow">
        Пример {level === 'B' ? 1 : 2} · {level}
      </div>
      <h3>{q.prompt}</h3>
      <p className={s.expression}>{q.expression}</p>
      {q.rows?.map((r) => (
        <p key={r}>{r}</p>
      ))}
      {shown > 0 && (
        <ol>
          {q.steps.slice(0, shown).map((v, i) => (
            <li key={i}>{v}</li>
          ))}
        </ol>
      )}
      {shown === q.steps.length && (
        <p>
          <strong>Ответ — {q.answers.join(' · ')}</strong>
        </p>
      )}
      <button
        className="text-link"
        onClick={() => setShown(shown < q.steps.length ? shown + 1 : 0)}
      >
        {shown === q.steps.length
          ? 'Скрыть решение'
          : shown
            ? 'Следующий шаг'
            : 'Показать первый шаг'}
        <ArrowRight size={16} />
      </button>
    </section>
  )
}
function Plan({ skill, open, due }: { skill: Skill; open: boolean; due?: number }) {
  const { ent } = useProgress()
  const entry = exercise(skill, 'entry')
  return (
    <article className="panel">
      <header className={p.bar}>
        <h2>План работы</h2>
        <p>Под каждым уровнем показана первая попытка. Повторы сохранены в журнале.</p>
      </header>
      <Link className={s.item} to={exercisePath(entry)}>
        <strong>Входная проверка</strong>
        <span>{status(ent.attempts.find((a) => a.task === entry.id))} →</span>
      </Link>
      {(['train', 'control', 'review'] as const).map((stage) => (
        <section className={s.phase} key={stage}>
          <h3>{stages[stage]}</h3>
          {stage === 'review' && !open ? (
            <p>
              {due
                ? 'Откроется ' + dueText(due)
                : 'Ответьте на три самостоятельных задания без пропусков. Через 72 часа откроются новые задачи.'}
            </p>
          ) : (
            <div className={s.tiles}>
              {levels.map((l) => {
                const q = exercise(skill, stage, l)
                const first = ent.attempts.find((a) => a.task === q.id)
                return (
                  <Link key={l} to={exercisePath(q)}>
                    <b>{l}</b>
                    <small>
                      {ent.drafts.some((d) => d.task === q.id) ? 'Черновик' : status(first)}
                    </small>
                  </Link>
                )
              })}
            </div>
          )}
        </section>
      ))}
    </article>
  )
}
function Theory({ skill }: { skill: Skill }) {
  if (skill.id === 'section')
    return (
      <article className="panel">
        <Lab skill={skill} />
        <header className={p.bar}>
          <h2>Дополнительные примеры</h2>
        </header>
        <Example skill={skill} level="B" />
        <Example skill={skill} level="C" />
      </article>
    )
  return (
    <article className="panel">
      <header className={p.bar}>
        <h2>Как работает метод</h2>
      </header>
      <div className={s.body}>
        <div className={p.math}>{skill.formula}</div>
        <p>{skill.theory}</p>
        <Lab skill={skill} />
        <div className={p.hint}>
          <strong>На что обратить внимание</strong>
          <p>{skill.trap}</p>
        </div>
      </div>
      <Example skill={skill} level="B" />
      <Example skill={skill} level="C" />
    </article>
  )
}
function Work({ q }: { q: Exercise }) {
  const { busy, error, draft, attempts, result, act } = useAttempt(q)
  const { ent } = useProgress()
  const retry = () =>
    void act('draft', { task: q.id, startedAt: new Date().toISOString(), hint: false, answer: [] })
  const nextLevel = levels[levels.indexOf(q.level) + 1]
  const next =
    q.stage === 'entry' || q.stage === 'repair'
      ? undefined
      : nextLevel
        ? exercise(q.skill, q.stage, nextLevel)
        : q.stage === 'train'
          ? exercise(q.skill, 'control')
          : undefined
  const repair = exercise(q.skill, 'repair', q.level)
  const showRepair =
    result &&
    result.result !== 'correct' &&
    q.stage !== 'repair' &&
    !ent.attempts.some((a) => a.task === repair.id)
  return (
    <>
      <article className="panel">
        <header className={'spread ' + p.bar}>
          <strong>
            {stages[q.stage]} · {q.level}
          </strong>
          <span>Попытка {result?.number ?? attempts.length + 1}</span>
        </header>
        <div className={p.work}>
          <h1>{q.prompt}</h1>
          <div className={p.math}>{q.expression}</div>
          {result ? (
            <>
              <Result q={q} a={result} />
              <RecordLine a={result} />
              {result.result !== 'correct' && (
                <div className={p.hint}>
                  <strong>Проверьте этот шаг</strong>
                  <p>
                    {q.skill.id === 'section' && result.result === 'incorrect'
                      ? checkAnswer(
                          q.level,
                          q.choices[result.answer[0]!]!,
                          q.choices[q.solution[0]!]!,
                        )
                      : q.skill.trap}
                  </p>
                </div>
              )}
            </>
          ) : (
            <>
              <Choices
                q={q}
                answer={draft.answer}
                busy={busy}
                change={(answer) => void act('draft', { ...draft, answer })}
              />
              {q.stage === 'train' ? (
                draft.hint ? (
                  <p className={p.hint}>{q.hint}</p>
                ) : (
                  <button
                    disabled={busy}
                    className="text-link"
                    onClick={() => void act('draft', { ...draft, hint: true })}
                  >
                    <Lightbulb size={17} />
                    Подсказка
                  </button>
                )
              ) : (
                <p className="muted">Самостоятельное решение без подсказок</p>
              )}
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
              {showRepair && (
                <Link className="text-link" to={exercisePath(repair)}>
                  Новая задача · {q.level}
                </Link>
              )}
              {next ? (
                <Link className="primary" to={exercisePath(next)}>
                  {stages[next.stage]} · {next.level}
                  <ArrowRight size={16} />
                </Link>
              ) : (
                <Link className="primary" to={skillPath(q.topic, q.skill)}>
                  {q.stage === 'entry' ? 'К объяснению' : 'К занятию и плану'}
                  <ArrowRight size={16} />
                </Link>
              )}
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
      {result && (
        <Link className="text-link" to={skillPath(q.topic, q.skill)}>
          Метод и примеры <ArrowRight size={16} />
        </Link>
      )}
    </>
  )
}
function Results({ unit, skill }: { unit: Unit; skill?: Skill }) {
  const { ent } = useProgress()
  const first = ent.attempts.filter(
    (a) =>
      a.number === 1 &&
      a.topic === unit.topic.id &&
      courseTask(a.task) &&
      (!skill || courseTask(a.task)?.skill === skill),
  )
  return (
    <>
      <h2>Первые попытки</h2>
      <p>
        {skill ? 'Этот навык' : 'Занятия этого списка'}. Верные ответы без подсказки с первой
        попытки.
      </p>
      {levels.map((l) => {
        const rows = first.filter((a) => courseTask(a.task)?.level === l)
        const good = rows.filter((a) => a.result === 'correct' && !a.hint)
        return (
          <div key={l}>
            <div className="spread">
              <strong>Уровень {l}</strong>
              <span className="number">
                {rows.length ? good.length + ' из ' + rows.length : '—'}
              </span>
            </div>
            {rows.length > 0 && (
              <p>
                С помощью · {rows.filter((a) => a.hint).length} Пропуски ·{' '}
                {rows.filter((a) => a.result === 'skipped').length}
              </p>
            )}
          </div>
        )
      })}
      <p className={s.note}>
        Пропуски входят в общее число. Повтор знакомого вопроса сохраняется отдельно. Эти данные не
        определяют балл ЕНТ.
      </p>
      <Link className="text-link" to="/practice/journal">
        <History size={16} />
        Журнал практики
      </Link>
      <h2>Тема {num(unit.topic.number)}</h2>
      <TopicNotes topic={unit.topic.id} />
    </>
  )
}
function LessonBody({ skill, q }: { skill: Skill; q?: Exercise }) {
  const { ent } = useProgress()
  const due = scheduled(skill, ent.attempts)
  const now = useTime(due)
  const open = due !== undefined && now >= due
  const path = skillPath(exercise(skill, 'entry').topic, skill)
  if (q && (q.stage !== 'review' || open)) return <Work key={q.id} q={q} />
  return (
    <>
      <div className="spread">
        <h1>{skill.name}</h1>
        <Link className="text-link" to={exercisePath(exercise(skill, 'entry'))}>
          Входной вопрос <ArrowRight size={15} />
        </Link>
      </div>
      {q ? (
        <div className="panel pad">
          <h2>Повторение пока закрыто</h2>
          <Link className="text-link" to={path}>
            К объяснению
          </Link>
        </div>
      ) : (
        <>
          <div className="row">
            <Link className="primary" to={exercisePath(exercise(skill, 'train'))}>
              Тренировка · A <ArrowRight size={16} />
            </Link>
            <Link className="secondary" to={exercisePath(exercise(skill, 'control'))}>
              Самостоятельная работа
            </Link>
          </div>
          <Theory skill={skill} />
        </>
      )}
      <Plan skill={skill} open={open} due={due} />
    </>
  )
}
export function Course() {
  const params = useParams()
  const navigate = useNavigate()
  const unit = lessons.find((u) => u.topic.id === params.topic)
  const skill = unit?.skills.find((s) => s.id === params.skill)
  const experiment = skill && params.step === 'lab' && experimentFor(skill.id)
  if (skill && experiment) return <Laboratory skill={skill} experiment={experiment} />
  const q = skill && params.step ? courseTask('course-' + skill.id + '-' + params.step) : undefined
  if (!unit || (params.skill && !skill) || (params.step && (!q || q.skill !== skill)))
    return (
      <div className="fallback">
        <h1>Занятие не найдено</h1>
        <Link to="/program">К программе</Link>
      </div>
    )
  const { topic } = unit
  const root = lessonPath(topic.id)
  const back = skill ? (q ? skillPath(topic.id, skill) : root) : '/program/2026/topic/' + topic.id
  return (
    <div className={p.shell}>
      <aside className={p.rail}>
        <div className={s.rail}>
          <div className="eyebrow">Тема {num(topic.number)} · 2026</div>
          <h2 className={s.topic}>{topic.title}</h2>
          <nav aria-label="Навыки темы">
            <Link to={root} aria-current={!skill ? 'page' : undefined}>
              Все занятия
            </Link>
            {topic.id === 'algebraic' && <Link to="/lesson/quadratics">Квадратные уравнения</Link>}
            {unit.skills.map((item, i) => (
              <Link
                key={item.id}
                aria-current={item === skill ? 'page' : undefined}
                to={skillPath(topic.id, item)}
              >
                <span className="number">{num(i + 1)}</span>
                {item.name}
              </Link>
            ))}
          </nav>
          <Link className="text-link" to={topicPage(topic.id)}>
            Диагностика темы <ChevronRight size={16} />
          </Link>
        </div>
      </aside>
      <div className={p.center + ' ' + s.course}>
        <div className="spread">
          <Link className="text-link" to={back}>
            <ArrowLeft size={16} />
            {q ? 'К занятию' : skill ? 'Все занятия' : 'К теме'}
          </Link>
          <Link className="text-link" to="/diagnostics/route">
            Мой маршрут <ArrowRight size={16} />
          </Link>
        </div>
        <select
          className={p.mobile}
          aria-label="Выбрать навык"
          value={skill ? skillPath(topic.id, skill) : root}
          onChange={(e) => navigate(e.target.value)}
        >
          <option value={root}>Тема {num(topic.number)} · Все занятия</option>
          {unit.skills.map((item) => (
            <option key={item.id} value={skillPath(topic.id, item)}>
              {item.name}
            </option>
          ))}
        </select>
        {q && (
          <div className="eyebrow">
            Тема {num(topic.number)} · {skill?.name}
          </div>
        )}
        {skill ? <LessonBody key={skill.id} skill={skill} q={q} /> : <Menu unit={unit} />}
        <div className="spread">
          <small className="muted">Авторский материал MATH LAB · 2026</small>
          <Link className="text-link" to={topicPage(topic.id)}>
            К диагностике
          </Link>
        </div>
      </div>
      <aside className={p.side}>
        <Results unit={unit} skill={skill} />
      </aside>
    </div>
  )
}
