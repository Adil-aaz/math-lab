import { expect, test } from 'vitest'
import { approach, entrance, stations, walk } from '../../src/world/navigation'
import { experimentFor } from '../../src/laboratory/registry'
import { lessons } from '../../src/course/bank'

test('Станции совпадают с опытами курса, к каждому есть свободный подход', () => {
  const ids = lessons.flatMap((u) => u.skills.map((s) => s.id)).filter((id) => experimentFor(id))
  expect(stations.map((s) => s.id).sort()).toEqual(ids.sort())
  for (const station of stations) {
    const pose = approach(station)
    const dist = () => Math.hypot(pose.x - station.x, pose.z - station.z)
    for (const other of stations)
      expect(Math.hypot(pose.x - other.x, pose.z - other.z)).toBeGreaterThan(1.59)
    expect(dist()).toBeCloseTo(3.65)
    for (let i = 0; i < 15; i++) walk(pose, 0, 1, 0.08)
    expect(dist()).toBeCloseTo(1.59)
  }
})

test('Скорость не зависит от диагонали и частоты кадров, стены ограничивают движение', () => {
  const a = { ...entrance },
    b = { ...entrance }
  for (let i = 0; i < 60; i++) walk(a, 0, 1, 1 / 60)
  for (let i = 0; i < 20; i++) walk(b, 1, 1, 1 / 20)
  expect(Math.hypot(b.x, b.z - entrance.z)).toBeCloseTo(entrance.z - a.z)
  for (let i = 0; i < 150; i++) walk(a, 1, -1, 0.08)
  expect(a.x).toBe(9.25)
  expect(a.z).toBe(9.3)
  walk(a, -1, 0, 0.05)
  expect(a.x).toBeLessThan(9.25)
})
