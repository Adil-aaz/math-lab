import type { ComponentType } from 'react'
import { VolumeLab } from './experiments/volume/VolumeLab'
import { CuboidLab } from './experiments/cuboid/CuboidLab'
import { VectorLab } from './experiments/vectors/VectorLab'
import { TransformLab } from './experiments/transform/TransformLab'
import { AxialLab } from './experiments/axial/AxialLab'

export type Experiment = { title: string; component: ComponentType<{ practice: string }> }

const experiments = new Map<string, Experiment>([
  ['section', { title: 'Сечения тел вращения', component: AxialLab }],
  ['dot3', { title: 'Длина и угол между векторами', component: VectorLab }],
  ['move3', { title: 'Симметрия и перенос в пространстве', component: TransformLab }],
  ['volume', { title: 'Площади и объёмы', component: VolumeLab }],
  ['diagonal', { title: 'Диагональ параллелепипеда', component: CuboidLab }],
])
export function experimentFor(skillId: string) {
  return experiments.get(skillId)
}
