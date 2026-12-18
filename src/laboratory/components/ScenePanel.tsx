import { StationContext } from '../StationContext'
import { useContext, Suspense, useState, useCallback, type ReactNode } from 'react'
import { Move3D } from 'lucide-react'
import { SceneBoundary } from '../core/SceneBoundary'
import type { CameraProps } from '../core/CameraController'
import { ViewControls, ZoomControls } from './ViewControls'
import type { View } from '../types'
import s from '../laboratory.module.css'

const failed = 'Не удалось запустить 3D. На схеме можно менять параметры и проверять вычисления.'
const lost = 'Связь с 3D прервалась. Продолжайте на схеме с теми же параметрами.'

type SceneProps = Omit<CameraProps, 'extent'> & { onFailure: () => void }
type Props = {
  control: SceneProps['control']
  scene: (props: SceneProps) => ReactNode
  diagram: ReactNode
  hints: Record<View, string>
  children: ReactNode
  toolbar?: ReactNode
  sceneControls?: ReactNode
}
export function ScenePanel({
  control,
  scene,
  diagram,
  hints,
  toolbar,
  sceneControls,
  children,
}: Props) {
  const { active, flat } = useContext(StationContext)
  const [mode, setMode] = useState<'3d' | 'svg'>(flat ? 'svg' : '3d')
  const [message, setMessage] = useState('')
  const [view, setView] = useState<View | null>('oblique')
  const fallback = useCallback((reason: string) => {
    setMode('svg')
    setMessage(reason)
  }, [])
  const onFailure = useCallback(() => fallback(lost), [fallback])
  const three = mode === '3d' && !flat
  return (
    <>
      <div className={s.toolbar}>
        <div className={s.modes} role="group" aria-label="Отображение">
          <button
            aria-pressed={three}
            disabled={flat}
            title={flat ? 'WebGL недоступен' : undefined}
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
        {toolbar}
        {three && <ZoomControls control={control} />}
      </div>
      {message && (
        <p role="status" className={s.notice}>
          {message}
        </p>
      )}
      <div className={s.stage}>
        {!active ? null : three ? (
          <SceneBoundary onFailure={() => fallback(failed)}>
            <Suspense fallback={<p className={s.loading}>Открываем модель…</p>}>
              {scene({ control, view, onView: setView, onFailure })}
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
          {sceneControls}
        </>
      )}
      {children}
    </>
  )
}
