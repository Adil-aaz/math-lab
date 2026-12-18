import { useId } from 'react'
import { Link } from 'react-router'
import { Box } from 'lucide-react'
import { placeLabels } from '../../core/labels'
import { colors, coordinates } from '../../core/coordinates'
import type { Point } from '../../types'
import type { Drawing } from '../../core/drawing'
import { geometry } from './geometry'
import { transform, initial } from './mathematics'
import s from '../../../course/course.module.css'

export function TransformSvg({ model }: { model: Drawing }) {
  const id = useId()
  const { corners, grid, points, axes, negative, arrow, bisected, image, end } = model
  const extent = Math.max(model.radius, ...corners.map((p) => Math.hypot(...p)))
  const k = 137 / extent
  function project([x, y, z]: Point) {
    return {
      x: 240 + k * (0.6 * x - 0.8 * z),
      y: 165 + k * (0.4 * x - Math.sqrt(0.75) * y + 0.3 * z),
    }
  }
  function line(a: Point, b: Point, color: string, width: number, key: string, tip = false) {
    const p = project(a),
      q = project(b)
    return (
      <line
        key={key}
        x1={p.x}
        y1={p.y}
        x2={q.x}
        y2={q.y}
        stroke={color}
        strokeWidth={width}
        markerEnd={tip ? 'url(#' + id + key + ')' : undefined}
      />
    )
  }
  const positions = placeLabels(model.labels, project, 480, 330)
  return (
    <svg viewBox="0 0 480 330" role="img" aria-label={model.caption}>
      <defs>
        {[
          { name: 'translation', color: colors.v },
          ...model.lines.map((l, i) => ({ name: 'extra' + i, color: l.color })),
        ].map(({ name, color }) => (
          <marker
            key={name}
            id={id + name}
            markerWidth="7"
            markerHeight="6"
            refX="7"
            refY="3"
            orient="auto"
          >
            <path d="M0 0 L7 3 L0 6Z" fill={color} />
          </marker>
        ))}
      </defs>
      {model.reflect && (
        <polygon
          points={corners
            .map((c) => {
              const p = project(c)
              return p.x + ',' + p.y
            })
            .join(' ')}
          fill="#e7f1ff"
          stroke="#86a9dc"
        />
      )}
      {grid.map(([a, b], i) => line(a, b, '#c6d5eb', 1, 'grid' + i))}
      {axes.map((a, i) => line(negative[i]!, a.from, colors.axis, 1.4, a.text))}
      {bisected && line(...bisected, '#4265b4', 2.8, 'reflection')}
      {arrow && line(image, end, colors.v, 3, 'translation', true)}
      {model.shapes.map(({ vertices, color }, i) => (
        <polygon
          key={'shape' + i}
          fill={color}
          opacity={0.22}
          points={vertices
            .map((v) => {
              const p = project(v)
              return p.x + ',' + p.y
            })
            .join(' ')}
        />
      ))}
      {model.lines.map(
        ({ segment: [a, b], color, thin, arrow }, i) =>
          Math.hypot(...a.map((v, j) => v - b[j]!)) > 1e-9 &&
          line(a, b, color, thin ? 1.6 : 3, 'extra' + i, arrow),
      )}
      {points.map((p) => {
        const pos = project(p.from)
        return (
          <circle
            key={p.text}
            cx={pos.x}
            cy={pos.y}
            r={model.lines.length ? 3.5 : 6}
            fill={p.color}
          />
        )
      })}
      {model.labels.map(
        (p, i) =>
          positions[i] && (
            <text
              key={p.text}
              {...positions[i]}
              textAnchor="middle"
              dominantBaseline="central"
              paintOrder="stroke"
              stroke="white"
              strokeWidth={4}
              fill={p.color}
              fontSize={16}
              fontWeight={600}
            >
              {p.text}
            </text>
          ),
      )}
    </svg>
  )
}
export function TransformIntro() {
  const m = transform(initial)
  return (
    <figure className={s.lab}>
      <figcaption className="spread">
        Отражение в плоскости Oxy
        <Link className="secondary" to="lab">
          <Box size={18} />
          Открыть 3D-лабораторию
        </Link>
      </figcaption>
      <TransformSvg model={geometry(m)} />
      <p>
        Точки A{coordinates(m.a)} и A′{coordinates(m.end)} находятся на одинаковом расстоянии от
        Oxy. Какая координата изменит знак при отражении в Oxz?
      </p>
    </figure>
  )
}
