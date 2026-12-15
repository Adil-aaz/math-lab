import { BackgroundDeadline } from '../exam/Exam'
import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import {
  Timer,
  BookOpen,
  ClipboardList,
  Archive,
  PenLine,
  Database,
  FlaskConical,
  Layers3,
  Settings,
} from 'lucide-react'
import styles from './layout.module.css'

const items = [
  { to: '/', label: 'Подготовка к ЕНТ', short: 'Главная', icon: FlaskConical },
  { to: '/program', label: 'Программа и темы', short: 'Темы', icon: Layers3 },
  { to: '/diagnostics', label: 'Диагностика', icon: ClipboardList },
  { to: '/practice', label: 'Практика', icon: PenLine },
  { to: '/exam', label: 'Пробный тест', short: 'Тест', icon: Timer },
  { to: '/archive', label: 'Архив', icon: Archive },
  { to: '/reference', label: 'Справочник', icon: BookOpen },
  { to: '/settings', label: 'Настройки', icon: Settings },
]
export function AppLayout() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    document.title =
      (main.current?.querySelector('h1')?.textContent ?? 'Подготовка к ЕНТ') + ' — Math Lab'
    main.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [pathname])
  const archive =
    pathname.startsWith('/lab/') ||
    pathname.startsWith('/learn') ||
    ['/modules', '/progress'].includes(pathname)
  return (
    <>
      {!pathname.startsWith('/exam') && <BackgroundDeadline />}
      <button className={styles.skip} onClick={() => main.current?.focus()}>
        К содержанию
      </button>
      <header className={styles.header}>
        <Link to="/" className={styles.brand} aria-label="Math Lab — рабочее пространство">
          <img
            src={document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.href}
            width="30"
            height="34"
            alt=""
          />
          <span>
            MATH <b>LAB</b>
          </span>
        </Link>
        <nav className={styles.nav} aria-label="Разделы">
          {items.map(({ to, label, short, icon: Icon }) => {
            const selected =
              pathname === to ||
              (to === '/diagnostics' && pathname.startsWith('/diagnostics/')) ||
              (to === '/exam' && pathname.startsWith('/exam/')) ||
              (to === '/practice' && pathname.startsWith('/practice/')) ||
              (to === '/program' &&
                (pathname.startsWith('/program/') || pathname.startsWith('/lesson/'))) ||
              (to === '/archive' && archive)
            return (
              <Link
                key={to}
                to={to}
                className={selected ? styles.active : ''}
                aria-current={selected ? 'page' : undefined}
              >
                <Icon size={18} />
                {short ? (
                  <>
                    <span className={styles.long}>{label}</span>
                    <span className={styles.short}>{short}</span>
                  </>
                ) : (
                  label
                )}
              </Link>
            )
          })}
        </nav>
        <Link className={styles.diagnostic} to="/diagnostics">
          <ClipboardList size={16} />
          Диагностика
        </Link>
        <span className={styles.location} title="Записи хранятся только в этом браузере">
          <Database size={15} />
          Локально
        </span>
      </header>
      <main ref={main} tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
    </>
  )
}
