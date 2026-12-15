import type { ComponentType } from 'react'
import { VolumeLab } from './experiments/volume/VolumeLab'
import { CuboidLab } from './experiments/cuboid/CuboidLab'

export type Experiment = { title: string; component: ComponentType<{ practice: string }> }

const experiments = new Map<string, Experiment>([
  ['volume', { title: 'Площади и объёмы', component: VolumeLab }],
  ['diagonal', { title: 'Диагональ параллелепипеда', component: CuboidLab }],
])
export function experimentFor(skillId: string) {
  return experiments.get(skillId)
}
