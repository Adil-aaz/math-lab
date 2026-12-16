import { Link } from 'react-router'
import { Box } from 'lucide-react'
import { angleText, initial, measure, relation, type Measures } from './mathematics'
import { colors, coordinates } from '../../core/coordinates'
import s from '../../../course/course.module.css'

// Вид перпендикулярно плоскости пары. Биссектриса направлена вверх.
export function VectorSvg({ m }: { m: Measures }) {
  const half = ((m.angle ?? 0) * Math.PI) / 360
  const x = Math.sin(half),
    y = Math.cos(half)
  const size = 150 / Math.max(1, Math.sqrt(m.u2), Math.sqrt(m.v2))
  const u = size * Math.sqrt(m.u2),
    v = size * Math.sqrt(m.v2)
  const bottom = 130 + 75 * y
  const r = Math.min(46, 0.45 * u, 0.45 * v)
  const both = m.angle === 0
  const close = m.angle !== null && m.angle < 22
  const a = r * x,
    b = r * y
  const corner = m.dot === 0 ? `L0 ${-2 * b} L${a} ${-b}` : `A${r} ${r} 0 0 1 ${a} ${-b}`
  function arrow(length: number, sign: number, color: string, wide: boolean) {
    if (!length) return null
    const head = Math.min(14, length * 0.4)
    const width = wide ? 10 : 6
    return (
      <g transform={'rotate(' + (sign * (m.angle ?? 0)) / 2 + ')'}>
        <path d={'M0 0 V' + (-length + head / 2)} stroke={color} strokeWidth={wide ? 8 : 4} />
        <path
          d={'M0 ' + -length + ' l' + width + ' ' + head + ' h' + -2 * width + ' Z'}
          fill={color}
        />
      </g>
    )
  }
  return (
    <svg
      viewBox="0 0 440 265"
      role="img"
      aria-label={'Схема векторов в их плоскости. ' + relation(m) + ' ' + angleText(m)}
    >
      <g transform={'translate(220 ' + bottom + ')'}>
        {m.angle !== null && !m.collinear && (
          <path
            d={`M0 0 L${-a} ${-b} ${corner} Z`}
            fill="#ffedc9"
            stroke={colors.angle}
            strokeWidth="2"
          />
        )}
        {arrow(u, -1, colors.u, both && u <= v)}
        {arrow(v, 1, colors.v, both && v < u)}
        <circle r="5" fill="#243d60" />
        <g fontSize={19} fontWeight={600} textAnchor="middle">
          {!!u && (
            <text x={-x * u - (close ? 21 : 14)} y={-y * u + (close ? 6 : -6)} fill={colors.u}>
              u
            </text>
          )}
          {!!v && (
            <text x={x * v + (close ? 21 : 14)} y={-y * v + (close ? 6 : -6)} fill={colors.v}>
              v
            </text>
          )}
          <text y="35" fill={colors.angle}>
            {m.angle === null ? relation(m) : angleText(m)}
          </text>
        </g>
      </g>
    </svg>
  )
}

export function VectorIntro() {
  const m = measure(initial)
  return (
    <figure className={s.lab}>
      <figcaption className="spread">
        Угол между векторами
        <Link className="secondary" to="lab">
          <Box size={18} />
          Открыть 3D-лабораторию
        </Link>
      </figcaption>
      <VectorSvg m={m} />
      <p>
        У векторов u = {coordinates(m.u)} и v = {coordinates(m.v)} одинаковая третья координата.
        Каким станет угол, если изменить её у v с 3 на −3?
      </p>
    </figure>
  )
}
