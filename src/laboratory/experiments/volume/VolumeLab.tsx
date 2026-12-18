import { lazy, useMemo, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import type { CameraControl } from '../../types'
import { ScenePanel } from '../../components/ScenePanel'
import { SelfCheck } from '../../components/SelfCheck'
import { ParameterControl } from '../../components/ParameterControl'
import { format, parseLength, limits } from '../../length'
import { measure, value, initial, cutLimits, type Settings } from './mathematics'
import { geometry, parts, type Part } from './geometry'
import { volumePlan } from './investigation'
import { Picker } from '../../components/ExperimentTools'
import { Investigation } from '../../components/Investigation'
import { FormulaPanel, Surface } from './FormulaPanel'
import { VolumeSvg } from './VolumeSvg'
import { questions } from './scenario'
import s from '../../laboratory.module.css'
import v from './volume.module.css'

const Scene = lazy(() => import('./VolumeScene'))
const hints = {
  oblique: 'Вращайте мышью или пальцем',
  top: 'Сравните квадрат сечения с основанием.',
  front: 'Сечение параллельно основанию.',
  side: 'Высота перпендикулярна основанию.',
}
export function VolumeLab({ practice }: { practice: string }) {
  const [settings, change] = useState(initial)
  const [part, select] = useState<Part>('all')
  const values = useMemo(() => measure(settings), [settings])
  const { top, ...common } = parts
  const selected = values.pyramid && part === 'top' ? 'base' : part
  const model = useMemo(() => geometry(values, selected), [values, selected])
  const { a, h, area, surface, volume, lateral, pyramid } = values
  const detail =
    selected === 'height'
      ? 'Перпендикуляр к основанию · h = ' + format(h) + ' см'
      : selected === 'base' || selected === 'top'
        ? 'Квадрат · ' + format(area) + ' см²'
        : selected === 'sides'
          ? 'Четыре грани · Sбок ' + value(lateral) + ' см²'
          : selected.startsWith('side')
            ? (pyramid ? 'Треугольник · aℓ/2 ' : 'Прямоугольник · ah ') +
              value(lateral / 4) +
              ' см²'
            : selected === 'cut'
              ? 'Площадь сечения ' + value(values.cutArea) + ' см²'
              : 'Выберите часть в списке или нажмите на грань модели.'
  const control = useRef<CameraControl | null>(null)
  const station = useRef<HTMLDivElement>(null)
  function apply(dims: Settings) {
    select('all')
    change(dims)
    control.current?.view('oblique')
    station.current?.scrollIntoView({ block: 'nearest' })
  }
  const selector = (
    <div className={s.modes + ' ' + v.switcher} role="group" aria-label="Выбор фигуры">
      {(['pyramid', 'prism'] as const).map((solid) => (
        <button
          key={solid}
          aria-pressed={solid === values.solid}
          onClick={() => change({ ...settings, solid })}
        >
          {solid === 'pyramid' ? 'Пирамида' : 'Призма'}
        </button>
      ))}
    </div>
  )
  return (
    <>
      <div className={s.grid}>
        <div className={'panel ' + s.station + ' ' + v.station} ref={station}>
          <ScenePanel
            control={control}
            diagram={<VolumeSvg select={select} model={model} values={values} />}
            hints={hints}
            toolbar={selector}
            scene={(props) => <Scene {...props} select={select} model={model} values={values} />}
          >
            <div className={v.cut}>
              <label htmlFor="cut-level">
                Высота верхней части{' '}
                <b>
                  {values.percent}% · {format(values.topHeight)} из {format(values.h)}
                </b>
              </label>
              <input
                id="cut-level"
                type="range"
                {...cutLimits}
                value={values.percent}
                aria-valuetext={values.percent + '% высоты сверху'}
                onChange={(e) => change({ ...settings, percent: Number(e.target.value) })}
              />
            </div>
            <output className={s.reading + ' ' + v.values} aria-label="Результаты сечения">
              <span>
                <small>Площадь сечения</small>
                <b className={s.green}>S {value(values.cutArea)}</b>
              </span>
              <span>
                <small>Объём сверху</small>
                <b>V {value(values.topVolume)}</b>
              </span>
              <span>
                <small>Объём снизу</small>
                <b className={s.blue}>V {value(values.bottomVolume)}</b>
              </span>
            </output>
          </ScenePanel>
        </div>
        <section className={'panel ' + s.controls + ' ' + v.controls} aria-label="Параметры фигуры">
          <div className="spread">
            <h2>Размеры</h2>
            <button className="text-link" onClick={() => apply(initial)}>
              <RotateCcw size={14} />
              Сбросить
            </button>
          </div>
          {(
            [
              ['a', 'Сторона'],
              ['h', 'Высота'],
            ] as const
          ).map(([symbol, label]) => (
            <ParameterControl
              key={symbol}
              symbol={symbol}
              label={label}
              limits={limits}
              format={format}
              value={settings[symbol]}
              parse={parseLength}
              onChange={(n) => change({ ...settings, [symbol]: n })}
            />
          ))}
          <p>От 1 до 20 с шагом 0,5</p>
          <Picker
            label="Выделить на модели"
            options={pyramid ? common : parts}
            value={selected}
            change={select}
          />
          <p aria-live="polite">{detail}</p>
          <Surface values={values} />
        </section>
        <Investigation
          plan={volumePlan(settings, apply)}
          live={
            <>
              <p>
                Основание · {format(a)}² = {format(area)} см²
              </p>
              <b>
                V = {format(area)} × {format(h)}
                {pyramid ? ' ÷ 3' : ''} {value(volume)} см³
              </b>
              <b>
                Вся поверхность · S<sub>полн</sub> {value(surface)} см²
              </b>
            </>
          }
        >
          <FormulaPanel values={values} />
        </Investigation>
      </div>
      <SelfCheck questions={questions} apply={apply} practice={practice} />
    </>
  )
}
