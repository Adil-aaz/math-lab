import { useState } from 'react'
import s from './lesson.module.css'

export function Formula() {
  return (
    <div className={s.text}>
      <h2>Как получить формулу корней</h2>
      <p>
        Корень — это число, при подстановке которого обе части уравнения равны. Будем искать
        действительные корни. Перенесём все члены влево и приведём подобные.
      </p>
      <div className={s.equation}>ax² + bx + c = 0, a ≠ 0</div>
      <p>
        Коэффициент a стоит при x², b — при x, а c не содержит x. Если a = 0, квадратный член
        исчезает. Тогда делить на 2a нельзя. Если пропущено слагаемое с x или свободный член,
        соответствующий коэффициент равен нулю.
      </p>
      <h3>1. Соберём квадрат суммы</h3>
      <p>
        Хотим получить слева (2ax + b)². Его первый член равен 4a²x². Поэтому умножаем обе части на
        4a. Множитель ненулевой, и это действие обратимо.
      </p>
      <div className={s.line}>4a²x² + 4abx + 4ac = 0</div>
      <p>Вычтем 4ac и прибавим b² к обеим частям. Слева появились все три члена квадрата суммы.</p>
      <div className={s.line}>
        4a²x² + 4abx + b² = b² − 4ac
        <br />
        (2ax + b)² = D, D = b² − 4ac
      </div>
      <h3>2. Определим число корней</h3>
      <p>
        Число D называется дискриминантом. При D &lt; 0 квадрат не может ему равняться. При D = 0
        выражение 2ax + b равно нулю. При D &gt; 0 существуют два значения с одним и тем же
        квадратом.
      </p>
      <div className={s.line}>2ax + b = ±√D, D ≥ 0</div>
      <h3>3. Выразим x</h3>
      <p>
        Вычитаем b, затем делим обе части на 2a. Деление относится ко всему числителю. При D = 0
        ветви со знаками плюс и минус совпадают.
      </p>
      <div className={s.equation}>
        x ={' '}
        <span className={s.fraction}>
          <span>−b ± √D</span>
          <span>2a</span>
        </span>
      </div>
      <p>
        Если b = −5, то −b = 5 и b² = (−5)² = 25. Скобки при подстановке отрицательного числа
        помогают сохранить знак.
      </p>
    </div>
  )
}

