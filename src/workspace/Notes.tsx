import { useState, useRef, useEffect } from 'react'
import { NotebookPen } from 'lucide-react'
import { repository, RevisionConflict } from '../progress/database/repository'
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
  const { revision } = useProgress()
  const storageKey = 'math-lab:unsaved:' + (isTopic ? 'topic:' : 'archive:') + lessonId
  const [draft, setDraft] = useState<string | null>(() => {
    try {
      const value = sessionStorage.getItem(storageKey)
      return value === initial ? null : value
    } catch {
      return null
    }
  })
  const [status, setStatus] = useState<'ready' | 'saving' | 'saved' | 'error' | 'conflict'>(
    draft === null ? 'ready' : 'conflict',
  )
  const [savedAt, setSavedAt] = useState<number>()
  const writing = useRef(false)
  const latest = useRef('')
  // После подтверждения записи читаем живой снимок, включая правки из других вкладок.
  const synced = status === 'saved' && savedAt !== undefined && revision >= savedAt
  const note = synced ? initial : (draft ?? initial)

  function remember(value: string | null) {
    try {
      if (value === null) sessionStorage.removeItem(storageKey)
      else sessionStorage.setItem(storageKey, value)
    } catch {
      // В браузерах без sessionStorage черновик остаётся в поле ввода.
    }
  }

  async function save(value: string, expected: string) {
    latest.current = value
    setDraft(value)
    if (writing.current) return
    writing.current = true
    setStatus('saving')
    try {
      const write = isTopic ? repository.saveTopic : repository.saveNote
      // Быстрый ввод во время транзакции объединяем в следующую запись.
      let saved: number
      do {
        value = latest.current
        saved = await write(lessonId, value, expected)
        expected = value
      } while (latest.current !== value)
      remember(null)
      setSavedAt(saved)
      setStatus('saved')
    } catch (error) {
      remember(latest.current)
      setStatus(error instanceof RevisionConflict ? 'conflict' : 'error')
    } finally {
      writing.current = false
    }
  }

  function edit(value: string) {
    if (status === 'conflict' || status === 'error') {
      remember(value)
      setDraft(value)
    } else void save(value, note)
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
        onChange={(e) => edit(e.target.value)}
      />
      <div className="spread muted">
        <span aria-live="polite">
          {status === 'saved' && synced && draft !== initial
            ? 'Заметка обновлена в другой вкладке'
            : status === 'saved'
              ? 'Сохранено в браузере'
              : status === 'saving'
                ? 'Сохранение…'
                : status === 'ready'
                  ? 'Автосохранение'
                  : 'Черновик'}
        </span>
        <span>
          {note.length} / {noteLimit}
        </span>
      </div>
      {(status === 'conflict' || status === 'error') && (
        <section className={s.conflict} role="alert">
          <strong>
            {status === 'conflict' ? 'Есть две версии заметки' : 'Не удалось сохранить заметку'}
          </strong>
          <p>В поле выше ваш черновик. В профиле сохранено</p>
          <blockquote>{initial || 'Пустая заметка'}</blockquote>
          <p>При необходимости объедините тексты в поле выше.</p>
          <button className="secondary" onClick={() => void save(note, initial)}>
            Сохранить текст из поля
          </button>
          <button
            className="text-link"
            onClick={() => {
              remember(null)
              setDraft(null)
              setStatus('ready')
            }}
          >
            Оставить версию из профиля
          </button>
        </section>
      )}
    </section>
  )
}
