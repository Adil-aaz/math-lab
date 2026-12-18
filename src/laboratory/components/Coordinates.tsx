import { ParameterControl } from './ParameterControl'
import type { Point } from '../types'
import { format } from '../length'
import { parseCoordinate } from '../core/coordinates'
import styles from './Coordinates.module.css'

type Props = {
  name: string
  title: string
  point: Point
  secondary?: boolean
  limits: { min: number; max: number; step: number }
  onChange: (index: number, value: number) => void
}

export function Coordinates({ name, title, point, secondary, limits, onChange }: Props) {
  return (
    <div className={styles.group + ' ' + (secondary ? styles.second : styles.first)}>
      <h3>{title}</h3>
      {['x', 'y', 'z'].map((axis, i) => (
        <ParameterControl
          key={axis}
          label={name}
          symbol={axis}
          value={point[i]!}
          limits={limits}
          format={format}
          parse={(text) => parseCoordinate(text, limits.max)}
          onChange={(n) => onChange(i, n)}
        />
      ))}
    </div>
  )
}
