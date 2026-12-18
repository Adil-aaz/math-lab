import { format, value } from '../../length'
import type { Measures } from './mathematics'
import type { Slice } from './plane'
import s from '../../laboratory.module.css'
export function PlaneDiagram({ cut, m }: { cut: Slice; m: Measures }) {
  const k = Math.min(94 / m.r, 215 / m.h)
  const y = 156 + (k * m.h) / 2
  const left = 112 - k * m.r,
    right = 112 + k * m.r,
    top = y - k * m.h
  const scale = 89 / Math.max(m.r, cut.major)
  return (
    <svg
      viewBox="0 0 450 300"
      role="img"
      aria-label={'Положение плоскости и вид сечения · ' + cut.shape}
    >
      <polygon
        points={
          m.cone
            ? [left + ',' + y, '112,' + top, right + ',' + y].join(' ')
            : [left + ',' + y, left + ',' + top, right + ',' + top, right + ',' + y].join(' ')
        }
        stroke="#48678d"
        fill="#e2efff"
        strokeWidth="2"
      />
      <line x1={112} y1={top} x2={112} y2={y} stroke="#48678d" strokeDasharray="4 3" />
      <line
        x1={left}
        x2={right}
        y1={y - k * (cut.level - cut.slope * m.r)}
        y2={y - k * (cut.level + cut.slope * m.r)}
        stroke="#ba5b10"
        strokeWidth={3}
      />
      <circle cx={112} cy={y - k * cut.level} r={3.5} fill="#975217" />
      <ellipse
        cx="335"
        cy="156"
        rx={scale * cut.major}
        ry={scale * cut.minor}
        stroke="#007e69"
        fill="#c9ede4"
        strokeWidth="2"
      />
      <path
        d={'M335 156h' + scale * cut.major + 'M335 156v' + -scale * cut.minor}
        stroke="#2459cd"
        strokeWidth={2}
      />
      <circle cx={335} cy={156} r={3} fill="#23456e" />
      <g textAnchor="middle" fontSize={15} fill="#254260">
        <text x="112" y="24">
          Вид сбоку
        </text>
        <text x="335" y="24">
          Сечение · {cut.shape.toLowerCase()}
        </text>
        <text x="112" y="288">
          z = {format(cut.level)} см
        </text>
        <text x="335" y="288">
          S {value(cut.area)} см²
        </text>
      </g>
    </svg>
  )
}

export function PlaneFormula({ cut, m }: { cut: Slice; m: Measures }) {
  return (
    <section className={'panel ' + s.theory}>
      <h2>{cut.shape} в плоскости</h2>
      <p>
        z — высота от основания до пересечения плоскости с осью тела. Здесь z = {format(cut.level)}{' '}
        см.
        {m.cone && cut.slope !== 0 && ' Центр эллипса смещён от оси к более широкой части конуса.'}
      </p>
      {cut.slope ? (
        <>
          <p>
            На схеме сечение показано в его плоскости. Полуось a идёт вдоль наклона, b — поперёк.
            Растянем круг радиуса 1 по этим направлениям в a и b раз. У каждого маленького квадрата
            одна сторона умножается на a, другая — на b. Значит, вся площадь круга π умножается на
            ab.
          </p>
          <div className={s.formula}>
            <div>a {value(cut.major)} см</div>
            <div>b {value(cut.minor)} см</div>
            <b>
              S = πab ≈ π × {format(cut.major)} × {format(cut.minor)} {value(cut.area)} см²
            </b>
          </div>
          <p>
            Угол наклона {value(cut.angle)}°. Предел ползунка выбран так, чтобы основания не
            обрезали эллипс.
          </p>
        </>
      ) : (
        <>
          <p>
            {m.cone
              ? 'На высоте z остаётся доля (h − z)/h высоты конуса. По подобию в той же доле уменьшается радиус ρ.'
              : 'У цилиндра стенки параллельны оси, поэтому радиус ρ на любой высоте равен радиусу основания.'}
          </p>
          <div className={s.formula}>
            <div>
              ρ ={' '}
              {m.cone
                ? format(m.r) +
                  ' × (' +
                  format(m.h) +
                  ' − ' +
                  format(cut.level) +
                  ') / ' +
                  format(m.h)
                : format(m.r)}{' '}
              {m.cone && value(cut.major)} см
            </div>
            <b>
              S = πρ² = π × {format(cut.major)}² {value(cut.area)} см²
            </b>
          </div>
          {!cut.major && <p>Плоскость касается вершины. Площадь равна нулю.</p>}
        </>
      )}
      <p>Вычисления используют исходные размеры до округления.</p>
    </section>
  )
}
