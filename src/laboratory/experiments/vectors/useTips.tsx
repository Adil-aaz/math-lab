import { useRef } from 'react'
import { Vector3 } from 'three'
import type { RootState } from '@react-three/fiber'
import type { Point, View } from '../../types'
import { colors, world } from '../../core/coordinates'
import { limits, type Pair } from './mathematics'
import styles from './vectors.module.css'

export type Handles = { pair: Pair; start: Point; change: (p: Pair) => void }
const planes = { top: [0, 1], front: [0, 2], side: [1, 2] } as const
export function useTips(handles: Handles | undefined, view: View | null) {
  const layer = useRef<HTMLDivElement>(null)
  const zoom = useRef(1)
  const drag = useRef<{ x: number; y: number; point: Point; factor: number; id: number } | null>(
    null,
  )
  const axes = view && view !== 'oblique' ? planes[view] : null
  const keys = ['u', 'v'] as const
  function place({ camera, size }: RootState) {
    if (!layer.current || !handles) return
    zoom.current = camera.zoom
    const first = new Vector3()
    keys.forEach((name, i) => {
      const tip = new Vector3(...world(handles.start))
        .add(new Vector3(...world(handles.pair[name])))
        .project(camera)
      const el = layer.current!.children[i] as HTMLElement
      const x = ((tip.x + 1) * size.width) / 2,
        y = ((1 - tip.y) * size.height) / 2
      const offset = i && Math.hypot(first.x - x, first.y - y) < 22 ? 24 : 0
      first.set(x, y, 0)
      el.style.transform = 'translate(' + (x + offset) + 'px,' + y + 'px) translate(-50%,-50%)'
    })
  }
  function move(name: keyof Pair, point: Point, dx: number, dy: number) {
    if (!handles || !axes) return
    const dest: Point = [...point]
    axes.forEach((axis, i) => {
      dest[axis] = Math.max(limits.min, Math.min(limits.max, point[axis] + Math.round(i ? dy : dx)))
    })
    handles.change({ ...handles.pair, [name]: dest })
  }
  const tips =
    handles && axes ? (
      <div className={styles.tips} ref={layer}>
        {keys.map((name) => (
          <button
            key={name}
            aria-label={'Переместить конец ' + name}
            style={{ borderColor: colors[name] }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              drag.current = {
                x: e.clientX,
                y: e.clientY,
                point: handles.pair[name],
                factor: zoom.current,
                id: e.pointerId,
              }
            }}
            onPointerMove={(e) => {
              const d = drag.current
              if (d?.id === e.pointerId)
                move(name, d.point, (e.clientX - d.x) / d.factor, (d.y - e.clientY) / d.factor)
            }}
            onLostPointerCapture={() => {
              drag.current = null
            }}
            onKeyDown={(e) => {
              if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) return
              e.preventDefault()
              move(
                name,
                handles.pair[name],
                Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft'),
                Number(e.key === 'ArrowUp') - Number(e.key === 'ArrowDown'),
              )
            }}
          />
        ))}
      </div>
    ) : null
  return { tips, place }
}
