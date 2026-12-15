import { useState, useRef, useEffect } from 'react'
import { NotebookPen } from 'lucide-react'
import { repository } from '../progress/database/repository'
import { noteLimit } from '../progress/types'
import { useProgress } from '../progress/useProgress'
import s from './notes.module.css'

export function DocumentNotes({ id }: { id: string }) {
  const [error, setError] = useState(false)
  const { data } = useProgress()
  const entry = data.visits.find((v) => v.lessonId === id)
  useEffect(() => {
    repository.openPlan(id).catch(() => setError(true))
  }, [id])
  if (error)
    return (
      <p role="alert">
        Не удалось сохранить место. Проверьте свободное место в браузере и обновите страницу.
      </p>
    )
  return entry ? (
    <Notes lessonId={id} initial={entry.note} />
  ) : (
    <p role="status">Открываем заметку…</p>
  )
}
export function TopicNotes({ topic }: { topic: string }) {
  const { ent } = useProgress()
  return (
    <Notes
      key={topic}
      lessonId={topic}
      initial={ent.notes.find((n) => n.topic === topic)?.note ?? ''}
      isTopic
    />
  )
}
function Notes({
  lessonId,
  initial,
  isTopic = false,
}: {
  lessonId: string
  initial: string
  isTopic?: boolean
}) {
  const [note, setNote] = useState(initial)
  const [status, setStatus] = useState<'ready' | 'saving' | 'saved' | 'error'>('ready')
  const latest = useRef(0)
  async function save(value: string) {
    const seq = ++latest.current
    setNote(value)
    setStatus('saving')
    try {
      await (isTopic ? repository.saveTopic : repository.saveNote)(lessonId, value)
      if (seq === latest.current) setStatus('saved')
    } catch {
      if (seq === latest.current) setStatus('error')
    }
  }

  return (
    <section className={s.notes}>
      <label className="row" htmlFor="note">
        <NotebookPen size={18} />
        Моя заметка
      </label>
      <textarea
        id="note"
        rows={5}
        maxLength={noteLimit}
        placeholder="Добавить заметку…"
        value={note}
        onChange={(e) => void save(e.target.value)}
      />
      <div className="spread muted">
        {status === 'error' ? (
          <span role="alert">
            Не сохранено.{' '}
            <button className="text-link" onClick={() => void save(note)}>
              Повторить
            </button>
          </span>
        ) : (
          <span aria-live="polite">
            {status === 'saved'
              ? 'Сохранено в браузере'
              : status === 'saving'
                ? 'Сохранение…'
                : 'Автосохранение'}
          </span>
        )}
        <span>
          {note.length} / {noteLimit}
        </span>
      </div>
    </section>
  )
}
