import { useState } from 'react'
import { Link } from 'react-router'
import { Box } from 'lucide-react'
import { initial, measure, result } from '../laboratory/experiments/cuboid/mathematics'
import { AxialLesson } from '../laboratory/experiments/axial/AxialLesson'
import { VolumeIntro } from '../laboratory/experiments/volume/VolumeIntro'
import { VectorIntro } from '../laboratory/experiments/vectors/VectorSvg'
import { TransformIntro } from '../laboratory/experiments/transform/TransformSvg'
import type { Skill } from './model'
import s from './course.module.css'

const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 4, useGrouping: false })
function rounded(value: number) {
  return decimal.format(Number(value.toFixed(3)) || 0)
}

function Axis() {
  const [a, setA] = useState(-2)
  const [b, setB] = useState(3)
  const [left, setLeft] = useState(false),
    [right, setRight] = useState(true)
  const empty = a > b || (a === b && !(left && right))
  const x = (v: number) => 200 + 40 * v
  return (
    <figure className={s.lab}>
      <figcaption>Пересечение двух лучей</figcaption>
      <svg viewBox="0 0 400 134" role="img" aria-label="Два луча и их общая часть">
        <path d="M12 94H388" stroke="#96a7bf" />
        {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => (
          <g key={v}>
            <path d={'M' + x(v) + ' 22v78'} stroke="#d7dfeb" strokeDasharray="3 3" />
            <text x={x(v)} y="120" textAnchor="middle">
              {v}
            </text>
          </g>
        ))}
        <g strokeWidth={3} stroke="#2459cd" fill="white">
          <path d={'M' + x(a) + ' 24H384l-8 -6m8 6l-8 6'} />
          <path d={'M' + x(b) + ' 57H16l8 -6m-8 6l8 6'} />
          <circle cx={x(a)} cy={24} r="5" fill={left ? '#2459cd' : 'white'} />
          <circle cx={x(b)} cy={57} r="5" fill={right ? '#2459cd' : 'white'} />
          {!empty && (
            <g stroke="#08795a">
              <line x1={x(a)} x2={x(b)} y1={94} y2={94} strokeWidth={5} />
              <circle cx={x(a)} cy={94} r="5" fill={left ? '#08795a' : 'white'} />
              <circle cx={x(b)} cy={94} r="5" fill={right ? '#08795a' : 'white'} />
            </g>
          )}
        </g>
      </svg>
      <div className={s.control}>
        <label>
          x {left ? '≥' : '>'} {a}
          <input type="range" min="-4" max="4" value={a} onChange={(e) => setA(+e.target.value)} />
        </label>
        <label>
          <input type="checkbox" checked={left} onChange={() => setLeft(!left)} /> Включить
        </label>
      </div>
      <div className={s.control}>
        <label>
          x {right ? '≤' : '<'} {b}
          <input type="range" min="-4" max="4" value={b} onChange={(e) => setB(+e.target.value)} />
        </label>
        <label>
          <input type="checkbox" checked={right} onChange={() => setRight(!right)} /> Включить
        </label>
      </div>
      <output>
        Общая часть ·{' '}
        {empty
          ? '∅, решений нет'
          : a === b
            ? 'единственная точка ' + a
            : (left ? '[' : '(') + a + '; ' + b + (right ? ']' : ')')}
      </output>
      <p>
        Закрашенная точка входит в промежуток. Совместите границы и проверьте, когда останется одно
        решение.
      </p>
    </figure>
  )
}
function Circle() {
  const [angle, set] = useState(120)
  const t = (angle * Math.PI) / 180
  const x = Math.cos(t),
    y = Math.sin(t)
  return (
    <figure className={s.lab}>
      <figcaption>Единичная окружность</figcaption>
      <svg
        viewBox="-166 -120 332 240"
        role="img"
        aria-label="Проекции точки на оси косинуса и синуса"
      >
        <path d="M-125 0H125M0 -101V101" stroke="#90a1b5" />
        <text x={127} y={5}>
          cos
        </text>
        <text x={6} y={-95}>
          sin
        </text>
        <circle r={87} stroke="#889ebc" fill="none" />
        <path d={'M0 0L' + 87 * x + ' ' + -87 * y} strokeWidth={2} stroke="#2459cd" />
        <path
          d={'M' + 87 * x + ' 0V' + -87 * y + 'H0'}
          fill="none"
          stroke="#08795a"
          strokeDasharray="4 3"
        />
        <circle r={4} cx={87 * x} cy={-87 * y} fill="#2459cd" />
      </svg>
      <label>
        Угол {angle}°{' '}
        <input
          type="range"
          min="0"
          max="360"
          step="15"
          value={angle}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <output>
        cos ≈ {rounded(x)} sin ≈ {rounded(y)}
      </output>
      <p>Сравните 30° и 150°. Какая координата меняет знак?</p>
    </figure>
  )
}
function Tangent() {
  const [a, set] = useState(1)
  return (
    <figure className={s.lab}>
      <figcaption>Касательная к y = x²</figcaption>
      <svg
        viewBox="-155 -166 310 202"
        role="img"
        aria-label="Парабола и касательная в выбранной точке"
      >
        <path d="M-150 0H150M0 -165V34" stroke="#93a4bd" />
        <g transform="scale(32 -32)" fill="none" strokeWidth=".07">
          <path d="M-2.25 5.0625Q0 -5.0625 2.25 5.0625" stroke="#2459cd" />
          <line x1="-5" x2="5" y1={-10 * a - a * a} y2={10 * a - a * a} stroke="#08795a" />
          <circle cx={a} cy={a * a} r=".15" fill="#143667" />
        </g>
      </svg>
      <label>
        x₀ = {decimal.format(a)}{' '}
        <input
          type="range"
          min="-2"
          max="2"
          step=".25"
          value={a}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <output>
        f(x₀) = {decimal.format(a * a)} Наклон = {decimal.format(2 * a)}
      </output>
      <p>Переместите точку через вершину. Где касательная горизонтальна?</p>
    </figure>
  )
}
export function Lab({ skill }: { skill: Skill }) {
  if (['circle', 'trig-eq', 'trig-sign', 'identity', 'trig-pair'].includes(skill.id))
    return <Circle />
  if (
    [
      'lines',
      'ratios',
      'curves',
      'exponents',
      'logs',
      'line-sign',
      'ratio-sign',
      'quad-sign',
      'exp-sign',
      'log-sign',
      'sqrt-sign',
    ].includes(skill.id)
  )
    return <Axis />
  if (skill.id === 'section') return <AxialLesson />
  if (skill.id === 'diagonal') return <Space />
  if (skill.id === 'volume') return <VolumeIntro />
  if (skill.id === 'dot3') return <VectorIntro />
  if (skill.id === 'move3') return <TransformIntro />
  if (skill.id === 'derivative') return <Tangent />
  return null
}

