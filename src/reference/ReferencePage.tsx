import { Link, useSearchParams } from 'react-router'
import { ArrowUpRight, Search } from 'lucide-react'
import { dictionary } from '../curriculum/terminology/dictionary'
import { currentEdition, mapPath } from '../curriculum/ent'
import s from './reference.module.css'

const terms = Object.values(dictionary).sort((a, b) => a.ru.localeCompare(b.ru, 'ru'))
export function ReferencePage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const matches = terms.filter((term) =>
    [term.ru, term.kk].some((word) => word.toLowerCase().includes(query.trim().toLowerCase())),
  )
  return (
    <div className="page">
      <header className="page-header">
        <h1>Справочник</h1>
        <p className="subtitle">Математические термины на русском и казахском языках</p>
      </header>
      <div className={s.layout}>
        <section className={'panel ' + s.content}>
          <label className={s.search}>
            <Search size={18} />
            <input
              type="search"
              aria-label="Поиск термина"
              placeholder="Поиск на двух языках"
              value={query}
              onChange={(e) =>
                setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })
              }
            />
          </label>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Русский</th>
                <th scope="col" lang="kk">
                  Қазақша
                </th>
              </tr>
            </thead>
            <tbody>
              {matches.map((t) => (
                <tr key={t.ru}>
                  <td>{t.ru}</td>
                  <td lang="kk">{t.kk}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!matches.length && (
            <p role="status" className="pad">
              Ничего не найдено. Попробуйте другое слово.
            </p>
          )}
        </section>
        <aside>
          <h2 className="eyebrow">Материалы</h2>
          <Link
            to={
              mapPath(currentEdition) +
              (query.trim() ? '?' + new URLSearchParams({ q: query.trim() }) : '')
            }
          >
            {query.trim() ? 'Искать в программе' : 'Карта программы'}
            <ArrowUpRight size={16} />
          </Link>
          <Link to="/archive">
            Архив умножения
            <ArrowUpRight size={16} />
          </Link>
          <p className="muted">
            Рабочий словарь MATH LAB. Переводы пока не прошли независимую проверку.
          </p>
        </aside>
      </div>
    </div>
  )
}
