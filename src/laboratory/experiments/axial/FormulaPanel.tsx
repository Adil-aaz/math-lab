import { format, value } from '../../length'
import type { Measures } from './mathematics'
import s from '../../laboratory.module.css'

export function FormulaPanel({ m, diameterInput }: { m: Measures; diameterInput: boolean }) {
  const r = format(m.r),
    h = format(m.h),
    d = format(m.diameter)
  return (
    <section className={'panel ' + s.theory} aria-label="Пошаговое решение">
      <h2>Осевое сечение</h2>
      <div>
        <h3>
          <span>1</span>Ширина сечения
        </h3>
        <p>Плоскость проходит через ось тела и пересекает основание по диаметру.</p>
        <div className={s.formula}>
          <b>{diameterInput ? 'r = ' + d + ' ÷ 2 = ' + r : 'd = 2 · ' + r + ' = ' + d}</b>
        </div>
      </div>
      <div>
        <h3>
          <span>2</span>Образующая
        </h3>
        {m.cone ? (
          <>
            <p>
              Высота делит треугольник пополам. В каждой половине катеты равны r и h, гипотенуза
              равна ℓ.
            </p>
            <div className={s.formula}>
              <div>
                ℓ² = {r}² + {h}² = {format(m.slant2)}
              </div>
              <b className={s.green}>
                ℓ = √{format(m.slant2)} {value(m.slant)}
              </b>
            </div>
          </>
        ) : (
          <>
            <p>У прямого цилиндра образующая параллельна оси и равна высоте.</p>
            <div className={s.formula}>
              <b className={s.green}>ℓ = h = {h}</b>
            </div>
          </>
        )}
      </div>
      <div>
        <h3>
          <span>3</span>Площадь {m.cone ? 'треугольника' : 'прямоугольника'}
        </h3>
        <p>
          {m.cone
            ? 'Умножьте диаметр на высоту и разделите на два.'
            : 'Умножьте ширину сечения на высоту цилиндра.'}
        </p>
        <div className={s.formula}>
          <div>{m.cone ? 'S = d · h / 2 = r · h' : 'S = d · h = 2r · h'}</div>
          <b className={s.blue}>
            S = {m.cone ? r : d} · {h} = {format(m.area)}
          </b>
        </div>
      </div>
    </section>
  )
}
