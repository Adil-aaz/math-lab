import { useRef, useLayoutEffect } from 'react'
import { DoubleSide, Vector3, type BufferGeometry } from 'three'
import type { CameraProps } from '../../core/CameraController'
import { SceneCanvas } from '../../core/SceneCanvas'
import { Line } from '../../core/Line'
import { useSceneLabels } from '../../core/useSceneLabels'
import type { Model, Part } from './geometry'
import type { Measures } from './mathematics'

function Face({
  vertices,
  color,
  opacity,
  part,
  select,
}: Model['faces'][number] & { select: (p: Part) => void }) {
  const ref = useRef<BufferGeometry>(null)
  useLayoutEffect(() => {
    const shape = ref.current!
    shape.setFromPoints(vertices.map((p) => new Vector3(...p)))
    shape.computeBoundingSphere()
  }, [vertices])
  return (
    <mesh
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta <= 5) select(part)
      }}
    >
      <bufferGeometry ref={ref}>
        <bufferAttribute attach="index" args={[vertices.length === 3 ? triangle : quad, 1]} />
      </bufferGeometry>
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        side={DoubleSide}
        depthWrite={false}
      />
    </mesh>
  )
}
const triangle = new Uint16Array([0, 1, 2])
const quad = new Uint16Array([0, 1, 2, 0, 2, 3])

type Props = Omit<CameraProps, 'extent'> & {
  model: Model
  select: (part: Part) => void
  values: Measures
  onFailure: () => void
}
export default function VolumeScene({ model, values, select, ...controls }: Props) {
  const { a, h, solid } = values
  const overlay = useSceneLabels(model.labels)
  const unit = (controls.view === 'top' ? a : Math.max(a, h)) / 270
  return (
    <>
      <SceneCanvas {...controls} extent={[a, h, a]} afterRender={overlay.afterRender}>
        {model.faces.map((face, i) => (
          <Face select={select} key={solid + i} {...face} />
        ))}
        {model.edges.map(({ segment, color, width }, i) => (
          <Line key={i} segment={segment} radius={unit * width} color={color} />
        ))}
        {[model.apex, model.foot].map((p, i) => (
          <mesh key={i} position={p} scale={unit * 3.6}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshBasicMaterial color="#a5570d" />
          </mesh>
        ))}
      </SceneCanvas>
      {overlay.labels}
    </>
  )
}
