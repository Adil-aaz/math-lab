import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, ArrowRight, ChevronRight, History, NotebookPen } from 'lucide-react'
import { documentPath, documentTitle } from '../curriculum/registry'
import { sheets } from '../curriculum/sheets'
import { useProgress } from './useProgress'
import { summarize } from './statistics'
import s from './progress.module.css'

export function ProgressPage() {
  const { data } = useProgress()
  const { notes, lastSheet } = summarize(data)
  const [onlyNotes, setOnlyNotes] = useState(false)
  const items = data.visits.filter((v) => !onlyNotes || v.note.trim())
  return (
    <div className="page">
      <header className="page-header">
        <Link className="text-link" to="/archive">
          <ArrowLeft size={16} />К архиву
        </Link>
        <h1 style={{ marginTop: 14 }}>История и заметки</h1>
        <p className="subtitle">
          Здесь собраны ваши записи и просмотры из архива умножения. Они не влияют на оценку
          готовности к ЕНТ.
        </p>
      </header>
      <div className="panel">
        <div className={s.filters} role="group" aria-label="Фильтр записей">
          <button aria-pressed={!onlyNotes} onClick={() => setOnlyNotes(false)}>
            <History size={17} />
            История <span className="number">{data.visits.length}</span>
          </button>
          <button aria-pressed={onlyNotes} onClick={() => setOnlyNotes(true)}>
            <NotebookPen size={17} />
            Заметки <span className="number">{notes}</span>
          </button>
        </div>
        {!items.length ? (
          <div className="pad stack">
            <p>
              {onlyNotes
                ? 'Вы пока не добавляли заметки. У каждого листа есть своё поле для записи.'
                : 'Вы пока не открывали справочные листы или архивные планы.'}
            </p>
            <Link to="/archive" className="text-link" style={{ justifySelf: 'start' }}>
              Открыть архив
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <ol className={s.history}>
            {items.map((visit) => {
              const isSheet = sheets.some((sheet) => sheet.id === visit.lessonId)
              return (
                <li key={visit.lessonId}>
                  <Link to={documentPath(visit.lessonId)}>
                    <div className={s.entry}>
                      <div className="eyebrow">{isSheet ? 'Справочный лист' : 'Архив планов'}</div>
                      <strong>{documentTitle(visit.lessonId)}</strong>
                      {visit.note.trim() && <p className={s.note}>{visit.note}</p>}
                    </div>
                    <time dateTime={visit.openedAt}>
                      {new Date(visit.openedAt).toLocaleString('ru-RU', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </time>
                    <ChevronRight size={18} />
                  </Link>
                </li>
              )
            })}
          </ol>
        )}
      </div>
      {lastSheet && (
        <Link className={'text-link ' + s.continue} to={documentPath(lastSheet.id)}>
          Продолжить с листа «{lastSheet.title}»<ArrowRight size={16} />
        </Link>
      )}
    </div>
  )
}
