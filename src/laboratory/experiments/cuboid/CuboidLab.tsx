import { lazy, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { ScenePanel } from '../../components/ScenePanel'
import type { CameraControl } from '../../types'
import { cuboid, visible } from './geometry'
import { initial, example, isLength, measure, result, type Dimensions } from './mathematics'
import { CuboidControls } from './CuboidControls'
import { FormulaPanel } from './FormulaPanel'
import { CuboidSvg } from './CuboidSvg'
import { SelfCheck } from '../../components/SelfCheck'
import { questions } from './scenario'
import s from '../../laboratory.module.css'

const Scene = lazy(() => import('./CuboidScene'))
const hints = {
  oblique: 'Вращайте мышью, пальцем или стрелками',
  top: 'Сверху C₁ совпадает с C, а AC₁ — с AC.',
  front: 'Спереди B и C совпадают. Видны длина и высота.',
  side: 'Справа A и B совпадают. Видны ширина и высота.',
}

export function CuboidLab({ practice }: { practice: string }) {
  const { state } = useLocation()
  const [dims, resize] = useState<Dimensions>(() =>
    isLength(state?.h) ? { ...initial, h: state.h } : initial,
  )
  const [layers, show] = useState({ ...visible, projection: state?.project !== false })
  const control = useRef<CameraControl | null>(null)
  const station = useRef<HTMLDivElement>(null)
  const values = measure(dims)
  const model = useMemo(() => cuboid(dims), [dims])
  function apply(dimensions: Dimensions) {
    resize(dimensions)
    show(visible)
    control.current?.view('oblique')
    station.current?.scrollIntoView({ block: 'nearest' })
  }
  const diagram = <CuboidSvg model={model} layers={layers} values={values} />
  return (
    <>
      <div className={s.grid}>
        <div className={'panel ' + s.station} ref={station}>
          <ScenePanel
            control={control}
            diagram={diagram}
            hints={hints}
            scene={(props) => <Scene {...props} values={values} model={model} layers={layers} />}
          >
            <output className={s.reading} aria-label="Результат измерений">
              <span>
                <small>Проекция</small>
                <b className={s.green}>p {result(values.p)}</b>
              </span>
              <span>
                <small>Диагональ</small>
                <b className={s.blue}>d {result(values.d)}</b>
              </span>
            </output>
          </ScenePanel>
        </div>
        <CuboidControls
          dimensions={dims}
          resize={resize}
          layers={layers}
          show={show}
          reset={() => apply(initial)}
        />
        <FormulaPanel values={values} applyExample={() => apply(example)} />
      </div>
      <SelfCheck questions={questions} apply={apply} practice={practice} />
    </>
  )
}
