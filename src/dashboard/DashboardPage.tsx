import { Link } from 'react-router'
import { Archive, ArrowRight, ChevronRight, NotebookPen } from 'lucide-react'
import { sheetPath } from '../curriculum/registry'
import { sheets } from '../curriculum/sheets'
import { useProgress } from '../progress/useProgress'
import { summarize } from '../progress/statistics'
import s from './dashboard.module.css'

export function ArchivePage() {
  const { data } = useProgress()
  const { lastSheet, last } = summarize(data)
  return (
    <div className="page">
      <header className="page-header">
        <div className="spread">
          <h1>Архив умножения</h1>
          <Link className="secondary" to="/progress">
            <NotebookPen size={17} />
            История и заметки
          </Link>
        </div>
      </header>
      <section className={'panel ' + s.content}>
        <div className={s.title}>
          <div>
            <div className="eyebrow">Арифметика</div>
            <h2>Многозначное умножение</h2>
            <p lang="kk">Көптаңбалы сандарды көбейту</p>
          </div>
          <Link className="primary" to={sheetPath((lastSheet ?? sheets[0]).id)}>
            {lastSheet ? 'Продолжить' : 'Открыть первый лист'}
            <ArrowRight size={17} />
          </Link>
        </div>
        <h3 className="eyebrow">Справочные листы</h3>
        <ol>
          {sheets.map((sheet, i) => (
            <li key={sheet.id}>
              <Link className={s.item} to={sheetPath(sheet.id)}>
                <span className="number">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <strong>{sheet.title}</strong>
                  <p>{sheet.description}</p>
                </div>
                {data.visits.some((v) => v.lessonId === sheet.id && v.note.trim()) && (
                  <NotebookPen size={16} aria-label="Есть заметка" />
                )}
                <ChevronRight size={18} />
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <Link className={s.archive} to="/learn">
        <Archive size={21} />
        <div>
          <strong>Архив планов</strong>
          <p>
            {last
              ? 'Продолжить с плана «' + last.title + '»'
              : 'Планы десяти уроков и заметки из первой версии'}
          </p>
        </div>
        <ArrowRight size={18} />
      </Link>
    </div>
  )
}
