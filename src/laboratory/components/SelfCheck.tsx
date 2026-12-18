import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import s from '../laboratory.module.css'

export type Question<T> = {
  prompt: string
  options: string[]
  answer: number
  reason: string
  mistakes?: Record<string, string>
  retry?: string
  dimensions: T
}
export function SelfCheck<T>({
  questions,
  apply,
  practice,
}: {
  questions: Question<T>[]
  apply: (dims: T) => void
  practice: string
}) {
  const [step, setStep] = useState(0)
  const [answer, setAnswer] = useState<number>()
  const question = questions[step]!
  const correct = answer === question.answer
  return (
    <section className={'panel ' + s.check} aria-label="Самопроверка">
      <div>
        <h2>Проверьте себя</h2>
        <p>Без записи в журнал</p>
      </div>
      <div>
        <p>{question.prompt}</p>
        <div className="row">
          {question.options.map((option, i) => (
            <button
              key={option}
              className="secondary"
              aria-pressed={answer === i}
              onClick={() => setAnswer(i)}
            >
              {option}
            </button>
          ))}
        </div>
        {answer !== undefined && (
          <>
            <p aria-live="polite">
              <strong className={correct ? s.green : s.blue}>
                {correct ? 'Верно. ' : 'Попробуйте ещё раз. '}
              </strong>
              {correct
                ? question.reason
                : (question.mistakes?.[question.options[answer]!] ?? question.reason)}
            </p>
            {!correct && question.retry && <p>{question.retry}</p>}
            <div className="row">
              <button className="text-link" onClick={() => apply(question.dimensions)}>
                Показать на модели
              </button>
              {correct &&
                (step + 1 < questions.length ? (
                  <button
                    className="text-link"
                    onClick={() => {
                      setStep(step + 1)
                      setAnswer(undefined)
                    }}
                  >
                    Следующий вопрос <ArrowRight size={15} />
                  </button>
                ) : (
                  <Link className="text-link" to={practice}>
                    К тренировке <ArrowRight size={15} />
                  </Link>
                ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
