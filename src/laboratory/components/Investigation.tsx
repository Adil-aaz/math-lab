import { useRef, useState, type ReactNode } from 'react'
import { useMatch } from 'react-router'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { format } from '../length'
import s from './investigation.module.css'

export type ExperimentPlan = {
  explore: string
  question: string
  choices: string[]
  correct: number
  prepare: () => void
  instruction: string
  observed: boolean
  discovery: string
  principle: string
  symbols: string
  example: { prompt: string; steps: string[]; load: () => void }
  task: {
    prompt: string
    fields: { label: string; answer: number; error: string }[]
    solution: string
    load: () => void
  }
}

const steps = [
  'Исследование',
  'Ваша гипотеза',
  'Эксперимент',
  'Объяснение',
  'Формулы',
  'Разбор примера',
  'Решите сами',
  'Проверка',
]
const next = [
  'Выдвинуть гипотезу',
  'Проверить опытом',
  'Почему так?',
  'К формулам',
  'Разобрать пример',
  'Решить задачу',
]
export function readAnswer(raw: string) {
  const text = raw.trim().replace('−', '-').replace(',', '.')
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(text)) return null
  const n = Number(text)
  return Number.isFinite(n) ? n : null
}

// Пробные ответы остаются в состоянии станции. В журнал идут задания курса через прежний маршрут.
export function Investigation({
  plan,
  children,
  live,
}: {
  plan: ExperimentPlan
  children: ReactNode
  live?: ReactNode
}) {
  const room = useMatch('/world/:station')
  const [guided, guide] = useState(!!room)
  const [step, go] = useState(0)
  const [guess, predict] = useState<number>()
  const [draft, write] = useState<string[]>([])
  const panel = useRef<HTMLElement>(null)
  const { task, example } = plan
  const valid = task.fields.every((_, i) => readAnswer(draft[i] ?? '') !== null)
  const correct = task.fields.every(({ answer }, i) => readAnswer(draft[i] ?? '') === answer)
  function move(to: number) {
    if (to === 2 && step === 1) plan.prepare()
    if (to === 5) example.load()
    go(to)
    panel.current?.scrollIntoView({ block: 'nearest' })
  }
  return (
    <section
      ref={panel}
      aria-label="Исследование и расчёты"
      className={'panel ' + s.guide}
      data-guided={guided}
    >
      <div className={s.tabs}>
        <button aria-pressed={guided} onClick={() => guide(true)}>
          По шагам
        </button>
        <button aria-pressed={!guided} onClick={() => guide(false)}>
          Расчёты
        </button>
      </div>
      {!guided ? (
        children
      ) : (
        <div className={s.page}>
          <div className="spread">
            <h2>{steps[step]}</h2>
            <small>Шаг {step + 1} из 8</small>
          </div>
          {step === 0 && <p>{plan.explore}</p>}
          {step === 1 && (
            <>
              <p>{plan.question}</p>
              <div className={s.choices}>
                {plan.choices.map((text, i) => (
                  <button key={text} aria-pressed={guess === i} onClick={() => predict(i)}>
                    {text}
                  </button>
                ))}
              </div>
              <p>Выберите прогноз. На следующем шаге модель вернётся к условиям опыта.</p>
            </>
          )}
          {step === 2 && (
            <>
              <p>{plan.instruction}</p>
              <div role="status" className={s.note}>
                {plan.observed ? (
                  <>
                    <b>
                      {guess === plan.correct
                        ? 'Гипотеза подтвердилась.'
                        : 'Результат отличается от прогноза.'}
                    </b>{' '}
                    {plan.discovery}
                  </>
                ) : (
                  'Измените параметры на модели, чтобы проверить прогноз.'
                )}
              </div>
              <button className="text-link" onClick={plan.prepare}>
                <RotateCcw size={14} />
                Начать опыт заново
              </button>
            </>
          )}
          {step === 3 && (
            <>
              <p>{plan.discovery}</p>
              <p>{plan.principle}</p>
            </>
          )}
          {step === 4 && (
            <>
              <p>{plan.symbols}</p>
              {children}
            </>
          )}
          {step === 5 && (
            <>
              <p>{example.prompt}</p>
              <ol>
                {example.steps.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
              <button className="text-link" onClick={example.load}>
                <RotateCcw size={14} />
                Вернуть пример
              </button>
            </>
          )}
          {step === 6 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (valid) move(7)
              }}
            >
              <p>{task.prompt}</p>
              {task.fields.map(({ label }, i) => (
                <label key={label}>
                  {label}
                  <input
                    required
                    autoComplete="off"
                    value={draft[i] ?? ''}
                    onChange={(e) => {
                      const copy = draft.slice()
                      copy[i] = e.target.value
                      write(copy)
                    }}
                  />
                </label>
              ))}
              {draft.some((v) => v && readAnswer(v) === null) && (
                <p role="alert">Введите число без единицы измерения.</p>
              )}
              <button type="submit" disabled={!valid} className="primary">
                Проверить ответ
              </button>
              <small>Самопроверка без записи в журнал</small>
            </form>
          )}
          {step === 7 && (
            <>
              <h3 role="status">{correct ? 'Верно!' : 'Разберём ошибки'}</h3>
              {task.fields.map(({ label, answer, error }, i) => (
                <p key={label}>
                  <b>
                    {label} · {draft[i]}
                  </b>
                  <br />
                  {readAnswer(draft[i]!) === answer ? 'Верно.' : error}
                </p>
              ))}
              <details open={correct}>
                <summary>Решение</summary>
                <p>{task.solution}</p>
                <p>{task.fields.map((f) => f.label + ' = ' + format(f.answer)).join(' · ')}</p>
                <button className="text-link" onClick={task.load}>
                  Проверить на модели
                </button>
              </details>
            </>
          )}
          {live && [0, 2, 3].includes(step) && <div className={s.note}>{live}</div>}
          <div className={s.foot}>
            {step > 0 && (
              <button className="text-link" onClick={() => move(step - 1)}>
                <ArrowLeft size={15} />
                {step === 7 ? 'Исправить ответ' : 'Назад'}
              </button>
            )}
            {step < 6 && (
              <button
                className="primary"
                disabled={(step === 1 && guess === undefined) || (step === 2 && !plan.observed)}
                onClick={() => move(step + 1)}
              >
                {next[step]} <ArrowRight size={15} />
              </button>
            )}
            {step === 7 && (
              <button
                className="secondary"
                onClick={() => {
                  write([])
                  predict(undefined)
                  move(0)
                }}
              >
                Сначала
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
