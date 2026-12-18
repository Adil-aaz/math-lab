import { remember } from '../roots/resume'
import { BackgroundDeadline } from '../exam/Exam'
import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import {
  Menu,
  Box,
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

const primary = [
  { to: '/', label: 'Подготовка к ЕНТ', short: 'Главная', icon: FlaskConical },
  { to: '/program', label: 'Программа и темы', short: 'Темы', icon: Layers3 },
  { to: '/practice', label: 'Практика', icon: PenLine },
  { to: '/world', label: '3D-комната', short: '3D', icon: Box },
  { to: '/tools', label: 'Ещё', icon: Menu },
]
const secondary = [
  { to: '/diagnostics', label: 'Диагностика', icon: ClipboardList },
  { to: '/exam', label: 'Пробный тест', icon: Timer },
  { to: '/archive', label: 'Архив', icon: Archive },
  { to: '/reference', label: 'Справочник', icon: BookOpen },
  { to: '/settings', label: 'Настройки', icon: Settings },
]
export function ToolsPage() {
  return (
    <section className={styles.tools}>
      <h1>Другие разделы</h1>
      <nav className="panel">
        {secondary.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to}>
            <Icon size={19} />
            {label}
          </Link>
        ))}
      </nav>
    </section>
  )
}
export function AppLayout() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    remember(pathname)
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
          {primary.map(({ to, label, short, icon: Icon }) => {
            const selected =
              pathname === to ||
              (to === '/world' && pathname.startsWith('/world/')) ||
              (to === '/practice' && pathname.startsWith('/practice/')) ||
              (to === '/program' &&
                (pathname.startsWith('/program/') || pathname.startsWith('/lesson/'))) ||
              (to === '/tools' &&
                (archive ||
                  secondary.some(
                    (item) => pathname === item.to || pathname.startsWith(item.to + '/'),
                  )))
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