function Space() {
  const [h, set] = useState(initial.h)
  const [project, show] = useState(true)
  const { p2, d } = measure({ ...initial, h })
  const y = 174 - 15 * h
  return (
    <figure className={s.lab}>
      <figcaption className="spread">
        Диагональ и её проекция
        <Link className="secondary" to="lab" state={{ h, project }}>
          <Box size={18} /> Открыть 3D-лабораторию
        </Link>
      </figcaption>
      <svg
        viewBox="0 0 326 234"
        role="img"
        aria-label="Прямоугольный параллелепипед с основанием 3 на 4 и изменяемой высотой"
      >
        <g fill="none" strokeWidth="1.6" stroke="#8197b5">
          <path
            d={
              'M42 204H205L278 174V' +
              y +
              'H115L42 ' +
              (y + 30) +
              'ZM42 ' +
              (y + 30) +
              'H205L278 ' +
              y +
              'M205 204V' +
              (y + 30)
            }
          />
          <path strokeDasharray="4 4" d={'M42 204L115 174H278M115 174V' + y} />
          {project && (
            <path
              stroke="#08795a"
              strokeWidth="2.5"
              fill="#08795a12"
              d={'M42 204L278 174V' + y + 'Z'}
            />
          )}
          <line stroke="#2459cd" strokeWidth="3" x1="42" y1="204" x2="278" y2={y} />
        </g>
        <text x="121" y="222">
          4
        </text>
        <text x="247" y="205">
          3
        </text>
        <text x="289" y={(y + 174) / 2}>
          {h}
        </text>
        {project && (
          <text x="155" y="185" fill="#08795a">
            5
          </text>
        )}
        <text x="160" y={(y + 204) / 2 - 10} fill="#2459cd">
          d
        </text>
      </svg>
      <label>
        h = {h}{' '}
        <input type="range" min="1" max="10" value={h} onChange={(e) => set(+e.target.value)} />
      </label>
      <label>
        <input type="checkbox" checked={project} onChange={() => show(!project)} /> Показать
        проекцию и высоту
      </label>
      <output>
        d = √({p2} + {h * h}) {result(d)}
      </output>
      <p>
        У основания постоянные стороны 3 и 4. Изменяйте высоту и сравните длину диагонали с длиной
        её проекции на основание.
      </p>
    </figure>
  )
}
