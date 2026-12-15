import { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { Move3D } from 'lucide-react'
import { SceneBoundary } from '../../core/SceneBoundary'
import { ViewControls, ZoomControls } from '../../components/ViewControls'
import type { CameraControl, View } from '../../types'
import { cuboid, visible } from './geometry'
import { initial, example, isLength, measure, result, type Dimensions } from './mathematics'
import { CuboidControls } from './CuboidControls'
import { FormulaPanel } from './FormulaPanel'
import { CuboidSvg } from './CuboidSvg'
import { SelfCheck } from './SelfCheck'
import s from '../../laboratory.module.css'

const Scene = lazy(() => import('./CuboidScene'))
const failed = 'Не удалось запустить 3D. На схеме можно менять размеры и проверять вычисления.'
const lost = 'Связь с 3D прервалась. Продолжайте на схеме с теми же размерами.'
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
  const [mode, setMode] = useState<'3d' | 'svg'>('3d')
  const [message, setMessage] = useState('')
  const [view, setView] = useState<View | null>('oblique')
  const control = useRef<CameraControl | null>(null)
  const station = useRef<HTMLDivElement>(null)
  const values = measure(dims)
  const model = useMemo(() => cuboid(dims), [dims])
  const fallback = useCallback((reason: string) => {
    setMode('svg')
    setMessage(reason)
  }, [])
  const onFailure = useCallback(() => fallback(lost), [fallback])
  const three = mode === '3d'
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
          <div className={s.toolbar}>
            <div className={s.modes} role="group" aria-label="Отображение">
              <button
                aria-pressed={three}
                onClick={() => {
                  setMessage('')
                  setMode('3d')
                }}
              >
                3D
              </button>
              <button
                aria-pressed={!three}
                onClick={() => {
                  setMessage('')
                  setMode('svg')
                }}
              >
                Схема
              </button>
            </div>
            {three && <ZoomControls control={control} />}
          </div>
          {message && (
            <p role="status" className={s.notice}>
              {message}
            </p>
          )}
          <div className={s.stage}>
            {three ? (
              <SceneBoundary onFailure={() => fallback(failed)}>
                <Suspense fallback={<p className={s.loading}>Открываем модель…</p>}>
                  <Scene
                    values={values}
                    model={model}
                    layers={layers}
                    control={control}
                    onFailure={onFailure}
                    view={view}
                    onView={setView}
                  />
                </Suspense>
              </SceneBoundary>
            ) : (
              diagram
            )}
          </div>
          {three && (
            <>
              <p className={s.gesture}>
                <Move3D size={15} /> {hints[view ?? 'oblique']}
              </p>
              <ViewControls control={control} view={view} />
            </>
          )}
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
      <SelfCheck apply={apply} practice={practice} />
    </>
  )
}
