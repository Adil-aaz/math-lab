import { RotateCcw } from 'lucide-react'
import { ParameterControl } from '../../components/ParameterControl'
import { format, parseLength, limits, type Dimensions } from './mathematics'
import type { Layers } from './geometry'
import s from '../../laboratory.module.css'

type Props = {
  dimensions: Dimensions
  resize: (value: Dimensions) => void
  layers: Layers
  show: (value: Layers) => void
  reset: () => void
}

export function CuboidControls({ dimensions, resize, layers, show, reset }: Props) {
  return (
    <section className={'panel ' + s.controls} aria-label="Управление моделью">
      <div className="spread">
        <h2>Размеры</h2>
        <button className="text-link" onClick={reset}>
          <RotateCcw size={14} /> Сбросить
        </button>
      </div>
      {(
        [
          ['a', 'Длина'],
          ['b', 'Ширина'],
          ['h', 'Высота'],
        ] as const
      ).map(([symbol, label]) => (
        <ParameterControl
          key={symbol}
          {...{ symbol, label, limits, format }}
          value={dimensions[symbol]}
          parse={parseLength}
          onChange={(value) => resize({ ...dimensions, [symbol]: value })}
        />
      ))}
      <p>От 1 до 20 с шагом 0,5</p>
      <h2>Линии на модели</h2>
      {(
        [
          ['edges', 'Рёбра'],
          ['diagonal', 'Диагональ AC₁'],
          ['base', 'Диагональ основания AC'],
          ['projection', 'Проекция AC и высота CC₁'],
        ] as const
      ).map(([key, text]) => (
        <label key={key}>
          <input
            type="checkbox"
            checked={layers[key]}
            onChange={(e) => show({ ...layers, [key]: e.target.checked })}
          />
          {text}
        </label>
      ))}
      {layers.projection && layers.base && <p>Диагональ основания и проекция совпадают.</p>}
    </section>
  )
}
