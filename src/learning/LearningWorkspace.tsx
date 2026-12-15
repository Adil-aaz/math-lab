import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, NotebookPen } from 'lucide-react'
import { Link, NavLink, Navigate, useParams } from 'react-router'
import { allLessons, lessonPath } from '../curriculum/registry'
import { dictionary } from '../curriculum/terminology/dictionary'
import { useProgress } from '../progress/useProgress'
import { summarize } from '../progress/statistics'
import { DocumentNotes } from '../workspace/Notes'
import s from './learning.module.css'

export function LearningWorkspace() {
  const { lessonId } = useParams()
  const { data } = useProgress()
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const node = list.current
    const active = node?.querySelector<HTMLElement>('[aria-current="page"]')
    if (node && active)
      node.scrollTop = active.offsetTop - (node.clientHeight - active.offsetHeight) / 2
  }, [lessonId])
  const index = allLessons.findIndex((l) => l.id === lessonId)
  const lesson = allLessons[index]
  const prev = allLessons[index - 1],
    next = allLessons[index + 1]
  if (!lesson)
    return <Navigate replace to={lessonPath((summarize(data).last ?? allLessons[0]!).id)} />
  return (
    <div className="page stack">
      <Link to="/archive" className="text-link" style={{ justifySelf: 'start' }}>
        <ArrowLeft size={16} />К архиву
      </Link>
      <h1>Архив планов</h1>
      <div className={s.grid}>
        <nav className={'panel ' + s.list} aria-label="Планы уроков">
          <h2 className="eyebrow">Умножение · Первая версия</h2>
          <ol ref={list}>
            {allLessons.map((item, i) => (
              <li key={item.id}>
                <NavLink
                  to={lessonPath(item.id)}
                  className={({ isActive }) => (isActive ? s.active : '')}
                >
                  <span className="number">{String(i + 1).padStart(2, '0')}</span>
                  {item.title}
                  {data.visits.some((v) => v.lessonId === item.id && v.note.trim()) && (
                    <NotebookPen size={15} aria-label="Есть заметка" />
                  )}
                </NavLink>
              </li>
            ))}
          </ol>
        </nav>
        <article className="panel pad stack">
          <div className="eyebrow">
            План урока {index + 1} из {allLessons.length}
          </div>
          <h2>{lesson.title}</h2>
          <p>{lesson.objective}</p>
          <div>
            <h3>Термины</h3>
            <ul className={s.terms}>
              {lesson.terms.map((term) => (
                <li key={term}>
                  {dictionary[term].ru} <span lang="kk">— {dictionary[term].kk}</span>
                </li>
              ))}
            </ul>
          </div>
          <DocumentNotes key={lesson.id} id={lesson.id} />
          <div className="spread">
            {prev && (
              <Link className="text-link" to={lessonPath(prev.id)}>
                <ArrowLeft size={16} />
                Назад
              </Link>
            )}
            {next ? (
              <Link className="text-link" to={lessonPath(next.id)}>
                Следующий план
                <ArrowRight size={16} />
              </Link>
            ) : (
              <Link className="text-link" to="/progress">
                История и заметки
                <ArrowRight size={16} />
              </Link>
            )}
          </div>
        </article>
      </div>
    </div>
  )
}
