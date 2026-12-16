import { Link } from 'react-router'
import { Box } from 'lucide-react'
import type { Point } from '../../types'
import { placeLabels } from '../../core/labels'
import { section } from './geometry'
import { measure, initial, type Measures } from './mathematics'
import s from '../../../course/course.module.css'

// Смотрим перпендикулярно секущей плоскости. Поворот вокруг оси не меняет этот вид.
export function SectionSvg({ m }: { m: Measures }) {
  const { strokes, outline, labels } = section(m, 0)
  const k = Math.min(334 / m.diameter, 232 / m.h)
  const project = ([x, y]: Point) => ({ x: 230 + k * x, y: 160 - k * y })
  // На плоской схеме оставляем высоту слева от оси, образующую справа.
  const positions = placeLabels(
    labels.map((label) => (label.kind === 'h' ? { ...label, kind: 'p' } : label)),
    project,
    460,
    330,
  )
  return (
    <svg
      role="img"
      aria-label={m.cone ? 'Осевое сечение конуса' : 'Осевое сечение цилиндра'}
      viewBox="0 0 460 330"
    >
      <polygon
        points={outline
          .map((p) => {
            const a = project(p)
            return a.x + ',' + a.y
          })
          .join(' ')}
        fill="#d0f0ec"
      />
      {strokes.map(({ segment: [a, b], color, weight }, i) => {
        const start = project(a),
          end = project(b)
        return (
          <line
            key={i}
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            stroke={color}
            strokeWidth={weight * 1.6}
            strokeLinecap="round"
          />
        )
      })}
      {labels.map(
        ({ text, color }, i) =>
          positions[i] && (
            <text
              key={text}
              {...positions[i]}
              textAnchor="middle"
              dominantBaseline="central"
              stroke="white"
              strokeWidth={5}
              paintOrder="stroke"
              fill={color}
              fontSize={16}
              fontWeight={600}
            >
              {text}
            </text>
          ),
      )}
    </svg>
  )
}

export function AxialIntro() {
  return (
    <figure className={s.lab}>
      <figcaption className="spread">
        Сечение через ось конуса
        <Link className="secondary" to="lab">
          <Box size={18} />
          Открыть 3D-лабораторию
        </Link>
      </figcaption>
      <SectionSvg m={measure(initial)} />
      <p>
        Основание треугольника равно диаметру 6. Почему для вычисления образующей нужен отрезок
        длиной 3? Сравните сечение конуса и цилиндра при одинаковых радиусе и высоте.
      </p>
    </figure>
  )
}
