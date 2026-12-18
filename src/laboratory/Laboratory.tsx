import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { exercise, exercisePath, skillPath } from '../course/bank'
import type { Skill } from '../course/model'
import type { Experiment } from './registry'
import s from './laboratory.module.css'

type Props = { skill: Skill; experiment: Experiment; inRoom?: boolean }
export function Laboratory({ skill, experiment, inRoom }: Props) {
  const practice = exercise(skill, 'train', 'B')
  const Experiment = experiment.component
  return (
    <div className={s.lab}>
      <header className={s.heading}>
        <Link
          className="text-link"
          to={inRoom ? '/world' : skillPath(practice.topic, skill)}
          replace={inRoom}
        >
          <ArrowLeft size={16} />
          {inRoom ? 'В комнату' : 'К занятию'}
        </Link>
        <h1>{experiment.title}</h1>
        <Link className="primary" to={exercisePath(exercise(skill, 'control', 'B'))}>
          Самостоятельная задача <ArrowRight size={16} />
        </Link>
      </header>
      <Experiment practice={exercisePath(practice)} />
    </div>
  )
}
