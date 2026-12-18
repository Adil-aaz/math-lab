import { placeLabels } from '../../core/labels'
import type { Point } from '../../types'
import type { Model, Part } from './geometry'
import type { Measures } from './mathematics'

export function VolumeSvg({
  model,
  values,
  preview = false,
  select,
}: {
  model: Model
  values: Measures
  preview?: boolean
  select?: (part: Part) => void
}) {
  const { a, h, pyramid } = values
  const scale = Math.min(350 / (1.4 * a), 260 / (0.89 * h + 0.62 * a))
  function project([x, y, z]: Point) {
    return {
      x: 230 + scale * (0.8 * x + 0.6 * z),
      y: 165 + scale * (-0.89 * y + 0.45 * (-0.6 * x + 0.8 * z)),
    }
  }
  const positions = placeLabels(model.labels, project, 460, 330)
  return (
    <svg
      viewBox="0 0 460 330"
      role="img"
      aria-label={
        pyramid
          ? 'Сечение правильной четырёхугольной пирамиды'
          : 'Сечение прямой призмы с квадратным основанием'
      }
    >
      {model.faces.map(({ vertices, color, opacity, part }, i) => (
        <polygon
          key={i}
          points={vertices
            .map((p) => {
              const { x, y } = project(p)
              return x + ',' + y
            })
            .join(' ')}
          onClick={() => select?.(part)}
          cursor={select ? 'pointer' : undefined}
          fill={color}
          opacity={opacity}
        />
      ))}
      {model.edges.map(({ segment: [a, b], color, width }, i) => {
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
            strokeWidth={width * 1.55}
            strokeLinecap="round"
          />
        )
      })}
      {!preview &&
        model.labels.map(({ text, color }, i) => {
          const position = positions[i]
          return (
            position && (
              <text
                {...position}
                key={i}
                textAnchor="middle"
                dominantBaseline="central"
                pointerEvents="none"
                fill={color}
                stroke="#fff"
                strokeWidth={5}
                paintOrder="stroke"
                fontSize={15}
                fontWeight={600}
              >
                {text}
              </text>
            )
          )
        })}
    </svg>
  )
}
