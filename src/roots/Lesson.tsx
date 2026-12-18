import { AreaDiagram } from './AreaDiagram'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { Choices, useAttempt } from '../practice/Practice'
import { useProgress } from '../progress/useProgress'
import { complete } from '../practice/tasks'
import {
  baseRoot,
  rootTitle,
  rootTasks,
  stageNames,
  stages,
  stagePath,
  nextStage,
  squareReading,
  type RootQuestion,
  type Stage,
} from './model'
import s from './roots.module.css'

function Square({ area }: { area: number }) {
  const { side } = squareReading(area)
  const size = side * 22
  return (
    <svg
      viewBox="0 0 260 258"
      role="img"
      aria-label={'Квадрат площадью ' + area + ' квадратных единиц на сетке'}
    >
      <defs>
        <pattern
          id="unit-square"
          x="18"
          y="12"
          width="22"
          height="22"
          patternUnits="userSpaceOnUse"
        >
          <path d="M 22 0 H 0 V 22" fill="none" stroke="#6784a5" strokeWidth="1.3" />
        </pattern>
      </defs>
      <rect x="18" y="12" width="220" height="220" fill="#f6f9fd" />
      <rect x="18" y="12" width={size} height={size} fill="#ace4de" />
      <rect x="18" y="12" width="220" height="220" fill="url(#unit-square)" />
      <rect
        x="18"
        y="12"
        width={size}
        height={size}
        fill="none"
        stroke="#087967"
        strokeWidth="2.5"
      />
      <text x="18" y="251" fill="#334b66" fontSize="14">
        Клетка 1 см × 1 см
      </text>
    </svg>
  )
}

function Area({ initial }: { initial: number }) {
  const [area, setArea] = useState(initial)
  const m = squareReading(area)
  return (
    <section className={s.area} aria-label="Изменение площади квадрата">
      <Square area={area} />
      <div>
        <label htmlFor="square-area">
          Площадь квадрата <strong>{area} см²</strong>
        </label>
        <input
          id="square-area"
          type="range"
          min="0"
          max="100"
          value={area}
          onChange={(e) => setArea(Number(e.target.value))}
        />
        <div className={s.presets}>
          {[4, 9, 16, 25, 20].map((n) => (
            <button
              key={n}
              className="secondary"
              aria-pressed={area === n}
              onClick={() => setArea(n)}
            >
              {n} см²
            </button>
          ))}
        </div>
        <output aria-live="polite">
          Сторона {m.exact ? '=' : '≈'} {m.display} см
        </output>
        <p>
          {m.exact
            ? m.low + ' × ' + m.low + ' = ' + area
            : m.low +
              '² < ' +
              area +
              ' < ' +
              (m.low + 1) +
              '². Сторона между ' +
              m.low +
              ' и ' +
              (m.low + 1) +
              ' см.'}
        </p>
      </div>
    </section>
  )
}

