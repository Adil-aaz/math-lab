import { useState } from 'react'
import { SectionSvg } from './SectionSvg'
import { measure, type Settings } from './mathematics'
import s from './lesson.module.css'

export type Sizes = Pick<Settings, 'r' | 'h'>

export function AreaExplore({
  solid,
  sizes,
  change,
}: {
  solid: Settings['solid']
  sizes: Sizes
  change: (sizes: Sizes) => void
}) {
  const [compare, setCompare] = useState(false)
  const m = measure({ ...sizes, solid })
  const { r, h, diameter: d, area, cone } = m
  return (
    <>
      <SectionSvg m={m} focus="area" compareArea={compare} />
      <figcaption>
        <b>Площадь среза. </b>Диаметр равен {r} + {r} = {d} см. Высота равна {h} см.{' '}
        {cone
          ? 'Если дополнить треугольник до прямоугольника, какую часть займёт сам треугольник?'
          : 'Ширина среза равна двум радиусам. Что изменится, если взять конус с таким же основанием и высотой?'}
      </figcaption>
      <div className={s.sizes}>
        {(['r', 'h'] as const).map((axis) => (
          <label key={axis}>
            <span className="spread">
              {axis === 'r' ? 'Радиус' : 'Высота'}{' '}
              <b>
                {axis} = {sizes[axis]} см
              </b>
            </span>
            <input
              aria-label={axis === 'r' ? 'Радиус основания' : 'Высота тела'}
              type="range"
              min={1}
              max={8}
              value={sizes[axis]}
              onChange={(e) => change({ ...sizes, [axis]: Number(e.target.value) })}
            />
          </label>
        ))}
      </div>
      <button
        type="button"
        className="secondary"
        aria-pressed={compare}
        onClick={() => setCompare(!compare)}
      >
        {compare
          ? 'Скрыть сравнение'
          : cone
            ? 'Дополнить до прямоугольника'
            : 'Вписать сечение конуса'}
      </button>
      {compare && (
        <p>
          Ось делит прямоугольник пополам. В каждой половине диагональ даёт два равных треугольника.
          Два внутренних вместе занимают столько же места, сколько два внешних.
        </p>
      )}
      <output className={s.equations} aria-label="Расчёт площади">
        {(compare || !cone) && (
          <span>
            Цилиндр · {d} × {h} = {m.cylinderArea} см²
          </span>
        )}
        {(compare || cone) && (
          <span>
            Конус · {d} × {h} ÷ 2 = {m.coneArea} см²
          </span>
        )}
        <b>
          {cone ? 'S = d × h ÷ 2 = r × h' : 'S = d × h = 2r × h'} = {area} см²
        </b>
      </output>
      <p>
        S — площадь одного плоского среза. Наружная поверхность и круглые основания сюда не входят.
        Измените радиус или высоту и проверьте соотношение площадей.
      </p>
    </>
  )
}
