import { useLayoutEffect, useRef } from 'react'
import { type BufferGeometry, DoubleSide, FrontSide, Vector3 } from 'three'
import { SceneCanvas } from '../../core/SceneCanvas'
import type { CameraProps } from '../../core/CameraController'
import { colors, segments, type Model, type Layers } from './geometry'
import { constructionLabels, labels } from './labels'
import type { ThreeEvent } from '@react-three/fiber'
import { accent, type Inspector } from './construction'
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
  inspector?: Inspector
  onFailure: () => void
}

export default function CuboidScene({
  model,
  values,
  layers,
  inspector,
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
  const items = inspector ? constructionLabels(model, values, drawn) : labels(model, values, drawn)
  const selected = inspector?.selected
  const selectedEdge = selected?.kind === 'edge' ? model.edges[selected.index] : null
  const overlay = useSceneLabels(items, center)
  const weight = {
    edges: inspector ? 1.23 : 0.85,
    angle: 0.85,
    base: 1.8,
    height: 1.8,
    diagonal: 2.35,
  }
  const unit =
    (view === 'top'
      ? Math.max(a, b)
      : view === 'side'
        ? Math.max(b, h)
        : view === 'front'
          ? Math.max(a, h)
          : d) / 400
  function pick(e: ThreeEvent<MouseEvent>) {
    if (!inspector || e.delta > 5) return
    e.stopPropagation()
    // Для тонких рёбер допускаем попадание рядом. Из совпадающих точек выбираем ближнюю.
    const local = (point: number[]) => new Vector3(...point).sub(new Vector3(...center))
    const { ray } = e
    const vertex = Object.values(model.points)
      .map((point, index) => {
        const p = local(point)
        return { index, dist: ray.distanceToPoint(p), depth: p.distanceTo(ray.origin) }
      })
      .filter((v) => v.dist <= unit * 10)
      .sort((a, b) => (Math.abs(a.dist - b.dist) < 1e-6 ? a.depth - b.depth : a.dist - b.dist))[0]
    if (vertex) return inspector.select({ kind: 'vertex', index: vertex.index })
    const edge = model.edges
      .map(([a, b], index) => {
        const p = new Vector3()
        const distance = ray.distanceSqToSegment(local(a), local(b), undefined, p)
        return { index, distance, depth: p.distanceTo(ray.origin) }
      })
      .filter((e) => e.distance <= (unit * 8) ** 2)
      .sort((a, b) =>
        Math.abs(a.distance - b.distance) < 1e-6 ? a.depth - b.depth : a.distance - b.distance,
      )[0]
    if (edge) return inspector.select({ kind: 'edge', index: edge.index })
    const face = e.intersections.find((hit) => hit.object.name === 'cuboid-body')?.face
    if (face) inspector.select({ kind: 'face', index: face.materialIndex })
  }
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
        <group onClick={inspector ? pick : undefined}>
          {/* Захват касаний вблизи тонкого внешнего контура. */}
          {inspector && (
            <mesh visible={false} scale={d / 2 + 12 * unit}>
              <sphereGeometry args={[1, 24, 16]} />
              <meshBasicMaterial />
            </mesh>
          )}
          <mesh name="cuboid-body" scale={[a, h, b]}>
            <boxGeometry />
            {['#467ac8', '#467ac8', '#91b5f9', '#537db4', '#7cacef', '#7cacef'].map((color, i) => (
              <meshBasicMaterial
                key={i}
                attach={'material-' + i}
                color={selected?.kind === 'face' && selected.index === i ? '#0baf99' : color}
                side={selected?.kind === 'face' && selected.index === i ? DoubleSide : FrontSide}
                transparent
                opacity={
                  selected?.kind === 'face' && selected.index === i ? 0.57 : inspector ? 0.21 : 0.16
                }
                depthWrite={false}
              />
            ))}
          </mesh>
          <group position={[-center[0], -center[1], -center[2]]}>
            {drawn.projection && drawn.diagonal && <Triangle model={model} />}
            {segments(model, drawn).map(({ segment, stroke }, i) => {
              const highlighted =
                selectedEdge && selectedEdge[0] === segment[0] && selectedEdge[1] === segment[1]
              return (
                <Line
                  key={stroke + i}
                  segment={segment}
                  color={highlighted ? accent : colors[stroke]}
                  radius={unit * (highlighted ? 3.6 : weight[stroke])}
                />
              )
            })}
            {items
              .filter((l) => l.kind === 'vertex' && (inspector || l.text !== 'B'))
              .map((l, index) => {
                const highlighted = selected?.kind === 'vertex' && selected.index === index
                let color = colors.edges
                if (inspector) color = highlighted ? accent : '#23456e'
                else if (drawn.diagonal && l.from !== C) color = colors.diagonal
                else if (drawn.base || drawn.projection) color = colors.base
                return (
                  <mesh key={l.text} position={l.from} scale={unit * (highlighted ? 8 : 4.3)}>
                    <sphereGeometry args={[1, 14, 10]} />
                    <meshBasicMaterial color={color} />
                  </mesh>
                )
              })}
          </group>
        </group>
      </SceneCanvas>
      {overlay.labels}
    </>
  )
}
