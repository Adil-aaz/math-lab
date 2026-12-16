import { useState, useRef } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Box } from 'lucide-react'
import { basics, methods, concepts, explain, examples, type Check } from './lesson'
import { initial, measure, type Settings } from './mathematics'
import { SectionSvg } from './SectionSvg'
import s from './lesson.module.css'

function Checkpoint({ items, finish, next }: { items: Check[]; finish: string; next: () => void }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const q = items[index]!
  const choice = answers[index]
  return (
    <div className={s.block}>
      <div className="spread">
        <strong>
          Вопрос {index + 1} из {items.length}
        </strong>
        <small className="muted">Без записи в журнал</small>
      </div>
      <p>{q.prompt}</p>
      <div className={s.options} role="group" aria-label="Варианты ответа">
        {q.choices.map(([label], i) => (
          <button
            key={label}
            className="secondary"
            aria-pressed={choice === i}
            onClick={() => setAnswers({ ...answers, [index]: i })}
          >
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {choice !== undefined && (
          <div className={s.feedback} key={index}>
            <p>
              <strong>{choice === q.correct ? 'Верно. ' : 'Проверьте ход мысли. '}</strong>
              {q.choices[choice]![1]}
            </p>
            <p>
              <b>Ещё одна задача. </b>
              {q.retry[0]}
            </p>
            <details>
              <summary>Сверить решение</summary>
              <p>{q.retry[1]}</p>
            </details>
          </div>
        )}
      </div>
      <div className="spread">
        <button className="text-link" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Назад
        </button>
        <button
          className="primary"
          disabled={choice !== q.correct}
          onClick={() => (index + 1 === items.length ? next() : setIndex(index + 1))}
        >
          {index + 1 === items.length ? finish : 'Дальше'} <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}

const parts = ['Основы', 'На модели', 'Примеры', 'Выбор метода', 'Самостоятельно']

export function AxialLesson() {
  const [part, select] = useState(0)
  const [solid, choose] = useState<Settings['solid']>('cone')
  const [step, show] = useState(0)
  const [example, pick] = useState(0)
  const [shown, reveal] = useState(0)
  const head = useRef<HTMLElement>(null)
  const focus = concepts[step]![0]
  const m = measure({ ...initial, solid })
  const problem = examples[example]!
  const compare = (i: number) =>
    ['body', 'slant', 'cut', 'triangle', 'area'].includes(concepts[i]![0])
  function move(direction: 1 | -1) {
    if (compare(step) && m.cone === (direction === 1)) {
      choose(m.cone ? 'cylinder' : 'cone')
      return
    }
    const next = step + direction
    if (next < 0 || next === concepts.length) return go(next < 0 ? 0 : 2)
    show(next)
    choose(direction === -1 && compare(next) ? 'cylinder' : 'cone')
  }
  function go(i: number) {
    select(i)
    head.current?.scrollIntoView({ block: 'start' })
  }
  return (
    <section ref={head} className={s.lesson} aria-label="Урок о сечениях">
      <div className="spread">
        <h2>От формы к решению</h2>
        <Link
          className="secondary"
          to={part === 1 ? 'lab?solid=' + solid + '&part=' + focus : 'lab'}
        >
          <Box size={17} />
          Открыть 3D-лабораторию
        </Link>
      </div>
      <div role="group" aria-label="Этапы урока" className={s.tabs}>
        {parts.map((label, i) => (
          <button key={label} aria-pressed={i === part} onClick={() => go(i)}>
            {i + 1}. {label}
          </button>
        ))}
      </div>
      <div hidden={part !== 0}>
        <p>
          Какую фигуру увидим, если разрезать вафельный рожок или банку точно через середину вдоль
          оси? Сначала вспомним, как измерять длины и площади.
        </p>
        <Checkpoint items={basics} finish="К фигурам" next={() => go(1)} />
      </div>
      {part === 1 && (
        <>
          <div className={s.tabs} role="group" aria-label="Части фигуры">
            {concepts.map(([id, title], i) => (
              <button key={id} aria-pressed={i === step} onClick={() => show(i)}>
                {title}
              </button>
            ))}
          </div>
          <figure className={s.visual}>
            <div className={s.tabs} role="group" aria-label="Сравните тела">
              <button aria-pressed={m.cone} onClick={() => choose('cone')}>
                Конус
              </button>
              <button aria-pressed={!m.cone} onClick={() => choose('cylinder')}>
                Цилиндр
              </button>
            </div>
            <SectionSvg m={m} focus={focus} />
            <figcaption aria-live="polite">
              <b>{concepts[step]![1]}. </b>
              {explain(focus, m.cone)}
            </figcaption>
          </figure>
          <div className="spread">
            <button className="text-link" onClick={() => move(-1)}>
              Назад
            </button>
            <button className="primary" onClick={() => move(1)}>
              {compare(step) && m.cone
                ? 'Сравнить с цилиндром'
                : step + 1 < concepts.length
                  ? 'Далее · ' + concepts[step + 1]![1]
                  : 'К примерам'}{' '}
              <ArrowRight size={16} />
            </button>
          </div>
        </>
      )}
      {part === 2 && (
        <>
          <div className={s.tabs} role="group" aria-label="Разобранные задачи">
            {examples.map((item, i) => (
              <button
                key={item.given}
                aria-pressed={i === example}
                onClick={() => {
                  pick(i)
                  reveal(0)
                }}
              >
                Пример {i + 1}
              </button>
            ))}
          </div>
          <p>
            <b>Дано. </b>
            {problem.given}
          </p>
          <p>
            <b>Найти. </b>
            {problem.find}.
          </p>
          <figure className={s.visual}>
            <SectionSvg m={measure(problem.model)} focus={problem.focus} symbols />
            <figcaption>
              <b>Как выбрать метод. </b>
              {problem.method}
            </figcaption>
          </figure>
          <div aria-live="polite" className={s.steps}>
            {problem.steps.slice(0, shown).map((line, i) => (
              <p key={line}>
                <b>{i + 1}. </b>
                {line}
              </p>
            ))}
            {shown === problem.steps.length && (
              <div className={s.feedback}>
                <p>
                  <b>
                    Ответ — {problem.answer} {problem.unit}.
                  </b>
                </p>
                <p>
                  <b>Проверка. </b>
                  {problem.check}
                </p>
              </div>
            )}
          </div>
          <div className="spread">
            <button
              className="secondary"
              onClick={() => reveal(shown === problem.steps.length ? 0 : shown + 1)}
            >
              {shown === problem.steps.length
                ? 'Скрыть вычисления'
                : shown
                  ? 'Продолжить вычисления'
                  : 'Начать вычисления'}
            </button>
            <button
              className="text-link"
              onClick={() => {
                if (example + 1 === examples.length) go(3)
                else {
                  pick(example + 1)
                  reveal(0)
                }
              }}
            >
              {example + 1 === examples.length ? 'Выбрать метод' : 'К следующему примеру'}{' '}
              <ArrowRight size={16} />
            </button>
          </div>
        </>
      )}
      <div hidden={part !== 3}>
        <p>
          Сначала определите, что ищете. Затем выберите способ решения. Объяснение появится после
          ответа.
        </p>
        <Checkpoint items={methods} finish="К задачам" next={() => go(4)} />
      </div>
      {part === 4 && (
        <>
          <p>
            Теперь решите три задачи без подсказок. Выберите уровень. Ответ и разбор появятся после
            проверки. В журнале сохранятся первая попытка и повторы.
          </p>
          <div className="row">
            {['A', 'B', 'C'].map((level) => (
              <Link className="primary" key={level} to={'control-' + level}>
                Задача {level}
              </Link>
            ))}
          </div>
          <p>Для повторения через 72 часа ответьте на все три задачи без пропусков.</p>
        </>
      )}
    </section>
  )
}
