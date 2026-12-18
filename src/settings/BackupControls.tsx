import { clearLessonPosition } from '../roots/resume'
import { mergeArchive } from '../progress/backup/merge'
import { documentTitle } from '../curriculum/registry'
import type { Progress } from '../progress/types'
import { useEffect, useRef, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { downloadBackup, readBackup, type Backup } from '../progress/backup/backup'
import { repository, RevisionConflict } from '../progress/database/repository'
import { summarize } from '../progress/statistics'
import { sizes } from '../progress/types'
import { useProgress } from '../progress/useProgress'
import s from './settings.module.css'

export function BackupControls() {
  const { data, ent, revision } = useProgress()
  const [previous, setPrevious] = useState(false)
  const [original, setOriginal] = useState<Progress>()
  const [replace, setReplace] = useState<string[]>([])
  useEffect(() => {
    void repository
      .previous()
      .then((p) => setPrevious(!!p))
      .catch(() => setPrevious(false))
    void repository
      .original()
      .then(setOriginal)
      .catch(() => setOriginal(undefined))
  }, [revision])
  const input = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string }>()
  const [candidate, setCandidate] = useState<{ backup: Backup; revision: number }>()
  useEffect(() => {
    if (candidate) dialog.current?.showModal()
  }, [candidate])

  async function exportFile(kind: 'full' | 'archive' | 'previous' = 'full') {
    try {
      if (kind === 'previous') {
        const saved = await repository.previous()
        if (!saved?.ent) throw new Error()
        downloadBackup(saved.data, saved.ent)
      } else downloadBackup(data, kind === 'full' ? ent : undefined)
      setFeedback({ ok: true, text: 'Копия подготовлена. Проверьте загрузки в браузере.' })
    } catch {
      setFeedback({ ok: false, text: 'Не удалось создать файл. Попробуйте ещё раз.' })
    }
  }
  async function inspect(file: File) {
    setBusy(true)
    setFeedback(undefined)
    try {
      setReplace([])
      setCandidate({ backup: await readBackup(file), revision })
    } catch (err) {
      setFeedback({
        ok: false,
        text: (err instanceof Error ? err.message : 'Ошибка чтения.') + ' Данные не изменены.',
      })
    } finally {
      setBusy(false)
    }
  }
  async function restore() {
    if (!candidate) return
    setBusy(true)
    try {
      const file = candidate.backup
      if (file.version === 3) {
        await repository.restore(file.progress, candidate.revision, file.ent)
        clearLessonPosition()
      } else
        await repository.restore(
          mergeArchive(data, file.progress, replace).data,
          candidate.revision,
        )
      setFeedback({ ok: true, text: 'Данные восстановлены из копии.' })
    } catch (err) {
      setFeedback({
        ok: false,
        text:
          err instanceof RevisionConflict
            ? 'Данные изменились в другой вкладке. Заново выберите файл для проверки.'
            : 'Не удалось восстановить копию. Данные не изменены.',
      })
    } finally {
      dialog.current?.close()
      setBusy(false)
    }
  }
  const backup = candidate?.backup
  const preview = backup && mergeArchive(data, backup.progress, replace)
  const differences = original && mergeArchive(data, original)
  const hasOriginal = differences && (differences.added > 0 || differences.conflicts.length > 0)
  return (
    <section className={s.group}>
      <h2>Резервная копия</h2>
      <div className="stack">
        <div>
          <p>
            Полная копия v3 включает настройки, архив, заметки, черновики, попытки и пробные тесты.
            Открывайте копии с тестами в ENT-07, ENT-08 или ENT-09. Храните файл JSON отдельно от
            приложения.
          </p>
        </div>
        <div className="row">
          <button className="primary" onClick={() => void exportFile()} disabled={busy}>
            <Download size={18} />
            Скачать копию
          </button>
          <button className="secondary" onClick={() => input.current?.click()} disabled={busy}>
            <Upload size={18} />
            Загрузить копию
          </button>
          <input
            type="file"
            accept=".json,application/json"
            hidden
            ref={input}
            aria-label="Файл резервной копии"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) void inspect(file)
            }}
          />
        </div>
        <p>Для прежней Precision Laboratory можно сохранить архив и настройки без данных ЕНТ.</p>
        <div className="row">
          <button className="text-link" onClick={() => void exportFile('archive')}>
            Скачать архив v2
          </button>
          {previous && (
            <button className="text-link" onClick={() => void exportFile('previous')}>
              Скачать состояние до последнего восстановления
            </button>
          )}
        </div>
        {!!hasOriginal && original && (
          <div>
            <p>В профиле первой версии есть другие записи. Можно сравнить их с текущими.</p>
            <button
              className="text-link"
              onClick={() => {
                setReplace([])
                setCandidate({
                  backup: {
                    version: 1,
                    app: 'math-lab',
                    progress: original,
                    exportedAt: new Date().toISOString(),
                  },
                  revision,
                })
              }}
            >
              Сравнить с первой версией
            </button>
          </div>
        )}
        {feedback && <p role={feedback.ok ? 'status' : 'alert'}>{feedback.text}</p>}
        <dialog
          ref={dialog}
          className={s.dialog}
          aria-labelledby="restore-title"
          aria-describedby="warning"
          onCancel={(e) => {
            if (busy) e.preventDefault()
          }}
          onClose={() => setCandidate(undefined)}
        >
          {backup && (
            <div className="stack">
              <h2 id="restore-title">
                {backup.version === 3 ? 'Восстановить полную копию?' : 'Объединить архивы?'}
              </h2>
              <p id="warning">
                {backup.version === 3
                  ? 'Все текущие данные будут заменены содержимым файла, включая попытки и заметки.'
                  : 'Архив пополнится записями из копии. Размер текста будет взят из копии. Попытки, черновики и заметки ЕНТ сохранятся.'}{' '}
                Перед изменением приложение сохранит предыдущие данные. Их можно скачать в
                настройках до следующего восстановления.
              </p>
              <div>
                <h3>
                  {backup.progress === original
                    ? 'Профиль первой версии'
                    : 'Копия v' +
                      backup.version +
                      ' от ' +
                      new Date(backup.exportedAt).toLocaleString('ru-RU')}
                </h3>
                <p>Записей в истории — {backup.progress.visits.length}</p>
                <p>Заметок — {summarize(backup.progress).notes}</p>
                <p>Размер текста — {sizes[backup.progress.settings.textSize].toLowerCase()}</p>
              </div>
              {backup.version === 3 ? (
                <div>
                  <h3>Данные ЕНТ</h3>
                  <p>
                    Попытки — {backup.ent.attempts.length} (сейчас {ent.attempts.length})
                  </p>
                  <p>
                    Заметки по темам — {backup.ent.notes.length} (сейчас {ent.notes.length})
                  </p>
                  <p>
                    Пробные тесты — {backup.ent.exams?.length ?? 0} (сейчас {ent.exams?.length ?? 0}
                    )
                  </p>
                  <p>
                    Черновики — {backup.ent.drafts.length} (сейчас {ent.drafts.length})
                  </p>
                </div>
              ) : (
                preview && (
                  <div className="stack">
                    {backup.version === 1 && (
                      <p className={s.warn}>Это копия первой версии. Она содержит только планы.</p>
                    )}
                    <p>
                      Новых записей или заметок — {preview.added}. Совпадений — {preview.same}.
                      Различий в текстах — {preview.conflicts.length}.
                    </p>
                    {preview.conflicts.map((c) => (
                      <div key={c.id} className={s.compare}>
                        <h3>{documentTitle(c.id)}</h3>
                        <p>Сейчас — {c.current}</p>
                        <p>В копии — {c.incoming}</p>
                        <label>
                          <input
                            type="checkbox"
                            checked={replace.includes(c.id)}
                            onChange={(e) =>
                              setReplace(
                                e.target.checked
                                  ? [...replace, c.id]
                                  : replace.filter((id) => id !== c.id),
                              )
                            }
                          />{' '}
                          Использовать текст из копии
                        </label>
                      </div>
                    ))}
                  </div>
                )
              )}
              <div className="row">
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() => dialog.current?.close()}
                >
                  Отмена
                </button>
                <button className="primary" disabled={busy} onClick={() => void restore()}>
                  {backup.version === 3 ? 'Заменить данные' : 'Объединить записи'}
                </button>
              </div>
            </div>
          )}
        </dialog>
      </div>
    </section>
  )
}
