import s from './lesson.module.css'

const ideas = {
  circle: [
    'Центр и край',
    'От центра О до края круга 3 см. Это радиус. Два таких отрезка на одной прямой образуют диаметр длиной 3 + 3 = 6 см.',
  ],
  double: [
    'Половина и удвоение',
    'Разделим 6 клеток на две равные части. В каждой 6 ÷ 2 = 3 клетки. А если взять два ряда по 6 клеток, получим 6 × 2 = 12.',
  ],
  rectangle: [
    'Как измерить площадь',
    'У каждой клетки сторона 1 см. В одном ряду 4 клетки, а рядов 3. Внутри 4 × 3 = 12 клеток. Значит, площадь равна 12 см².',
  ],
  triangle: [
    'Две равные части',
    'Диагональ разделила прямоугольник на два одинаковых треугольника. Площадь одного равна 4 × 3 ÷ 2 = 6 см². Так считают площадь любого треугольника по основанию и высоте к нему.',
  ],
  right: [
    'Прямой угол',
    'Маленький квадрат отмечает угол в 90°, как у листа бумаги. Две стороны, которые его образуют, называют катетами. Сторона напротив — гипотенуза.',
  ],
  length: [
    'Теорема Пифагора',
    'У прямоугольного треугольника с катетами 3 и 4 квадрат гипотенузы равен 3 × 3 + 4 × 4 = 25. Число 5 при умножении на себя даёт 25. Значит, длина равна √25 = 5.',
  ],
}
export type Idea = keyof typeof ideas

function Sketch({ idea }: { idea: Idea }) {
  if (idea === 'circle')
    return (
      <>
        <circle cx="100" cy="69" r="54" fill="#e1edff" stroke="#7193c6" strokeWidth="1.5" />
        <path d="M46 69H100" stroke="#2057cf" strokeWidth="4" />
        <path d="M100 69H154" stroke="#007861" strokeWidth="4" />
        <circle cx="100" cy="69" r="4" fill="currentColor" />
        <text x="100" y="90">
          О
        </text>
        <text x="74" y="60">
          3
        </text>
        <text x="126" y="60">
          3
        </text>
        <path d="M46 132v6H154v-6" fill="none" stroke="currentColor" />
        <text x="100" y="155">
          6 см
        </text>
      </>
    )
  if (idea === 'double')
    return (
      <>
        {[0, 1].map((row) => (
          <g key={row}>
            {Array.from({ length: 6 }, (_, i) => (
              <rect
                key={i}
                x={20 + 27 * i}
                y={48 + row * 34}
                width="24"
                height="24"
                rx="2"
                fill={i < 3 ? '#c7dbff' : '#94dfcc'}
                stroke={i < 3 ? '#3767bd' : '#007861'}
              />
            ))}
          </g>
        ))}
        <text x="60" y="36">
          3
        </text>
        <text x="140" y="36">
          3
        </text>
        <text x="100" y="132">
          6 + 6
        </text>
      </>
    )
  const grid = idea === 'rectangle' || idea === 'triangle'
  return (
    <>
      {grid && <rect x="40" y="32" width="132" height="99" fill="#e1edff" stroke="#557ebd" />}
      {idea !== 'rectangle' && (
        <path d="M40 32V131H172Z" fill="#b8e8df" stroke="#007861" strokeWidth="2" />
      )}
      {grid ? (
        <path
          d="M73 32V131 M106 32V131 M139 32V131 M40 65H172 M40 98H172"
          fill="none"
          stroke="#7897ba"
        />
      ) : (
        <path d="M40 118H53V131" stroke="#27579d" strokeWidth="2" fill="none" />
      )}
      {!grid && (
        <text transform="translate(115 76) rotate(36.87)">
          {idea === 'right' ? 'Гипотенуза' : '5'}
        </text>
      )}
      <text x="24" y="86">
        3
      </text>
      <text x="106" y="151">
        4
      </text>
    </>
  )
}
export function Foundation({ idea }: { idea: Idea }) {
  const [title, description] = ideas[idea]
  return (
    <div className={s.foundation}>
      <svg
        viewBox="0 0 200 164"
        role="img"
        aria-label={title}
        fontSize={14}
        textAnchor="middle"
        fill="currentColor"
      >
        <Sketch idea={idea} />
      </svg>
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  )
}
