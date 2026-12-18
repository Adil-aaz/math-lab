import { format, value } from '../../length'
import { coordinates } from '../../core/coordinates'
import type { Point } from '../../types'
import { ABC, actions, type Motion, type Figure } from './figure'
import s from '../../laboratory.module.css'

export const position = (p: Point) => '(' + p.map(format).join('; ') + ')'
export function FigurePanel({ motion, shape }: { motion: Motion; shape: Figure }) {
  const { action, axis, plane, vector } = motion
  const { after, angle, i, j, k } = shape
  const x = 'xyz'[i],
    y = 'xyz'[j],
    z = 'xyz'[k]
  return (
    <section className={'panel ' + s.theory}>
      <h2>{actions[action]} треугольника</h2>
      {action === 'shift' ? (
        <>
          <p>
            Каждая вершина смещается на один вектор v. Вычитаем координаты начала из конца, чтобы
            проверить сдвиг.
          </p>
          <div className={s.formula}>
            A′ = A + v = {coordinates(ABC[0])} + {coordinates(vector)} = {position(after[0]!)}
          </div>
        </>
      ) : action === 'plane' ? (
        <>
          <p>
            Плоскость {plane} делит перпендикуляр от точки к образу пополам. У координаты по оси,
            которой нет в названии плоскости, меняется знак.
          </p>
          <div className={s.formula}>
            A{coordinates(ABC[0])} → A′{position(after[0]!)}
          </div>
        </>
      ) : (
        <>
          <p>
            {action === 'axis'
              ? 'В пространстве симметрия относительно оси — поворот на 180°. '
              : 'Смотрите с положительного конца оси на начало координат. Положительный угол отсчитывается против часовой стрелки. '}
            Вокруг {axis} координата {z} не меняется.
          </p>
          <div className={s.formula}>
            <div>θ = {angle}°</div>
            <div>
              {x}′ = {x} cos θ − {y} sin θ
            </div>
            <div>
              {y}′ = {x} sin θ + {y} cos θ
            </div>
            <div>
              Для A · {x}′ = cos({angle}°) − sin({angle}°) {value(after[0]![i])}
            </div>
            <div>
              {y}′ = sin({angle}°) + cos({angle}°) {value(after[0]![j])}
            </div>
          </div>
        </>
      )}
      <div>
        {ABC.map((p, n) => (
          <p key={n}>
            {'ABC'[n]}
            {position(p)} → {'ABC'[n]}′{position(after[n]!)}
          </p>
        ))}
      </div>
      <p>Координаты округлены до тысячных. Вычисления используют исходные значения.</p>
      <div className={s.formula}>
        <div>AC = A′C′ = {format(shape.result.ac)}</div>
        <div>BC = B′C′ {value(shape.result.bc)}</div>
        <div>∠A = ∠A′ = {format(shape.result.angle)}°</div>
        <b>S = AB × AC ÷ 2 = {format(shape.result.area)}</b>
      </div>
    </section>
  )
}
