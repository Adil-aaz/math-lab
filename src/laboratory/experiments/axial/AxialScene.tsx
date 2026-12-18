import type { Slice } from './plane'
import { value } from '../../length'
import { useMemo } from 'react'
import { DoubleSide } from 'three'
import { SceneCanvas } from '../../core/SceneCanvas'
import { Vertices } from '../../core/SpatialPrimitives'
import { Line } from '../../core/Line'
import { useSceneLabels } from '../../core/useSceneLabels'
import type { CameraProps } from '../../core/CameraController'
import type { Point } from '../../types'
import { section, type Focus } from './geometry'
import type { Measures } from './mathematics'

function Shell({ m, unit }: { m: Measures; unit: number }) {
  const { r, h, cone } = m
  return (
    <>
      <ambientLight intensity={1.45} />
      <directionalLight position={[4, 5, 3]} intensity={2.1} />
      <mesh scale={[r, h, r]}>
        <cylinderGeometry args={[cone ? 0 : 1, 1, 1, 144]} />
        <meshPhongMaterial
          color="#83b5ed"
          transparent
          opacity={0.16}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>
      {(cone ? [-h / 2] : [-h / 2, h / 2]).map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, unit, 8, 144]} />
          <meshBasicMaterial color="#6f90b9" />
        </mesh>
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6
        const x = r * Math.cos(a),
          z = r * Math.sin(a)
        return (
          <Line
            key={i}
            segment={[[x, -h / 2, z], cone ? [0, h / 2, 0] : [x, h / 2, z]]}
            color="#adc4df"
            radius={unit * 0.42}
          />
        )
      })}
    </>
  )
}

type Props = Omit<CameraProps, 'extent' | 'boundingRadius'> & {
  m: Measures
  cut?: Slice
  focus?: Focus
  degrees: number
  showBody: boolean
  onFailure: () => void
}
export default function AxialScene({ m, cut, focus, degrees, showBody, ...camera }: Props) {
  const model = useMemo(() => section(m, degrees, focus), [m, degrees, focus])
  const { diameter, h, cone } = m
  const topView = camera.view === 'top'
  const overlay = useSceneLabels(
    cut
      ? [
          {
            text: 'z ' + value(cut.level),
            kind: 'vertex',
            from: cut.onAxis,
            to: cut.onAxis,
            color: '#975217',
          },
        ]
      : topView
        ? model.labels.filter((label) => label.kind === 'r' || label.kind === 'd-width')
        : model.labels,
  )
  const unit = (topView ? diameter : Math.hypot(diameter, h)) / 390
  const { left, right, top, base, upperRight, outline } = model
  const triangles: Point[] = cone
    ? [focus === 'triangle' ? base : left, right, top]
    : [left, right, upperRight, left, upperRight, outline[3]!]
  return (
    <>
      <SceneCanvas
        {...camera}
        extent={[diameter, h, diameter]}
        boundingRadius={Math.hypot(m.r, h / 2)}
        afterRender={overlay.afterRender}
      >
        {showBody && <Shell m={m} unit={unit} />}
        {cut ? (
          <>
            <MovingPlane cut={cut} unit={unit} />
            {cut.level > 0 && (
              <Line segment={[base, cut.onAxis]} color="#975217" radius={unit * 1.25} />
            )}
            {cut.slope !== 0 && cone && (
              <mesh position={cut.onAxis} scale={unit * 3}>
                <sphereGeometry args={[1, 14, 10]} />
                <meshBasicMaterial color="#975217" />
              </mesh>
            )}
          </>
        ) : (
          <>
            <mesh>
              <Vertices points={triangles} />
              <meshBasicMaterial
                color="#14a38a"
                transparent
                opacity={focus === 'body' ? 0 : 0.28}
                side={DoubleSide}
                depthWrite={false}
              />
            </mesh>
            {(topView ? model.topStrokes : model.strokes).map(({ segment, color, weight }, i) => (
              <Line key={i} segment={segment} color={color} radius={unit * weight} />
            ))}
            {[base, top, left, right].map((point, i) => (
              <mesh key={i} position={point} scale={unit * 3.7}>
                <sphereGeometry args={[1, 12, 10]} />
                <meshBasicMaterial color="#22456e" />
              </mesh>
            ))}
          </>
        )}
      </SceneCanvas>
      {overlay.labels}
    </>
  )
}

function MovingPlane({ cut, unit }: { cut: Slice; unit: number }) {
  const { center, frame, outline, major } = cut
  const fill = outline.flatMap((p, i) => [center, p, outline[(i + 1) % outline.length]!])
  return (
    <>
      <mesh>
        <Vertices points={[frame[0]!, frame[1]!, frame[2]!, frame[0]!, frame[2]!, frame[3]!]} />
        <meshBasicMaterial
          color="#ff9f34"
          opacity={0.13}
          transparent
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>
      {frame.map((p, i) => (
        <Line key={i} segment={[p, frame[(i + 1) % 4]!]} color="#b35c18" radius={unit * 0.8} />
      ))}
      {major > 0 && (
        <>
          <mesh renderOrder={2}>
            <Vertices points={fill} />
            <meshBasicMaterial
              transparent
              opacity={0.57}
              color="#00ab91"
              side={DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <lineLoop>
            <Vertices points={outline} />
            <lineBasicMaterial color="#006958" />
          </lineLoop>
          {[0, outline.length / 4].map((i) => (
            <Line key={i} segment={[center, outline[i]!]} color="#163ca5" radius={unit * 1.85} />
          ))}
        </>
      )}
      <mesh position={center} scale={unit * 3.5}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshBasicMaterial color="#183654" />
      </mesh>
    </>
  )
}
