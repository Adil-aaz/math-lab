import type { Point } from '../../types'
import { colors, segments, type Layers, type Model } from './geometry'
import { placeLabels } from '../../core/labels'
import { constructionLabels, labels } from './labels'
import { accent, faces, type Inspector } from './construction'
import type { Measures } from './mathematics'

// Параллельная проекция тех же восьми вершин без Three.js.
export function CuboidSvg({
  model,
  values,
  layers,
  inspector,
}: {
  model: Model
  values: Measures
  layers: Layers
  inspector?: Inspector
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
  const items = inspector
    ? constructionLabels(model, values, layers)
    : labels(model, values, layers)
  const selected = inspector?.selected
  const positions = placeLabels(items, project, 460, 330)
  return (
    <svg viewBox="0 0 460 330" role="img" aria-label="Схема прямоугольного параллелепипеда">
      <polygon points={polygon(A, B, B1, A1)} fill="#eaf2fe" />
      <polygon points={polygon(B, C, C1, B1)} fill="#dce8f9" />
      <polygon points={polygon(A1, B1, C1, D1)} fill="#f2f7ff" />
      {inspector &&
        [4, 0, 2].map((i) => (
          <polygon
            key={i}
            points={polygon(...faces[i]!.map((k) => model.points[k]))}
            fill="transparent"
            cursor="pointer"
            onClick={() => inspector.select({ kind: 'face', index: i })}
          />
        ))}
      {selected?.kind === 'face' && (
        <polygon
          points={polygon(...faces[selected.index]!.map((k) => model.points[k]))}
          fill="#0baf9977"
          stroke="#008578"
          strokeWidth={2}
          pointerEvents="none"
        />
      )}
      {layers.projection && layers.diagonal && (
        <polygon points={polygon(A, C, C1)} fill="#00826826" pointerEvents="none" />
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
            pointerEvents="none"
            stroke={colors[stroke]}
            strokeWidth={stroke === 'edges' || stroke === 'angle' ? 1.5 : 3}
            strokeDasharray={from === D || to === D ? '5 4' : undefined}
          />
        )
      })}
      {inspector &&
        model.edges.map(([from, to], i) => {
          const a = project(from),
            b = project(to)
          const active = selected?.kind === 'edge' && selected.index === i
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={active ? accent : 'transparent'}
              strokeWidth={active ? 5 : 12}
              cursor="pointer"
              onClick={() => inspector.select({ kind: 'edge', index: i })}
            />
          )
        })}
      {items.map(({ text, color, from, kind }, i) => {
        const at = project(from),
          pos = positions[i]
        return (
          <g key={i}>
            {kind === 'vertex' && (
              <circle
                cx={at.x}
                cy={at.y}
                r={selected?.kind === 'vertex' && selected.index === i ? 7 : 3.5}
                fill={selected?.kind === 'vertex' && selected.index === i ? accent : color}
              />
            )}
            {inspector && kind === 'vertex' && (
              <circle
                cx={at.x}
                cy={at.y}
                r={11}
                fill="transparent"
                cursor="pointer"
                onClick={() => inspector.select({ kind: 'vertex', index: i })}
              />
            )}
            {pos && (
              <text
                x={pos.x}
                y={pos.y}
                pointerEvents="none"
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
