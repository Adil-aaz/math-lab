import { format } from '../../length'
import { value, type Measures } from './mathematics'
import s from '../../laboratory.module.css'

export function FormulaPanel({ values: m }: { values: Measures }) {
  const t = format(m.t)
  return (
    <section className={'panel ' + s.theory} aria-label="Пошаговое решение">
      <h2>Как сравнить фигуры</h2>
      <div>
        <h3>
          <span>1</span> Общее основание
        </h3>
        <p>
          Для квадрата со стороной a площадь равна a². При равных высотах объём пирамиды составляет
          треть объёма призмы.
        </p>
        <div className={s.formula}>
          <b>
            S = {format(m.a)}² = {format(m.area)}
          </b>
          <div className={!m.pyramid ? s.blue : undefined}>
            Призма · V = Sh = {format(m.area)} × {format(m.h)} {value(m.prismVolume)} см³
          </div>
          <div className={m.pyramid ? s.blue : undefined}>
            Пирамида · V = Sh/3 = {format(m.area)} × {format(m.h)} ÷ 3 {value(m.pyramidVolume)} см³
          </div>
        </div>
      </div>
      <div>
        <h3>
          <span>2</span> Сечение и верхняя часть
        </h3>
        <p>
          {m.pyramid
            ? 'Доля высоты от вершины равна t. Сторона сечения равна a · t. Сечение занимает долю t² площади основания, верхняя пирамида — долю t³ объёма.'
            : 'Сечение параллельно основанию и равно ему. Доля высоты сверху t определяет долю объёма над сечением.'}
        </p>
        <div className={s.formula}>
          <div>t = {t}</div>
          <b className={s.green}>
            S<sub>сеч</sub> = S{m.pyramid ? ' · t²' : ''} {value(m.cutArea)}
          </b>
          <b>
            V<sub>верх</sub> = V · t{m.pyramid ? '³' : ''} {value(m.topVolume)}
          </b>
          <b className={s.blue}>
            V<sub>низ</sub> = V − V<sub>верх</sub> {value(m.bottomVolume)}
          </b>
        </div>
      </div>
    </section>
  )
}
export function Surface({ values: m }: { values: Measures }) {
  return (
    <>
      <h2>Площадь поверхности</h2>
      <p>
        {m.pyramid
          ? 'У этой пирамиды четыре боковые грани. Каждая — треугольник с основанием a и высотой ℓ. Добавьте площадь основания пирамиды.'
          : 'Боковые грани — четыре прямоугольника со сторонами a и h. Добавьте два квадратных основания.'}
      </p>
      <div className={s.formula}>
        {m.pyramid && <div>ℓ = √(h² + (a/2)²) {value(m.slant)}</div>}
        <div>
          S<sub>бок</sub> = {m.pyramid ? '4 × aℓ/2' : '4ah'} ={' '}
          {m.pyramid
            ? '2 × ' + format(m.a) + ' × √(' + format(m.h) + '² + ' + format(m.a / 2) + '²)'
            : '4 × ' + format(m.a) + ' × ' + format(m.h)}{' '}
          {value(m.lateral)} см²
        </div>
        <strong className={s.blue}>
          S<sub>полн</sub> = S<sub>бок</sub> + {m.pyramid ? 'S' : '2S'} {value(m.surface)} см²
        </strong>
      </div>
    </>
  )
}
