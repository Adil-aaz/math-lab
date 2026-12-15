import { useLayoutEffect, useRef } from 'react'
import { type BufferGeometry, DoubleSide, Quaternion, Vector3 } from 'three'
import { SceneCanvas } from '../../core/SceneCanvas'
import type { CameraProps } from '../../core/CameraController'
import { colors, segments, type Model, type Layers } from './geometry'
import { labels, placeLabels } from './labels'
import type { Measures } from './mathematics'
import type { Segment } from '../../types'
import s from '../../laboratory.module.css'

const up = new Vector3(0, 1, 0)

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

function Line({
  segment: [start, end],
  color,
  radius,
}: {
  segment: Segment
  color: string
  radius: number
}) {
  const from = new Vector3(...start)
  const to = new Vector3(...end)
  const midpoint = from.clone().lerp(to, 0.5)
  const direction = to.sub(from)
  const rotation = new Quaternion().setFromUnitVectors(up, direction.clone().normalize())
  return (
    <mesh position={midpoint} quaternion={rotation} scale={[radius, direction.length(), radius]}>
      <cylinderGeometry args={[1, 1, 1, 10]} />
      <meshBasicMaterial color={color} />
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
  const overlay = useRef<HTMLDivElement>(null)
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
  const point = new Vector3()
  const origin = new Vector3(...center)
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
        afterRender={({ camera, size: { width, height } }) => {
          if (!overlay.current) return
          const positions = placeLabels(
            items,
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
            span.style.visibility = pos ? 'visible' : 'hidden'
            if (pos)
              span.style.transform =
                'translate(' + pos.x + 'px,' + pos.y + 'px) translate(-50%, -50%)'
          })
        }}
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
      <div ref={overlay} className={s.labels} aria-hidden="true">
        {items.map(({ text, color, kind }) => (
          <span key={kind + text} style={{ color }}>
            {text}
          </span>
        ))}
      </div>
    </>
  )
}
