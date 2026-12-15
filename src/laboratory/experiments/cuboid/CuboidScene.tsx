import { useLayoutEffect, useRef } from 'react'
import { type BufferGeometry, DoubleSide, Vector3 } from 'three'
import { SceneCanvas } from '../../core/SceneCanvas'
import type { CameraProps } from '../../core/CameraController'
import { colors, segments, type Model, type Layers } from './geometry'
import { labels } from './labels'
import type { Measures } from './mathematics'
import { Line } from '../../core/Line'
import { useSceneLabels } from '../../core/useSceneLabels'
function Triangle({ model }: { model: Model }) {
  const geometry = useRef<BufferGeometry>(null)
  useLayoutEffect(() => {
    const { A, C, C1 } = model.points
    const shape = geometry.current!
    // setFromPoints повторно использует буфер при изменении размеров.
    shape.setFromPoints([A, C, C1].map((p) => new Vector3(...p)))
    shape.computeBoundingSphere()
  }, [model])
  return (
    <mesh renderOrder={1}>
      <bufferGeometry ref={geometry} />
      <meshBasicMaterial
        color={colors.base}
        transparent
        opacity={0.15}
        depthWrite={false}
        side={DoubleSide}
      />
    </mesh>
  )
}

type Props = Omit<CameraProps, 'extent'> & {
  model: Model
  values: Measures
  layers: Layers
  onFailure: () => void
}

export default function CuboidScene({
  model,
  values,
  layers,
  onFailure,
  control,
  onView,
  view,
}: Props) {
  const { a, b, h, d } = values
  const {
    center,
    points: { C },
  } = model
  const drawn =
    view === 'top' && (layers.base || layers.projection)
      ? { ...layers, diagonal: false, projection: false, base: true }
      : layers
  const items = labels(model, values, drawn)
  const overlay = useSceneLabels(items, center)
  const unit =
    (view === 'top'
      ? Math.max(a, b)
      : view === 'side'
        ? Math.max(b, h)
        : view === 'front'
          ? Math.max(a, h)
          : d) / 400
  return (
    <>
      <SceneCanvas
        extent={[a, h, b]}
        control={control}
        view={view}
        onView={onView}
        onFailure={onFailure}
        afterRender={overlay.afterRender}
      >
        <mesh scale={[a, h, b]}>
          <boxGeometry />
          {['#467ac8', '#467ac8', '#91b5f9', '#537db4', '#7cacef', '#7cacef'].map((color, i) => (
            <meshBasicMaterial
              key={i}
              attach={'material-' + i}
              color={color}
              transparent
              opacity={0.16}
              depthWrite={false}
            />
          ))}
        </mesh>
        <group position={[-center[0], -center[1], -center[2]]}>
          {drawn.projection && drawn.diagonal && <Triangle model={model} />}
          {segments(model, drawn).map(({ segment, stroke }, i) => (
            <Line
              key={stroke + i}
              segment={segment}
              color={colors[stroke]}
              radius={
                unit *
                (stroke === 'edges' || stroke === 'angle'
                  ? 0.85
                  : stroke === 'diagonal'
                    ? 2.35
                    : 1.8)
              }
            />
          ))}
          {items
            .filter((l) => l.kind === 'vertex' && l.text !== 'B')
            .map((l) => (
              <mesh key={l.text} position={l.from} scale={unit * 4.3}>
                <sphereGeometry args={[1, 14, 10]} />
                <meshBasicMaterial
                  color={
                    drawn.diagonal && l.from !== C
                      ? colors.diagonal
                      : drawn.base || drawn.projection
                        ? colors.base
                        : colors.edges
                  }
                />
              </mesh>
            ))}
        </group>
      </SceneCanvas>
      {overlay.labels}
    </>
  )
}
