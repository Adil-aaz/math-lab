import { Link } from 'react-router'
import { Box } from 'lucide-react'
import { initial, measure } from './mathematics'
import { geometry } from './geometry'
import { VolumeSvg } from './VolumeSvg'
import s from '../../../course/course.module.css'
import v from './volume.module.css'

export function VolumeIntro() {
  return (
    <figure className={s.lab}>
      <figcaption className="spread">
        Одинаковые основание и высота
        <Link className="secondary" to="lab">
          <Box size={18} />
          Открыть 3D-лабораторию
        </Link>
      </figcaption>
      <div className={v.pair}>
        {(['prism', 'pyramid'] as const).map((solid) => {
          const values = measure({ ...initial, solid })
          return (
            <div key={solid}>
              <VolumeSvg model={geometry(values)} values={values} preview />
              <strong>{values.pyramid ? 'Пирамида' : 'Призма'}</strong>
              <span>V = {values.volume}</span>
            </div>
          )
        })}
      </div>
      <p>
        У обеих фигур квадрат со стороной {initial.a} в основании и высота {initial.h}. Сравните
        сечения на середине высоты. Как изменится их площадь, если поднять плоскость сечения?
      </p>
    </figure>
  )
}
