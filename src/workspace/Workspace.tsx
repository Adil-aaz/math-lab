import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, useParams } from 'react-router'
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  Grid2x2,
  Maximize,
  Minimize,
  PanelRightClose,
  PanelRightOpen,
  Printer,
} from 'lucide-react'
import { sheets } from '../curriculum/sheets'
import { sheetPath } from '../curriculum/registry'
import { dictionary } from '../curriculum/terminology/dictionary'
import { useProgress } from '../progress/useProgress'
import { summarize } from '../progress/statistics'
import { DocumentNotes } from './Notes'
import { PlacePlate, NotationPlate, RulesPlate } from './PlacePlate'
import s from './workspace.module.css'

const plates = { places: PlacePlate, factors: NotationPlate, rules: RulesPlate }
const number = (n: number) => String(n).padStart(2, '0')
export function Workspace() {
  const { sheetId } = useParams()
  const { data } = useProgress()
  const { lastSheet } = summarize(data)
  const [focused, setFocused] = useState(false)
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    function cancel(e: KeyboardEvent) {
      if (e.key === 'Escape') setFocused(false)
    }
    window.addEventListener('keydown', cancel)
    return () => window.removeEventListener('keydown', cancel)
  }, [])
  if (!sheetId) return <Navigate replace to={sheetPath((lastSheet ?? sheets[0]).id)} />
  const sheet = sheets.find((item) => item.id === sheetId)
  if (!sheet) return <Navigate to="/" replace />
  const index = sheets.indexOf(sheet)
  const previous = sheets[index - 1],
    next = sheets[index + 1]
  const Plate = plates[sheet.id]
  const fullLabel = focused ? 'Вернуть панели' : 'Развернуть лист'
  const sideLabel = hidden ? 'Показать пояснение и заметки' : 'Скрыть пояснение и заметки'
  return (
    <div className={s.shell} data-focus={focused} data-hidden={hidden}>
      <aside className={s.rail}>
        <div className={s.module}>
          <Link className="eyebrow" to="/archive">
            <ChevronLeft size={14} />К архиву
          </Link>
          <h2>Многозначное умножение</h2>
          <p lang="kk">Көптаңбалы сандарды көбейту</p>
        </div>
        <nav aria-label="Справочные листы" className={s.list}>
          <div className="eyebrow">Справочные листы</div>
          {sheets.map((item, i) => (
            <NavLink
              key={item.id}
              to={sheetPath(item.id)}
              className={item === sheet ? s.selected : ''}
            >
              <span className="number">{number(i + 1)}</span>
              {item.title}
            </NavLink>
          ))}
        </nav>
        <Link className={s.archive} to="/learn">
          <Archive size={17} />
          Архив планов
          <ChevronRight size={16} />
        </Link>
      </aside>
      <section className={s.center}>
        <div className={s.top}>
          <div>
            <h1>{sheet.title}</h1>
            <p lang="kk">{sheet.kk}</p>
          </div>
          <div className={s.tools}>
            <button
              className="tool"
              type="button"
              title="Печать листа"
              aria-label="Печать листа"
              onClick={() => window.print()}
            >
              <Printer size={17} />
            </button>
            <button
              className={'tool ' + s.sideButton}
              type="button"
              title={sideLabel}
              aria-label={sideLabel}
              onClick={() => setHidden(!hidden)}
            >
              {hidden ? <PanelRightOpen size={17} /> : <PanelRightClose size={17} />}
            </button>
            <button
              className={'tool ' + s.fullButton}
              type="button"
              title={fullLabel}
              aria-label={fullLabel}
              onClick={() => setFocused(!focused)}
            >
              {focused ? <Minimize size={17} /> : <Maximize size={17} />}
            </button>
          </div>
        </div>
        <article className={s.plate}>
          <header>
            <div>
              <Grid2x2 size={16} />
              {sheet.caption}
            </div>
            <span className="number">
              ЛИСТ {number(index + 1)} / {number(sheets.length)}
            </span>
          </header>
          <Plate />
        </article>
        <div className={s.bottom}>
          {previous ? (
            <Link to={sheetPath(previous.id)} className="secondary">
              <ArrowLeft size={16} />
              Назад
            </Link>
          ) : (
            <Link to="/archive" className="text-link">
              <ArrowLeft size={16} />К архиву
            </Link>
          )}
          {next ? (
            <Link to={sheetPath(next.id)} className="primary">
              Следующий лист
              <ArrowRight size={17} />
            </Link>
          ) : (
            <Link to="/reference" className="primary">
              Справочник
              <BookOpen size={17} />
            </Link>
          )}
        </div>
      </section>
      <aside className={s.details} aria-label="Пояснение и заметки">
        <section>
          <h2>
            <FileText size={18} />
            Пояснение
          </h2>
          <p>{sheet.explanation}</p>
          <p>{sheet.detail}</p>
        </section>
        <section>
          <h2>
            <BookOpen size={18} />
            Термины
          </h2>
          <dl>
            {sheet.terms.map((term) => (
              <div key={term}>
                <dt>{dictionary[term].ru}</dt>
                <dd lang="kk">{dictionary[term].kk}</dd>
              </div>
            ))}
          </dl>
        </section>
        <DocumentNotes key={sheet.id} id={sheet.id} />
      </aside>
    </div>
  )
}
