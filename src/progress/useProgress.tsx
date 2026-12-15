import { liveQuery } from 'dexie'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { repository } from './database/repository'
import type { Snapshot } from './database/repository'

const Context = createContext<Snapshot | null>(null)

export function useProgress() {
  const value = useContext(Context)
  if (!value) throw new Error('ProgressProvider отсутствует')
  return value
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const subscription = liveQuery(repository.read).subscribe({
      next: setSnapshot,
      error: () => setFailed(true),
    })
    return () => subscription.unsubscribe()
  }, [])
  useEffect(() => {
    document.documentElement.dataset.size = snapshot?.data.settings.textSize
  }, [snapshot?.data.settings.textSize])
  if (failed)
    return (
      <main className="fallback">
        <h1>Нет доступа к сохранённым данным</h1>
        <p>
          Разрешите хранение данных для этого сайта и перезагрузите страницу. Не очищайте хранилище,
          чтобы не потерять свои записи.
        </p>
        <button className="primary" onClick={() => location.reload()}>
          Повторить
        </button>
      </main>
    )
  if (!snapshot)
    return (
      <p role="status" className="fallback">
        Открываем Math Lab…
      </p>
    )
  return <Context.Provider value={snapshot}>{children}</Context.Provider>
}