const explanations: Partial<Record<Stage, string[]>> = {
  square: [
    'Возьмите число 3 и умножьте его на себя. Получится 3 × 3 = 9. Такой результат называют квадратом числа 3.',
    'Знак × означает «умножить», а = читается «равно». Короткая запись 3² читается «три в квадрате». Маленькая двойка справа вверху означает, что число взяли множителем два раза. Например, 5² = 5 × 5 = 25.',
  ],
  area: [
    'Представьте квадрат со стороной 3 см. В каждом ряду помещаются три клетки размером 1 × 1 см. Таких рядов тоже три. Всего 9 клеток, поэтому площадь равна 9 см².',
    'Сантиметрами измеряют длину. Знак см² обозначает квадратные сантиметры, которыми измеряют площадь. Передвиньте ползунок с 9 на 16 и сравните стороны.',
  ],
  meaning: [
    'Какой длины должна быть сторона, чтобы квадрат занял 9 клеток? Три, потому что 3 × 3 = 9. Запись √9 = 3 читается «квадратный корень из девяти равен трём».',
    'Неотрицательными называют ноль и числа больше нуля. Знак √ просит найти неотрицательное число, квадрат которого даёт число под знаком. Хотя (−3)² тоже равно 9, значением √9 является 3. √0 = 0.',
    '√4 = 2, ведь 2² = 4. √9 = 3, ведь 3² = 9. √16 = 4, ведь 4² = 16. √25 = 5, ведь 5² = 25. Проверьте каждую площадь на сетке.',
  ],
  between: [
    'У квадрата площадью 20 см² сторона длиннее 4 см и короче 5 см. Проверим соседние квадраты. 4² = 16, а 5² = 25. Поэтому 4 < √20 < 5. Знак < читается «меньше».',
    'Уточним границы. 4,4² = 19,36 и 4,5² = 20,25. Значит, √20 между 4,4 и 4,5. Можно повторять проверку с сотыми и тысячными.',
    '√20 — точная запись. √20 ≈ 4,472 — приближение до тысячных. Знак ≈ читается «приблизительно равно».',
  ],
  notation: [
    'В записи √(4 × 9) сначала вычислите всё под корнем. Скобки объединяют числа 4 и 9, знак × означает умножение. Получаем √36 = 6.',
    'В записи 2√9 число 2 стоит снаружи. Это короткая запись произведения 2 × √9 = 2 × 3 = 6. Чтобы прочитать выражение, посмотрите, какие числа входят под знак корня.',
  ],
  product: [
    'Сравните √(4 × 9) = √36 = 6 и √4 × √9 = 2 × 3 = 6. Почему два способа дают одно число? Произведение 2 × 3 положительно, а его квадрат равен 2 × 3 × 2 × 3 = 4 × 9.',
    'Теперь обозначим два числа буквами a и b. Пусть a ≥ 0 и b ≥ 0. Символ ≥ означает «больше или равно». Оба корня существуют, и их произведение неотрицательно.',
    'Если умножить √a · √b на себя, можно переставить множители и получить (√a · √a) · (√b · √b) = a · b. Точка означает умножение. Значит, √(ab) = √a · √b. Здесь ab — произведение a и b.',
    'Например, √12 = √(4 × 3) = 2√3. При нулевом множителе правило тоже работает. √(0 × 9) = 0 × 3 = 0.',
  ],
  sum: [
    'Проверьте сложение на знакомых числах. √(9 + 16) = √25 = 5. Если сначала извлечь корни и сложить стороны, получится 3 + 4 = 7.',
    'Проверка показывает причину. (3 + 4)² = 9 + 12 + 12 + 16 = 49. Появились два дополнительных произведения 3 × 4. Поэтому при сложении под корнем сначала складывайте числа.',
  ],
}

