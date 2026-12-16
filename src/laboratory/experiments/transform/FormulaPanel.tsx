import { coordinates } from '../../core/coordinates'
import type { Transformation } from './mathematics'
import s from '../../laboratory.module.css'

export function FormulaPanel({ m }: { m: Transformation }) {
  const chain = m.kind === 'chain'
  const axis = 'xyz'[m.axis]
  const first = chain ? 'B' : 'A′'
  const unchanged = m.a.every((n, i) => n === m.end[i])
  return (
    <section className={'panel ' + s.theory} aria-label="Пошаговое решение">
      <h2>Как найти образ точки</h2>
      {m.reflect && (
        <div>
          <h3>
            <span>1</span>Отражение в {m.plane}
          </h3>
          <p>
            Ось {axis} перпендикулярна плоскости {m.plane}. Меняем знак только у координаты {axis}.{' '}
            {chain ? 'H — середина AB.' : 'Остальные две сохраняем.'}
          </p>
          <div className={s.formula}>
            <div>
              {axis} = {m.a[m.axis]} → {m.image[m.axis]}
            </div>
            <b>
              {first}
              {coordinates(m.image)}
            </b>
          </div>
        </div>
      )}
      {m.kind === 'center' && (
        <div>
          <h3>
            <span>1</span>Центр симметрии
          </h3>
          <p>Центр C делит отрезок AA′ пополам. От удвоенных координат C вычтите координаты A.</p>
          <div className={s.formula}>
            <b>A′ = 2C − A</b>
            <div>
              2 · {coordinates(m.center)} − {coordinates(m.a)}
            </div>
            <b className={s.green}>A′{coordinates(m.end)}</b>
          </div>
        </div>
      )}
      {m.translate && (
        <div>
          <h3>
            <span>{chain ? 2 : 1}</span>Перенос на вектор v
          </h3>
          <p>
            Прибавьте к каждой координате точки {chain ? 'B' : 'A'} соответствующую координату
            вектора.
          </p>
          <div className={s.formula}>
            <b>A′ = {chain ? 'B' : 'A'} + v</b>
            <div>
              {coordinates(m.image)} + {coordinates(m.vector)}
            </div>
            <b className={s.green}>A′{coordinates(m.end)}</b>
          </div>
        </div>
      )}
      <div>
        <h3>
          <span>{chain ? 3 : 2}</span>
          {chain ? 'Сумма координат' : 'Проверка'}
        </h3>
        {m.kind === 'plane' && (
          <>
            <p>
              {unchanged
                ? 'Точка лежит в плоскости отражения. Она остаётся на месте.'
                : 'H — середина AA′ на плоскости. Сравните расстояния по обе стороны от неё.'}
            </p>
            <div className={s.formula}>
              <div>H{coordinates(m.foot)}</div>
              <b>AH = HA′ = {Math.abs(m.a[m.axis])}</b>
            </div>
          </>
        )}
        {m.kind === 'center' && (
          <>
            <p>
              {unchanged
                ? 'A совпадает с центром и остаётся на месте.'
                : 'Найдите среднее каждой пары координат A и A′. Получится центр C.'}
            </p>
            <div className={s.formula}>
              <b>(A + A′) / 2 = C</b>
              <div>C{coordinates(m.center)}</div>
            </div>
          </>
        )}
        {m.kind === 'shift' && (
          <>
            <p>
              {unchanged
                ? 'Нулевой вектор оставляет точку на месте.'
                : 'Вычтите начальные координаты из конечных. Разность равна вектору переноса.'}
            </p>
            <div className={s.formula}>
              <b>A′ − A = {coordinates(m.vector)}</b>
            </div>
          </>
        )}
        {chain && (
          <div className={s.formula}>
            <b>
              {m.end.map((n) => (n < 0 ? '(' + n + ')' : n)).join(' + ')} = {m.sum}
            </b>
          </div>
        )}
      </div>
    </section>
  )
}
