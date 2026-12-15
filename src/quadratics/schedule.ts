import type { Attempt } from '../progress/ent'
import { group } from './questions'
export const delay = 72 * 60 * 60 * 1000
// Повторные решения не должны сдвигать уже назначенную проверку.
export function reviewAt(attempts: Attempt[]) {
  const times = group('control').map(
    (q) => attempts.find((a) => a.task === q.id && a.result !== 'skipped')?.submittedAt,
  )
  if (times.some((t) => !t)) return undefined
  return Math.max(...times.map((t) => Date.parse(t!))) + delay
}
export const dueText = (time: number) =>
  new Date(time).toLocaleString('ru-RU', { dateStyle: 'long', timeStyle: 'short' })
