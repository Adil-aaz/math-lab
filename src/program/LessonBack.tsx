import { ArrowLeft } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { mapPath, numberLabel } from '../curriculum/ent'
import { edition2026 } from '../curriculum/ent/2026'

export function LessonBack({
  topic,
  number,
  className = '',
}: {
  topic: string
  number: number
  className?: string
}) {
  const { state } = useLocation()
  const query =
    typeof state?.lessonQuery === 'string' && state.lessonQuery
      ? '?' + new URLSearchParams({ q: state.lessonQuery })
      : ''
  const fromSearch = state?.lessonSearch && query
  const map = mapPath(edition2026)
  return (
    <Link
      className={'text-link ' + className}
      to={(fromSearch ? map : map + '/topic/' + topic) + query}
    >
      <ArrowLeft size={16} />
      {fromSearch ? 'К результатам поиска' : 'К теме ' + numberLabel(number)}
    </Link>
  )
}
