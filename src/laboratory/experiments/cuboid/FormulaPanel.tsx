import { format, result, type Measures } from './mathematics'
import s from '../../laboratory.module.css'

export function FormulaPanel({
  values: { a, b, h, p, d, p2, d2 },
  applyExample,
}: {
  values: Measures
  applyExample: () => void
}) {
  return (
    <section className={'panel ' + s.theory} aria-label="Пошаговое решение">
      <h2>Два шага по Пифагору</h2>
      <div>
        <h3>
          <span>1</span> Основание
        </h3>
        <p>В треугольнике ABC катеты равны a и b. Диагональ AC — проекция отрезка AC₁.</p>
        <div className={s.formula}>
          <b>p = √(a² + b²)</b>
          <div>
            {format(a)}² + {format(b)}² = {format(p2)}
          </div>
          <strong className={s.green}>
            p = √{format(p2)} {result(p)}
          </strong>
        </div>
      </div>
      <div>
        <h3>
          <span>2</span> Диагональ в пространстве
        </h3>
        <p>
          Высота CC₁ перпендикулярна AC. Теперь катеты равны p и h, а гипотенуза — AC₁. На карте
          темы высота обозначена c.
        </p>
        <div className={s.formula}>
          <b>d = √(a² + b² + h²)</b>
          <div>
            {format(p2)} + {format(h)}² = {format(d2)}
          </div>
          <strong className={s.blue}>
            d = √{format(d2)} {result(d)}
          </strong>
        </div>
      </div>
      <button className="secondary" onClick={applyExample}>
        Пример 3 × 4 × 12
      </button>
    </section>
  )
}