const examples = [
  {
    prompt: 'У квадратной клумбы площадь 81 м². Какова длина стороны?',
    steps: [
      'Выберите действие. Площадь получилась умножением стороны на себя, поэтому ищем квадратный корень из 81.',
      'Подберите число. 8² = 64, а 9² = 81. Длина стороны равна 9 м.',
      'Проверьте единицы и число. 9 м × 9 м = 81 м².',
    ],
  },
  {
    prompt: 'Как записать √72 точно и проще?',
    steps: [
      'Разложите 72 на множители. 72 = 36 × 2. Число 36 удобно, потому что 6² = 36.',
      'Извлеките корень из каждого множителя. √72 = √36 · √2 = 6√2.',
      'Проверьте. 6√2 · 6√2 = 36 × 2 = 72. Ответ положителен.',
    ],
  },
  {
    prompt: 'Между какими целыми числами находится √30?',
    steps: [
      'Найдите соседние полные квадраты. 5² = 25 и 6² = 36.',
      'Сравните площади. 25 < 30 < 36. Большему квадрату соответствует большая длина стороны.',
      'Получаем 5 < √30 < 6. Для ответа достаточно этих границ.',
    ],
  },
]
function Examples() {
  return (
    <div className={s.examples}>
      {examples.map((ex, i) => (
        <section key={ex.prompt}>
          <h3>
            {i + 1}. {ex.prompt}
          </h3>
          <ol>
            {ex.steps.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
function Question({ q }: { q: RootQuestion }) {
  const { draft, result, error, busy, act } = useAttempt(q)
  return (
    <div className={s.question}>
      <h2>{q.prompt}</h2>
      {result ? (
        <div aria-live="polite">
          <strong>{result.result === 'correct' ? 'Верно' : 'Разберите свой ответ'}</strong>
          <p>Ваш ответ — {q.choices[result.answer[0]!]}</p>
          <p>{q.feedback[result.answer[0]!]}</p>
          <p>{q.explanation}</p>
          <div className="row">
            <Link className="primary" to={stagePath(nextStage(q.stage)!)}>
              Дальше
            </Link>
            <button
              className="text-link"
              disabled={busy}
              onClick={() =>
                void act('draft', {
                  task: q.id,
                  startedAt: new Date().toISOString(),
                  hint: false,
                  answer: [],
                })
              }
            >
              Решить ещё раз
            </button>
          </div>
        </div>
      ) : (
        <>
          <Choices
            q={q}
            answer={draft.answer}
            busy={busy}
            change={(answer) => void act('draft', { ...draft, answer })}
          />
          {q.guided &&
            (draft.hint ? (
              <p className={s.hint}>{q.hint}</p>
            ) : (
              <button
                className="text-link"
                disabled={busy}
                onClick={() => void act('draft', { ...draft, hint: true })}
              >
                Подсказка
              </button>
            ))}
          <button
            className="primary"
            disabled={busy || !complete(q, draft.answer)}
            onClick={() => void act('answer')}
          >
            Проверить
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  )
}

export function RootLesson() {
  const { step = 'square' } = useParams()
  const stage = stages.find((name) => name === step)
  const { ent } = useProgress()
  if (!stage) return <Navigate to={baseRoot} replace />
  const i = stages.indexOf(stage),
    next = nextStage(stage)
  const q = rootTasks.find((item) => item.stage === stage)
  return (
    <div className={s.page}>
      <Link to="/" className="text-link">
        ← Главная
      </Link>
      <h1>{rootTitle}</h1>
      <article className={'panel ' + s.lesson}>
        <header>
          <small>
            Шаг {i + 1} из {stages.length} ·{' '}
            {q ? (q.guided ? 'Практика с подсказкой' : 'Самостоятельная работа') : 'Урок'}
          </small>
          <h2>{stageNames[i]}</h2>
        </header>
        {explanations[stage]?.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {['area', 'meaning', 'between'].includes(stage) && (
          <Area key={stage} initial={stage === 'between' ? 20 : 9} />
        )}
        {(stage === 'square' || stage === 'sum') && (
          <figure className={s.demonstration}>
            <AreaDiagram split={stage === 'sum'} />
            <figcaption>
              {stage === 'sum'
                ? 'Два прямоугольника площадью 12 каждый дополняют квадраты площадью 9 и 16 до площади 49.'
                : 'В каждом из трёх рядов по три клетки.'}
            </figcaption>
          </figure>
        )}
        {stage === 'examples' && <Examples />}
        {q && <Question key={q.id} q={q} />}
        {stage === 'finish' && (
          <>
            <p>
              Самостоятельные задачи. Здесь показан результат последней попытки по каждой задаче.
            </p>
            {rootTasks
              .filter((t) => !t.guided)
              .map((t) => {
                const last = ent.attempts.filter((a) => a.task === t.id).at(-1)
                return (
                  <Link key={t.id} className="secondary" to={stagePath(t.stage)}>
                    {stageNames[stages.indexOf(t.stage)]} ·{' '}
                    {last
                      ? last.result === 'correct'
                        ? 'верно'
                        : 'есть ошибка'
                      : 'ещё нет ответа'}
                  </Link>
                )
              })}
            <Link to="/practice/journal" className="text-link">
              Журнал попыток
            </Link>
          </>
        )}
        <div className="spread">
          {i > 0 && (
            <Link className="text-link" to={stagePath(stages[i - 1]!)}>
              ← Назад
            </Link>
          )}
          {next && !q && (
            <Link className="primary" to={stagePath(next)}>
              {stageNames[i + 1]} →
            </Link>
          )}
        </div>
      </article>
    </div>
  )
}
