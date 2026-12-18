import { useTips, type Handles } from '../vectors/useTips'
import { DoubleSide } from 'three'
import { Arrow, Vertices } from '../../core/SpatialPrimitives'
import { Line } from '../../core/Line'
import { SceneCanvas } from '../../core/SceneCanvas'
import { useSceneLabels } from '../../core/useSceneLabels'
import type { CameraProps } from '../../core/CameraController'
import { colors, origin, scale } from '../../core/coordinates'
import type { Point } from '../../types'
import type { Drawing } from '../../core/drawing'

type Props = Omit<CameraProps, 'extent' | 'boundingRadius'> & {
  model: Drawing
  handles?: Handles
  onFailure: () => void
}
export default function TransformScene({ model, handles, ...camera }: Props) {
  const { points, axes, radius, bisected, arrow, image, corners } = model
  const { tips, place } = useTips(handles, camera.view)
  const overlay = useSceneLabels(model.labels)
  const diameter = radius * 2
  const unit = radius / 200
  const arrowLength = arrow ? Math.hypot(...arrow) : 0
  const markerRadius = Math.min(
    unit * (model.lines.length ? 4 : 9),
    arrowLength ? arrowLength / 5 : Infinity,
    bisected ? Math.hypot(...bisected[0].map((n, i) => n - image[i]!)) / 6 : Infinity,
  )
  return (
    <>
      <SceneCanvas
        {...camera}
        extent={[diameter, diameter, diameter]}
        boundingRadius={radius}
        afterRender={(state) => {
          overlay.afterRender(state)
          place(state)
        }}
      >
        {model.reflect && (
          <>
            <mesh>
              <Vertices
                points={[
                  corners[0]!,
                  corners[1]!,
                  corners[2]!,
                  corners[0]!,
                  corners[2]!,
                  corners[3]!,
                ]}
              />
              <meshBasicMaterial
                color="#81b1ee"
                transparent
                opacity={0.19}
                depthWrite={false}
                side={DoubleSide}
              />
            </mesh>
            {corners.map((p, i) => (
              <Line
                key={i}
                segment={[p, corners[(i + 1) % 4]!]}
                radius={unit * 0.68}
                color="#86a9dc"
              />
            ))}
          </>
        )}
        <lineSegments>
          <Vertices points={model.grid.flat()} />
          <lineBasicMaterial color="#bfd0e6" transparent opacity={0.8} depthWrite={false} />
        </lineSegments>
        {axes.map((axis, i) => (
          <group key={axis.text}>
            <Line segment={[model.negative[i]!, origin]} color="#96abc7" radius={unit * 0.85} />
            <Arrow end={axis.from} width={unit * 1.5} color={colors.axis} />
          </group>
        ))}
        {bisected && <Line segment={bisected} radius={markerRadius * 0.33} color="#4265b4" />}
        {arrow && (
          <group position={image}>
            <Arrow
              end={scale(arrow, 1 - markerRadius / arrowLength)}
              width={markerRadius * 0.45}
              color={colors.v}
            />
          </group>
        )}
        {model.shapes.map(({ vertices, color }, i) => (
          <mesh key={'face' + i}>
            <Vertices points={vertices} />
            <meshBasicMaterial
              color={color}
              side={DoubleSide}
              transparent
              opacity={0.25}
              depthWrite={false}
            />
          </mesh>
        ))}
        {model.lines.map(({ segment: [a, b], color, thin, arrow }, i) => {
          const delta: Point = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
          if (Math.hypot(...delta) < 1e-9) return null
          return arrow ? (
            <group position={a} key={'line' + i}>
              <Arrow end={delta} color={color} width={unit * (thin ? 1.9 : 3.35)} />
            </group>
          ) : (
            <Line
              key={'line' + i}
              segment={[a, b]}
              color={color}
              radius={unit * (thin ? 0.7 : 2)}
            />
          )
        })}
        {points.map((p) => (
          <mesh key={p.text} position={p.from} scale={markerRadius}>
            <sphereGeometry args={[1, 20, 16]} />
            <meshBasicMaterial color={p.color} />
          </mesh>
        ))}
      </SceneCanvas>
      {overlay.labels}
      {tips}
    </>
  )
}
