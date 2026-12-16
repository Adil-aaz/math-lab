import type { Point } from '../../types'
import { placeLabels } from '../../core/labels'
import { section, type Focus } from './geometry'
import type { Measures } from './mathematics'

// Смотрим перпендикулярно секущей плоскости. Поворот вокруг оси не меняет этот вид.
export function SectionSvg({
  m,
  focus,
  symbols,
}: {
  m: Measures
  focus?: Focus
  symbols?: boolean
}) {
  const { strokes, outline, labels: full, base, top, right } = section(m, 0, focus)
  const labels = symbols
    ? full.map((label) => ({ ...label, text: label.compact ?? label.text }))
    : full
  const k = Math.min(334 / m.diameter, 232 / m.h)
  const project = ([x, y]: Point) => ({ x: 230 + k * x, y: 160 - k * y })
  const lower = project(base),
    upper = project(top)
  const round = focus && ['body', 'radius', 'diameter', 'height', 'slant', 'cut'].includes(focus)
  const shape = focus === 'body' || focus === 'radius' || focus === 'diameter'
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
      {round &&
        (m.cone ? [lower] : [lower, upper]).map(({ x, y }) => (
          <ellipse
            key={y}
            cx={x}
            cy={y}
            rx={k * m.r}
            ry={Math.min(34, k * m.r * 0.22, k * m.h * 0.26)}
            stroke="#6788ae"
            strokeWidth={2}
            fill="#e5efff"
          />
        ))}
      {focus === 'area' && m.cone && (
        <rect
          x={230 - k * m.r}
          y={upper.y}
          width={k * m.diameter}
          height={k * m.h}
          fill="none"
          stroke="#6788ae"
          strokeDasharray="6 5"
          strokeWidth={2}
        />
      )}
      <polygon
        points={outline
          .map((p) => {
            const a = project(p)
            return a.x + ',' + a.y
          })
          .join(' ')}
        fill={round && focus !== 'cut' ? '#b2cff4' : '#81d6c6'}
        fillOpacity={shape ? 0.24 : 0.42}
      />
      {focus === 'triangle' && m.cone && (
        <polygon
          points={[base, right, top].map((p) => project(p).x + ',' + project(p).y).join(' ')}
          fill="#69c8b2"
        />
      )}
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
            stroke={shape && b === top && a === base ? '#577395' : color}
            strokeDasharray={shape && b === top && a === base ? '5 5' : undefined}
            strokeWidth={weight * 1.6}
            strokeLinecap="round"
          />
        )
      })}
      {focus &&
        [upper, lower].map((p) => <circle key={p.y} cx={p.x} cy={p.y} r={4} fill="#203d65" />)}
      {focus === 'body' && (
        <>
          <text x={244} y={upper.y - 13} fill="#203d65" fontSize={18}>
            {m.cone ? 'Вершина' : 'Центр'}
          </text>
          <text x={242} y={lower.y + 24} fill="#203d65" fontSize={18}>
            Основание
          </text>
          <text x={218} y={161} textAnchor="end" fill="#203d65" fontSize={18}>
            Ось
          </text>
        </>
      )}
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
