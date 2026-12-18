import { useRef } from 'react'
import { Vector3 } from 'three'
import type { RootState } from '@react-three/fiber'
import type { Point } from '../types'
import { placeLabels, type Label } from './labels'
import s from '../laboratory.module.css'

export function useSceneLabels(items: Label[], center: Point = [0, 0, 0]) {
  const overlay = useRef<HTMLDivElement>(null)
  const point = new Vector3()
  const origin = new Vector3(...center)
  function afterRender({ camera, size: { width, height } }: RootState) {
    if (!overlay.current) return
    const labels =
      height < 280
        ? items.map((item) => (item.compact ? { ...item, text: item.compact } : item))
        : items
    const positions = placeLabels(
      labels,
      (p) => {
        point
          .set(...p)
          .sub(origin)
          .project(camera)
        return { x: (width * (1 + point.x)) / 2, y: (height * (1 - point.y)) / 2 }
      },
      width,
      height,
    )
    positions.forEach((pos, i) => {
      const span = overlay.current?.children[i] as HTMLElement | undefined
      if (!span) return
      const item = labels[i]!
      if (item.compact && span.textContent !== item.text) span.textContent = item.text
      span.style.visibility = pos ? 'visible' : 'hidden'
      if (pos)
        span.style.transform = 'translate(' + pos.x + 'px,' + pos.y + 'px) translate(-50%, -50%)'
    })
  }
  const labels = (
    <div ref={overlay} className={s.labels} aria-hidden="true">
      {items.map(({ text, color, kind }) => (
        <span key={kind + text} style={{ color }}>
          {text}
        </span>
      ))}
    </div>
  )

  return { labels, afterRender }
}
