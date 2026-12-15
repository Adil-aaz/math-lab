import { useState } from 'react'
import { repository } from '../progress/database/repository'
import { sizes, type TextSize } from '../progress/types'
import { useProgress } from '../progress/useProgress'
import { BackupControls } from './BackupControls'
import s from './settings.module.css'

export function SettingsPage() {
  const { data } = useProgress()
  const [error, setError] = useState(false)
  async function resize(textSize: TextSize) {
    try {
      await repository.setSize(textSize)
      setError(false)
    } catch {
      setError(true)
    }
  }
  return (
    <div className="page">
      <header className="page-header">
        <h1>Настройки</h1>
      </header>
      <div className="panel">
        <section className={s.group}>
          <h2 id="size">Размер текста</h2>
          <div className="stack">
            <div className={s.options} role="group" aria-labelledby="size">
              {(Object.keys(sizes) as TextSize[]).map((key) => (
                <button
                  key={key}
                  aria-pressed={data.settings.textSize === key}
                  onClick={() => void resize(key)}
                >
                  {sizes[key]}
                </button>
              ))}
            </div>
            <p>Размер текста меняется сразу на всех страницах.</p>
            {error && (
              <p role="alert">Не удалось сохранить размер текста. Проверьте свободное место.</p>
            )}
          </div>
        </section>
        <BackupControls />
      </div>
    </div>
  )
}
