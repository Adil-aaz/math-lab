import { Quaternion, Vector3 } from 'three'
import type { Segment } from '../types'
const up = new Vector3(0, 1, 0)
export function Line({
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