export function parabola(c: number) {
  const d = 16 - 4 * c
  return { d, roots: d < 0 ? [] : d === 0 ? [2] : [2 - Math.sqrt(4 - c), 2 + Math.sqrt(4 - c)] }
}
const X = (x: number) => 118 + x * 78
const Y = (y: number) => 176 - y * 20
const number = (v: number) => v.toLocaleString('ru-RU', { maximumFractionDigits: 3 })
export function Graph() {
  const [c, setC] = useState(3)
  const { d, roots } = parabola(c)
  const message = ['Действительных корней нет', 'Один корень', 'Два разных корня'][roots.length]
  const values = roots
    .map(
      (x, i) =>
        'x' +
        (roots.length > 1 ? ['₁', '₂'][i] : '') +
        (Number.isInteger(x) ? ' = ' : ' ≈ ') +
        number(x),
    )
    .join(' · ')
  return (
    <div className={s.graph}>
      <div className={s.plotHeader}>
        <h2>y = x² − 4x {c === 0 ? '' : c < 0 ? '− 1' : '+ ' + c}</h2>
        <strong>D = {d}</strong>
      </div>
      <svg viewBox="0 0 552 300" role="img" aria-label={'Парабола. ' + message + '. ' + values}>
        <defs>
          <clipPath id="plot">
            <rect x="30" y="8" width="504" height="278" />
          </clipPath>
        </defs>
        <g stroke="#dce5f0" strokeWidth="1">
          {[-1, 0, 1, 2, 3, 4, 5].map((x) => (
            <path key={x} d={'M' + X(x) + ' 8V286'} />
          ))}
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={'M30 ' + Y(i - 5) + 'H534'} />
          ))}
        </g>
        <g stroke="#627796" fill="none" strokeWidth="1.5">
          <path d="M30 176H536l-8 -4m8 4 -8 4M118 286V6l-4 8m4 -8 4 8" />
        </g>
        <g fontSize="14" fill="#506582" textAnchor="middle">
          {[-1, 0, 1, 2, 3, 4, 5].map((x) => (
            <text key={x} x={X(x) - (x === 0 ? 11 : 0)} y={x * x - 4 * x + c < 0 ? 163 : 196}>
              {x}
            </text>
          ))}
          {[-4, -2, 2, 4, 6].map((y) => (
            <text key={y} x={y > c ? 136 : 101} y={Y(y) + 5}>
              {y}
            </text>
          ))}
          <text x="544" y="169">
            x
          </text>
          <text x="135" y="15">
            y
          </text>
        </g>
        <g clipPath="url(#plot)">
          <path stroke="#879bb8" strokeDasharray="5 5" d={'M' + X(2) + ' 8V286'} />
          <path
            stroke="#2459cd"
            strokeWidth="3.5"
            fill="none"
            d={
              'M' +
              X(-2) +
              ' ' +
              Y(c + 12) +
              'Q' +
              X(2) +
              ' ' +
              Y(c - 20) +
              ' ' +
              X(6) +
              ' ' +
              Y(c + 12)
            }
          />
          <circle cx={X(2)} cy={Y(c - 4)} r="5" fill="#2459cd" />
          {roots.map((x) => (
            <circle
              key={x}
              cx={X(x)}
              cy={Y(0)}
              r="6"
              fill="#007967"
              stroke="white"
              strokeWidth="2"
            />
          ))}
        </g>
      </svg>
      <div className={s.slider}>
        <label htmlFor="constant">c = {c}</label>
        <input
          type="range"
          id="constant"
          aria-label="Свободный член c"
          value={c}
          min="-1"
          max="7"
          step="1"
          onChange={(e) => setC(Number(e.target.value))}
        />
      </div>
      <div className={s.presets}>
        {[3, 4, 5].map((n) => (
          <button className="secondary" key={n} aria-pressed={n === c} onClick={() => setC(n)}>
            c = {n}
          </button>
        ))}
      </div>
      <div className={s.caption} aria-live="polite">
        <strong>{message}</strong> {values}
        <p>
          Вершина (2, {c - 4}) {c === 4 ? 'лежит на оси x' : c < 4 ? 'ниже оси x' : 'выше оси x'}.
          Дискриминант D = 16 − 4c = {d}.
        </p>
      </div>
      <p>
        Подвигайте ползунок. Запись y = (x − 2)² + c − 4 показывает, что при увеличении c на единицу
        вся парабола поднимается на единицу. Корни находятся там, где y = 0. При c = 4 две точки
        сливаются в одну, а при c &gt; 4 пересечений больше нет.
      </p>
    </div>
  )
}
const worked = [
  {
    name: 'Разложение',
    equation: 'x² − 5x + 6 = 0',
    steps: [
      [
        'Выбор метода',
        'Коэффициент при x² равен 1. Попробуем подобрать целые корни. Раскрытие (x − p)(x − q) даёт x² − (p + q)x + pq. Поэтому нужны сумма 5 и произведение 6.',
      ],
      [
        'Подбор пары',
        'У пары 1 и 6 сумма 7, а у 2 и 3 сумма 5. Значит x² − 5x + 6 = (x − 2)(x − 3).',
      ],
      [
        'Нулевое произведение',
        'Если оба множителя отличны от нуля, их произведение не равно нулю. Поэтому x − 2 = 0 или x − 3 = 0. Корни равны 2 и 3.',
      ],
      [
        'Проверка',
        'При x = 2 получаем 4 − 10 + 6 = 0. При x = 3 получаем 9 − 15 + 6 = 0. Оба значения подходят.',
      ],
    ],
  },
  {
    name: 'Дискриминант',
    equation: '2x² + 3x − 2 = 0',
    steps: [
      [
        'Выбор метода',
        'Старший коэффициент отличен от 1. Общая формула позволит обойтись без подбора дробных корней. Здесь a = 2, b = 3, c = −2.',
      ],
      [
        'Считаем D',
        'D = 3² − 4 · 2 · (−2) = 9 + 16 = 25. Он положительный, поэтому ждём два разных корня.',
      ],
      [
        'Обе ветви',
        'x = (−3 ± 5) / 4. Получаем x₁ = 2 / 4 = ½ и x₂ = −8 / 4 = −2. На 4 делим весь числитель.',
      ],
      [
        'Проверка',
        'При x = ½ получаем ½ + 3/2 − 2 = 0. При x = −2 получаем 8 − 6 − 2 = 0. Ни один корень не потерян.',
      ],
    ],
  },
]
export function Methods() {
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(1)
  const item = worked[index]!
  return (
    <div className={s.text}>
      <div className={s.presets}>
        {worked.map((ex, i) => (
          <button
            key={i}
            className="secondary"
            aria-pressed={i === index}
            onClick={() => {
              setIndex(i)
              setShown(1)
            }}
          >
            {ex.name}
          </button>
        ))}
      </div>
      <div className={s.equation}>{item.equation}</div>
      {item.steps.slice(0, shown).map(([name, explain], i) => (
        <div key={i}>
          <h3>
            {i + 1}. {name}
          </h3>
          <p>{explain}</p>
        </div>
      ))}
      <div className="row">
        {shown < 4 && (
          <button className="primary" onClick={() => setShown(shown + 1)}>
            Следующий шаг
          </button>
        )}
        {shown === 4 && index === 0 && (
          <button
            className="primary"
            onClick={() => {
              setIndex(1)
              setShown(1)
            }}
          >
            Второй пример
          </button>
        )}
        {shown > 1 && (
          <button className="text-link" onClick={() => setShown(1)}>
            С начала
          </button>
        )}
      </div>
      <h2>Как выбрать подход</h2>
      <p>
        При c = 0 вынесите x за скобки. Деление на x может лишить вас корня 0. При b = 0 выразите x²
        и проверьте знак правой части. Например, из x² = 9 получаем 3 и −3.
      </p>
      <p>
        Если виден полный квадрат, используйте его. В остальных случаях подходит дискриминант. В
        дробном уравнении заранее исключите все нули знаменателя. Сокращение не отменяет этого
        ограничения.
      </p>
      <h3>Как работать с параметром</h3>
      <p>
        Сначала проверьте, что a ≠ 0. Для двух различных действительных корней нужно D &gt; 0. При D
        = 0 корни совпадают. Если важны знаки, удобно применить теорему Виета.
      </p>
      <div className={s.line}>
        a(x − x₁)(x − x₂) = ax² + bx + c<br />
        x₁ + x₂ = −b/a, x₁x₂ = c/a
      </div>
      <p>
        Раскройте скобки и сравните коэффициенты при x и свободные члены. Положительное произведение
        означает одинаковые знаки, а сумма различает два положительных и два отрицательных корня.
        Нулевое произведение даёт хотя бы один нулевой корень.
      </p>
      <p>
        Например, для x² − 4x + t = 0 сумма равна 4. Потребуем t &gt; 0 и 16 − 4t &gt; 0. Оба корня
        различны и положительны при 0 &lt; t &lt; 4. Проверка концов обязательна. При t = 0 один
        корень нулевой, при t = 4 оба равны 2.
      </p>
    </div>
  )
}
