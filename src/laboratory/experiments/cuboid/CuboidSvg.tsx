import type { Point } from '../../types'
import { colors, segments, type Layers, type Model } from './geometry'
import { placeLabels } from '../../core/labels'
import { labels } from './labels'
import type { Measures } from './mathematics'

// Параллельная проекция тех же восьми вершин без Three.js.
export function CuboidSvg({
  model,
  values,
  layers,
}: {
  model: Model
  values: Measures
  layers: Layers
}) {
  const { a, b, h } = values
  const [cx, cy, cz] = model.center
  const scale = Math.min(330 / (a + 0.62 * b), 265 / (h + 0.34 * b))
  function project([x, y, z]: Point) {
    return {
      x: 230 + scale * (x - cx - 0.62 * (z - cz)),
      y: 165 - scale * (y - cy - 0.34 * (z - cz)),
    }
  }
  const polygon = (...vertices: Point[]) =>
    vertices
      .map((p) => {
        const { x, y } = project(p)
        return x + ',' + y
      })
      .join(' ')
  const { A, B, C, D, A1, B1, C1, D1 } = model.points
  const items = labels(model, values, layers)
  const positions = placeLabels(items, project, 460, 330)
  return (
    <svg viewBox="0 0 460 330" role="img" aria-label="Схема прямоугольного параллелепипеда">
      <polygon points={polygon(A, B, B1, A1)} fill="#eaf2fe" />
      <polygon points={polygon(B, C, C1, B1)} fill="#dce8f9" />
      <polygon points={polygon(A1, B1, C1, D1)} fill="#f2f7ff" />
      {layers.projection && layers.diagonal && (
        <polygon points={polygon(A, C, C1)} fill="#00826826" />
      )}
      {segments(model, layers).map(({ segment: [from, to], stroke }, i) => {
        const start = project(from),
          end = project(to)
        return (
          <line
            key={i}
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            stroke={colors[stroke]}
            strokeWidth={stroke === 'edges' || stroke === 'angle' ? 1.5 : 3}
            strokeDasharray={from === D || to === D ? '5 4' : undefined}
          />
        )
      })}
      {items.map(({ text, color, from, kind }, i) => {
        const at = project(from),
          pos = positions[i]
        return (
          <g key={i}>
            {kind === 'vertex' && <circle cx={at.x} cy={at.y} r={3.5} fill={color} />}
            {pos && (
              <text
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={color}
                stroke="#fff"
                strokeWidth="4"
                paintOrder="stroke"
                fontSize="15"
                fontWeight="600"
              >
                {text}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
