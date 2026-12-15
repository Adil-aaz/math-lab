import { Minus, Plus, Scan } from 'lucide-react'
import type { RefObject } from 'react'
import { views, type CameraControl, type View } from '../types'
import s from '../laboratory.module.css'

type Props = { control: RefObject<CameraControl | null>; view: View | null }
export function ViewControls({ control, view }: Props) {
  return (
    <div className={s.views} role="group" aria-label="Ракурс">
      {(Object.keys(views) as View[]).map((preset) => (
        <button
          key={preset}
          aria-pressed={view === preset}
          onClick={() => control.current?.view(preset)}
        >
          {views[preset]}
        </button>
      ))}
    </div>
  )
}
export function ZoomControls({ control }: Pick<Props, 'control'>) {
  return (
    <div className={s.zoom}>
      <button
        className="tool"
        title="Отдалить"
        aria-label="Отдалить"
        onClick={() => control.current?.zoom(1 / 1.2)}
      >
        <Minus size={17} />
      </button>
      <button
        className="tool"
        title="Приблизить"
        aria-label="Приблизить"
        onClick={() => control.current?.zoom(1.2)}
      >
        <Plus size={17} />
      </button>
      <button
        className="tool"
        title="Вернуть общий вид"
        aria-label="Вернуть общий вид"
        onClick={() => control.current?.view('oblique')}
      >
        <Scan size={17} />
      </button>
    </div>
  )
}
