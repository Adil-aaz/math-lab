import { useMemo } from 'react'
import { DoubleSide } from 'three'
import { SceneCanvas } from '../../core/SceneCanvas'
import { Line } from '../../core/Line'
import { useSceneLabels } from '../../core/useSceneLabels'
import type { CameraProps } from '../../core/CameraController'
import type { Point } from '../../types'
import { arc } from './geometry'
import { colors, origin, scale, world } from '../../core/coordinates'
import { Arrow, Grid, Vertices } from '../../core/SpatialPrimitives'
import type { Measures } from './mathematics'

function Sector({ points }: { points: Point[] }) {
  if (!points.length) return null
  const edges: Point[] = [],
    triangles: Point[] = []
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!,
      b = points[i]!
    edges.push(a, b)
    triangles.push(origin, a, b)
  }
  return (
    <>
      <mesh>
        <Vertices points={triangles} />
        <meshBasicMaterial
          color="#ee970e"
          transparent
          opacity={0.23}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <lineSegments>
        <Vertices points={edges} />
        <lineBasicMaterial color={colors.angle} />
      </lineSegments>
    </>
  )
}

function Drop({ end, color }: { end: Point; color: string }) {
  const [x, y, z] = end
  if (!y || (!x && !z)) return null
  const points: Point[] = []
  for (let i = 0; i < 10; i++) points.push([x, (y * i) / 10, z], [x, (y * (i + 0.5)) / 10, z])
  return (
    <lineSegments>
      <Vertices points={points} />
      <lineBasicMaterial color={color} />
    </lineSegments>
  )
}

function label(text: string, from: Point, color: string) {
  return { text, from, to: from, kind: 'vertex', color }
}
type Props = Omit<CameraProps, 'extent' | 'boundingRadius'> & { m: Measures; onFailure: () => void }
export default function VectorScene({ m, ...camera }: Props) {
  const u = world(m.u),
    v = world(m.v)
  const gridSize = Math.max(3, ...m.u.map(Math.abs), ...m.v.map(Math.abs))
  const size = gridSize + 0.6
  const radius = Math.max(size, Math.sqrt(m.u2), Math.sqrt(m.v2))
  const axes: Point[] = [
    [size, 0, 0],
    [0, 0, -size],
    [0, size, 0],
  ]
  const points = useMemo(() => arc(m), [m])
  const same = m.collinear && m.dot > 0
  const items = []
  if (same && m.u2 === m.v2) items.push(label('u = v', u, colors.u))
  else {
    if (m.u2) items.push(label('u', u, colors.u))
    if (m.v2) items.push(label('v', v, colors.v))
  }
  axes.forEach((end, i) => items.push(label('xyz'[i]!, end, colors.axis)))
  const overlay = useSceneLabels(items)
  const width = radius * 0.019
  const diameter = radius * 2
  return (
    <>
      <SceneCanvas
        {...camera}
        extent={[diameter, diameter, diameter]}
        boundingRadius={radius}
        afterRender={overlay.afterRender}
      >
        <Grid size={gridSize} />
        {axes.map((end, i) => (
          <group key={i}>
            <Line segment={[scale(end, -1), origin]} color="#a1b2ca" radius={width * 0.25} />
            <Arrow end={end} width={width * 0.37} color={colors.axis} />
          </group>
        ))}
        <Drop end={u} color={colors.u} />
        <Drop end={v} color={colors.v} />
        <Sector points={points} />
        <Arrow end={u} color={colors.u} width={width * (same && m.u2 <= m.v2 ? 1.6 : 1)} />
        <Arrow end={v} color={colors.v} width={width * (same && m.v2 < m.u2 ? 1.6 : 1)} />
        <mesh scale={width * 1.65}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial color="#243d60" />
        </mesh>
      </SceneCanvas>
      {overlay.labels}
    </>
  )
}
