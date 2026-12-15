import type { ComponentType } from 'react'
import { CuboidLab } from './experiments/cuboid/CuboidLab'

export type Experiment = { title: string; component: ComponentType<{ practice: string }> }

const experiments = new Map<string, Experiment>([
  ['diagonal', { title: 'Диагональ параллелепипеда', component: CuboidLab }],
])
export function experimentFor(skillId: string) {
  return experiments.get(skillId)
}
