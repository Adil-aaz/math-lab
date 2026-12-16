import { useLayoutEffect, useMemo, useRef } from 'react'
import { Quaternion, Vector3, type BufferGeometry } from 'three'
import type { Point } from '../types'
import { Line } from './Line'
import { origin, scale } from './coordinates'
export function Arrow({ end, color, width }: { end: Point; color: string; width: number }) {
  const direction = new Vector3(...end)
  const length = direction.length()
  if (!length) return null
  const head = Math.min(6 * width, 0.32 * length)
  const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize())
  return (
    <>
      <Line segment={[origin, scale(end, 1 - head / length)]} color={color} radius={width} />
      <mesh position={scale(end, 1 - head / length / 2)} quaternion={rotation}>
        <coneGeometry args={[width * 2.5, head, 20]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </>
  )
}

// Пока число вершин сохраняется, обновляем координаты в прежнем буфере.
export function Vertices({ points }: { points: Point[] }) {
  const geometry = useRef<BufferGeometry>(null)
  useLayoutEffect(() => {
    const g = geometry.current!
    g.setFromPoints(points.map((p) => new Vector3(...p)))
    g.computeBoundingSphere()
  }, [points])
  return <bufferGeometry key={points.length} ref={geometry} />
}

export function Grid({ size }: { size: number }) {
  const points = useMemo(() => {
    const lines: Point[] = []
    for (let i = 1; i <= size; i++) {
      for (const n of [-i, i]) lines.push([-size, 0, n], [size, 0, n], [n, 0, -size], [n, 0, size])
    }
    return lines
  }, [size])
  return (
    <lineSegments>
      <Vertices points={points} />
      <lineBasicMaterial color="#c7d6ea" transparent opacity={0.8} depthWrite={false} />
    </lineSegments>
  )
}
