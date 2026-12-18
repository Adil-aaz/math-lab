import { useRef, useState } from 'react'
import { ArrowRight, Lightbulb } from 'lucide-react'
import { readAnswer } from '../../components/Investigation'
import { SectionSvg } from './SectionSvg'
import { feedback, nextProblem, problem, skills, type Result } from './practiceModel'
import s from './lesson.module.css'

type Round = Pick<Result, 'index' | 'repeat'>

function Question({ index, repeat, finish }: Round & { finish: (r: Result) => void }) {
  const task = problem(index, repeat)
  const [draft, write] = useState('')
  const [submitted, submit] = useState<number>()
  const [hint, showHint] = useState(false)
  const [mistake, mark] = useState(false)
  const [reveal, solve] = useState(false)
  const [why, choose] = useState<number>()
  const answer = readAnswer(draft)
  const valid = answer !== null && answer > 0
  const correct = submitted === task.answer
  const wrong = submitted !== undefined && !correct
  const reason = why === undefined ? undefined : task.reasons?.[why]
  const done = correct && (!task.reasons || reason?.correct)
  const independent = !hint && !mistake
  const aided = !independent && !repeat
  return (
    <>
      <div className="spread">
        <h3>
          {repeat
            ? 'Ещё одна задача · ' + skills[index]
            : 'Задача ' + (index + 1) + ' из ' + skills.length}
        </h3>
        <small className="muted">Без записи в журнал</small>
      </div>
      {index === 0 && !repeat && (
        <p>
          Вводите ответ числом. Если понадобится подсказка или вы ошибётесь, после четырёх задач
          будет ещё один пример на тот же навык.
        </p>
      )}
      <p>{task.prompt}</p>
      {!correct ? (
        <form
          className={s.entry}
          onSubmit={(event) => {
            event.preventDefault()
            if (!valid) return
            submit(answer)
            if (answer !== task.answer) mark(true)
          }}
        >
          <label>
            Ответ, {task.unit}
            <input
              value={draft}
              onChange={(e) => {
                write(e.target.value)
                submit(undefined)
              }}
              inputMode="decimal"
              autoComplete="off"
              aria-invalid={!!draft && !valid}
            />
          </label>
          <button className="primary" type="submit" disabled={!valid}>
            Проверить число
          </button>
          {task.hint && !hint && !repeat && !reveal && (
            <button type="button" className="text-link" onClick={() => showHint(true)}>
              <Lightbulb size={16} />
              Подсказка
            </button>
          )}
          {!!draft && !valid && (
            <p role="alert">Введите положительное число без единиц измерения.</p>
          )}
        </form>
      ) : (
        <p role="status">
          <b className={s.correct}>
            {task.reasons ? 'Число верно' : 'Верно'} · {task.answer} {task.unit}
          </b>
        </p>
      )}
      {hint && !correct && !reveal && (
        <div className={s.foundation}>
          <SectionSvg m={task.model} focus={index === 0 ? 'area' : 'triangle'} symbols />
          <p>{task.hint}</p>
        </div>
      )}
      {wrong && (
        <div className={s.feedback} role="status">
          <p>
            <b>
              Проверьте ответ {submitted} {task.unit}.{' '}
            </b>
            {feedback(task, submitted)}
          </p>
          {!reveal && (
            <button className="text-link" onClick={() => solve(true)}>
              Показать разбор
            </button>
          )}
        </div>
      )}
      {correct && task.reasons && (
        <div className={s.options} role="group" aria-label="Обоснование">
          <p>Как по сечению цилиндра найти вертикальный катет в половине сечения конуса?</p>
          {task.reasons.map((r, i) => (
            <button
              className="secondary"
              key={r.text}
              disabled={!!reason?.correct}
              aria-pressed={i === why}
              onClick={() => {
                choose(i)
                if (!r.correct) mark(true)
              }}
            >
              {r.text}
            </button>
          ))}
          {reason && <p role="status">{reason.explanation}</p>}
        </div>
      )}
      {(done || reveal) && (
        <div className={s.solution}>
          <b>Разбор по шагам</b>
          <div className={s.foundation}>
            <SectionSvg m={task.model} focus={index === 0 ? 'area' : 'triangle'} />
            <ol>
              {task.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          {!done && !correct && <p>Теперь введите ответ и проверьте его.</p>}
        </div>
      )}
      {done && (
        <>
          {aided && <p>После основных задач вернёмся к этому способу на других числах.</p>}
          <button className="primary" onClick={() => finish({ index, repeat, independent })}>
            {index === skills.length - 1 || repeat ? 'Продолжить' : 'Следующая задача'}{' '}
            <ArrowRight size={16} />
          </button>
        </>
      )}
    </>
  )
}

export function Practice({ review }: { review: (index: number) => void }) {
  const [results, save] = useState<Result[]>([])
  const current = nextProblem(results)
  const panel = useRef<HTMLElement>(null)
  const revisit = results.find((row) => row.repeat && !row.independent)
  function update(rows: Result[]) {
    save(rows)
    panel.current?.scrollIntoView({ block: 'start' })
  }
  return (
    <section className={s.practice} aria-label="Практика без вариантов" ref={panel}>
      {current ? (
        <Question {...current} key={results.length} finish={(row) => update([...results, row])} />
      ) : (
        <>
          <h3>Итоги практики</h3>
          <ul>
            {skills.map((skill, i) => {
              const last = results.filter((row) => row.index === i).at(-1)!
              return (
                <li key={skill}>
                  <span>{skill}</span>
                  <b>
                    {!last.independent
                      ? 'С разбором'
                      : last.repeat
                        ? 'Самостоятельно на новых данных'
                        : 'С первой попытки'}
                  </b>
                </li>
              )
            })}
          </ul>
          {revisit ? (
            <>
              <p>
                На повторе снова понадобилась помощь. Вернитесь к первому трудному шагу, затем
                попробуйте самостоятельную работу.
              </p>
              <button className="secondary" onClick={() => review(revisit.index)}>
                {
                  [
                    'Повторить расчёт ширины среза',
                    'Повторить поиск образующей',
                    'Повторить поиск высоты конуса',
                    'Сравнить сечения двух тел',
                  ][revisit.index]
                }
              </button>
            </>
          ) : (
            <p>Теперь проверьте себя на задачах A, B и C ниже. Решайте без подсказок.</p>
          )}
          <button className="text-link" onClick={() => update([])}>
            Пройти те же задачи заново
          </button>
        </>
      )}
    </section>
  )
}
