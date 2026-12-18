import { relation, result, type Measures } from './mathematics'
import type { Point } from '../../types'
import s from '../../laboratory.module.css'

function squares(a: Point) {
  return a.map((n) => n * n).join(' + ')
}
function factor(n: number) {
  return n < 0 ? '(' + n + ')' : n
}
export function FormulaPanel({ m }: { m: Measures }) {
  const terms = m.u.map((n, i) => factor(n) + '·' + factor(m.v[i]!)).join(' + ')
  return (
    <section className={'panel ' + s.theory} aria-label="Пошаговое решение">
      <h2>Как найти угол</h2>
      <div>
        <h3>
          <span>1</span>Длины векторов
        </h3>
        <p>Сложите квадраты координат и извлеките корень.</p>
        <div className={s.formula}>
          <b className={s.blue}>
            |u| = √({squares(m.u)}) {result(Math.sqrt(m.u2))}
          </b>
          <b className={s.green}>
            |v| = √({squares(m.v)}) {result(Math.sqrt(m.v2))}
          </b>
        </div>
      </div>
      <div>
        <h3>
          <span>2</span>Скалярное произведение
        </h3>
        <p>Перемножьте координаты попарно и сложите результаты.</p>
        <div className={s.formula}>
          <div>{terms}</div>
          <b>u · v = {m.dot}</b>
        </div>
      </div>
      <div>
        <h3>
          <span>3</span>
          {relation(m)}
        </h3>
        {m.cosine === null ? (
          <p>
            У нулевого вектора нет направления. Произведение длин равно нулю, делить на него нельзя.
          </p>
        ) : (
          <>
            <p>
              Разделите скалярное произведение на произведение длин. Затем вычислите арккосинус в
              градусах.
            </p>
            <div className={s.formula}>
              <div>cos α = (u · v) / (|u| |v|)</div>
              <b>
                cos α = {m.dot} / √{m.u2 * m.v2} {result(m.cosine)}
              </b>
              <b className={s.blue}>
                α = arccos({m.dot} / √{m.u2 * m.v2}) {result(m.angle!)}°
              </b>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
