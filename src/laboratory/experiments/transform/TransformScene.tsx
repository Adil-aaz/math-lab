import { DoubleSide } from 'three'
import { Arrow, Vertices } from '../../core/SpatialPrimitives'
import { Line } from '../../core/Line'
import { SceneCanvas } from '../../core/SceneCanvas'
import { useSceneLabels } from '../../core/useSceneLabels'
import type { CameraProps } from '../../core/CameraController'
import { colors, origin, scale } from '../../core/coordinates'
import type { Model } from './geometry'

type Props = Omit<CameraProps, 'extent' | 'boundingRadius'> & {
  model: Model
  onFailure: () => void
}
export default function TransformScene({ model, ...camera }: Props) {
  const { points, axes, radius, bisected, arrow, image, corners } = model
  const overlay = useSceneLabels(model.labels)
  const diameter = radius * 2
  const unit = radius / 200
  const arrowLength = arrow ? Math.hypot(...arrow) : 0
  const markerRadius = Math.min(
    unit * 9,
    arrowLength ? arrowLength / 5 : Infinity,
    bisected ? Math.hypot(...bisected[0].map((n, i) => n - image[i]!)) / 6 : Infinity,
  )
  return (
    <>
      <SceneCanvas
        {...camera}
        extent={[diameter, diameter, diameter]}
        boundingRadius={radius}
        afterRender={overlay.afterRender}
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
        {points.map((p) => (
          <mesh key={p.text} position={p.from} scale={markerRadius}>
            <sphereGeometry args={[1, 20, 16]} />
            <meshBasicMaterial color={p.color} />
          </mesh>
        ))}
      </SceneCanvas>
      {overlay.labels}
    </>
  )
}
