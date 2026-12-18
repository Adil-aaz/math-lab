// Координаты в метрах. В начальной позиции взгляд направлен вдоль −Z.
export const entrance = { x: 0, z: 7.6, yaw: 0, pitch: -0.055 }
export type Pose = typeof entrance
export const stations = [
  { id: 'diagonal', name: 'Конструктор', x: -6.55, z: 0.4, color: '#245ed7' },
  { id: 'volume', name: 'Объёмы', x: -4.05, z: -3.4, color: '#bd5909' },
  { id: 'section', name: 'Сечения', x: 0, z: -4.9, color: '#008475' },
  { id: 'dot3', name: 'Векторы', x: 4.05, z: -3.4, color: '#7347c6' },
  { id: 'move3', name: 'Симметрия', x: 6.55, z: 0.4, color: '#ba3d65' },
] as const
export type Station = (typeof stations)[number]
export const number = (i: number) => String(i + 1).padStart(2, '0')
export const facing = (s: Station) => Math.atan2(-s.x, entrance.z - s.z)
export const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x))
export function approach(s: Station): Pose {
  const yaw = facing(s)
  return { x: s.x + 3.65 * Math.sin(yaw), z: s.z + 3.65 * Math.cos(yaw), yaw, pitch: -0.09 }
}

export function walk(pose: Pose, right: number, forward: number, seconds: number) {
  const step = (4 * Math.min(seconds, 0.08)) / Math.max(1, Math.hypot(right, forward))
  const c = Math.cos(pose.yaw),
    s = Math.sin(pose.yaw)
  pose.x += step * (c * right - s * forward)
  pose.z -= step * (s * right + c * forward)
  // Сдвиг по касательной позволяет обойти подиум, даже если идти по диагонали.
  for (const station of stations) {
    const x = pose.x - station.x,
      z = pose.z - station.z
    const distance = Math.hypot(x, z)
    if (distance < 1.59 && distance > 0) {
      pose.x = station.x + (x * 1.59) / distance
      pose.z = station.z + (z * 1.59) / distance
    }
  }
  pose.x = clamp(pose.x, -9.25, 9.25)
  pose.z = clamp(pose.z, -7.3, 9.3)
}
