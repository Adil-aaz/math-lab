import { coordinates } from '../../core/coordinates'
import { format } from '../../length'
import type { Combination } from './operations'
import { result, type Pair } from './mathematics'
import s from '../../laboratory.module.css'
const factor = (x: number) => (x < 0 ? '(' + x + ')' : String(x))
export function OperationPanel({ pair, op }: { pair: Pair; op: Combination }) {
  const { sign, w, unit } = op
  return (
    <section className={'panel ' + s.theory}>
      <h2>w = u {sign} v</h2>
      <p>
        {sign === '+'
          ? 'Зелёная стрелка от конца u повторяет v.'
          : 'От конца u идём по стрелке −v. У неё та же длина, но направление обратное.'}{' '}
        Оранжевая стрелка соединяет начало и конец пути.
      </p>
      <div className={s.formula}>
        {w.map((n, i) => (
          <div key={i}>
            w<sub>{'xyz'[i]}</sub> = {pair.u[i]} {sign} {factor(pair.v[i]!)} = {n}
          </div>
        ))}
        <b>w = {coordinates(w)}</b>
      </div>
      <p>
        По теореме Пифагора сначала складываем квадраты двух перемещений в основании, затем
        добавляем квадрат вертикального шага.
      </p>
      <div className={s.formula}>
        |w| = √({w.map((n) => n * n).join(' + ')}) {result(op.length)}
      </div>
      {unit ? (
        <p>Единичный вектор направления w / |w| ≈ ({unit.map(format).join('; ')}).</p>
      ) : (
        <p>Длина равна нулю. Направление не определено.</p>
      )}
      <p>
        Конец пути P + w = {coordinates(op.end)}. При переносе P разность между концом и началом
        остаётся равной w.
      </p>
    </section>
  )
}
