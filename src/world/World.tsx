import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  List,
  LocateFixed,
  Mouse,
  RotateCcw,
  X,
} from 'lucide-react'
import { lessons, skillPath } from '../course/bank'
import { Constructor, constructorTitle } from '../laboratory/experiments/cuboid/Constructor'
import { Laboratory } from '../laboratory/Laboratory'
import { StationContext, type CameraSnapshot } from '../laboratory/StationContext'
import { experimentFor } from '../laboratory/registry'
import { entrance, number, stations, type Pose, type Station } from './navigation'
import type { Controls } from './room'
import s from './world.module.css'

function stationPath(station: Station) {
  return '/world/' + (station.id === 'diagonal' ? 'constructor' : station.id)
}
const labs = stations.map((station, index) => {
  const unit = lessons.find(({ skills }) => skills.some((skill) => skill.id === station.id))!
  const skill = unit.skills.find((skill) => skill.id === station.id)!
  const experiment = experimentFor(skill.id)!
  return {
    station,
    index,
    skill,
    title: station.id === 'diagonal' ? constructorTitle : experiment.title,
    experiment,
    lesson: skillPath(unit.topic.id, skill),
  }
})

function Directory({ approach }: { approach?: (station: Station) => void }) {
  return (
    <ul className={s.list}>
      {labs.map(({ station, title, experiment, lesson, index }) => (
        <li key={station.id}>
          <div>
            <Link to={stationPath(station)}>
              <b style={{ background: station.color }}>{number(index)}</b>
              {title}
              <ChevronRight size={17} />
            </Link>
            {station.id === 'diagonal' && (
              <Link className="text-link" to="/world/diagonal">
                {experiment.title}
              </Link>
            )}
            <Link className="text-link" to={lesson}>
              <BookOpen size={15} />К занятию
            </Link>
          </div>
          {approach && (
            <button
              onClick={() => approach(station)}
              aria-label={'Подойти к станции «' + station.name + '»'}
            >
              <LocateFixed size={19} />
              Подойти
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}

const pad = [
  ['KeyW', 'Вперёд', ArrowUp],
  ['KeyA', 'Влево', ArrowLeft],
  ['KeyS', 'Назад', ArrowDown],
  ['KeyD', 'Вправо', ArrowRight],
] as const

function Room({ pose, fail }: { pose: Pose; fail: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const controls = useRef<Controls | null>(null)
  const [ready, setReady] = useState(false)
  const [near, setNear] = useState<Station | null>(null)
  const navigate = useNavigate()
  useEffect(() => {
    let cancelled = false
    import('./room')
      .then(({ enter }) => {
        if (cancelled) return
        controls.current = enter(
          canvas.current!,
          labels.current!,
          pose,
          setNear,
          (station) => navigate(stationPath(station)),
          fail,
        )
        setReady(true)
      })
      .catch(() => {
        if (!cancelled) fail()
      })
    return () => {
      cancelled = true
      controls.current?.dispose()
      controls.current = null
    }
  }, [pose, navigate, fail])
  return (
    <section className={s.room} aria-label="3D-комната">
      <canvas ref={canvas} aria-label="Панорама лаборатории" aria-describedby="room-help" />
      <div className={s.markers} ref={labels}>
        {labs.map(({ station, index, title }) => (
          <Link
            hidden
            key={station.id}
            to={stationPath(station)}
            aria-label={'Открыть «' + title + '»'}
          >
            <b style={{ background: station.color }}>{number(index)}</b>
            <span>{station.name}</span>
            <ChevronRight size={15} />
          </Link>
        ))}
      </div>
      <div className={s.bar}>
        <h1>3D-комната</h1>
        <button
          className={s.reset}
          title="Ко входу"
          aria-label="Ко входу"
          onClick={() => controls.current?.go()}
        >
          <RotateCcw size={18} />
          <span>Ко входу</span>
        </button>
        <button
          className="primary"
          onClick={() => {
            controls.current?.stop()
            dialog.current?.showModal()
          }}
        >
          <List size={18} />
          Все станции
        </button>
      </div>
      {!ready && (
        <p role="status" className={s.loading}>
          Открываем комнату…
        </p>
      )}
      <div className={s.pad} role="group" aria-label="Перемещение">
        {pad.map(([key, name, Icon]) => (
          <button
            key={key}
            aria-label={name}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              controls.current?.press(key)
            }}
            onLostPointerCapture={() => controls.current?.release(key)}
            onClick={(e) => {
              if (e.detail === 0) controls.current?.step(key)
            }}
          >
            <Icon size={22} />
          </button>
        ))}
      </div>
      <div className={s.hud}>
        {near && (
          <Link className="primary" to={stationPath(near)}>
            <kbd>E</kbd>Открыть · {near.name}
            <ChevronRight size={18} />
          </Link>
        )}
        <div id="room-help" className={s.help}>
          <span>
            <kbd>W A S D</kbd> Ходьба
          </span>
          <span>
            <Mouse size={17} />
            Тяните мышью для осмотра
          </span>
          <span>
            <kbd>E</kbd> Открыть станцию рядом
          </span>
          <span>Ведите пальцем для осмотра</span>
        </div>
      </div>
      <dialog ref={dialog} className={s.dialog} aria-labelledby="directory">
        <div className="spread">
          <h2 id="directory">Все станции</h2>
          <button aria-label="Закрыть" onClick={() => dialog.current?.close()}>
            <X size={20} />
          </button>
        </div>
        <p>Выберите название, чтобы открыть эксперимент.</p>
        <Directory
          approach={(station) => {
            dialog.current?.close()
            controls.current?.go(station)
          }}
        />
      </dialog>
    </section>
  )
}

// Два режима одной станции. Старый адрес опыта с диагональю остаётся доступным.
const visits = [
  ...labs.map((lab) => ({ ...lab, path: lab.station.id })),
  { ...labs.find((lab) => lab.station.id === 'diagonal')!, path: 'constructor' },
]
function StationVisit({
  lab,
  active,
  flat,
}: {
  lab: (typeof visits)[number]
  active: boolean
  flat: boolean
}) {
  const camera = useRef<CameraSnapshot | null>(null)
  return (
    <div hidden={!active}>
      <StationContext.Provider value={{ active, flat, camera }}>
        {lab.path === 'constructor' ? (
          <Constructor />
        ) : (
          <Laboratory inRoom skill={lab.skill} experiment={lab.experiment} />
        )}
      </StationContext.Provider>
    </div>
  )
}

export function World() {
  const { station } = useParams()
  const pose = useRef({ ...entrance })
  const [flat, setFlat] = useState(false)
  const onFailure = useCallback(() => setFlat(true), [])
  const [visited, setVisited] = useState<string[]>([])
  const active = visits.find((lab) => lab.path === station)
  useEffect(() => {
    if (active) setVisited((prev) => (prev.includes(active.path) ? prev : [...prev, active.path]))
  }, [active])
  if (station && !active) return <Navigate replace to="/world" />
  // Один и тот же экземпляр эксперимента при каждом возвращении в течение визита.
  const opened = visits.filter((lab) => lab === active || visited.includes(lab.path))
  return (
    <>
      {!active &&
        (flat ? (
          <div className={s.fallback}>
            <h1>3D-комната</h1>
            <p role="status">
              3D недоступно. Откройте эксперимент в режиме схемы или перейдите к занятию.
            </p>
            <Directory />
            <button className="text-link" onClick={() => setFlat(false)}>
              <RotateCcw size={16} />
              Повторить запуск 3D
            </button>
          </div>
        ) : (
          <Room pose={pose.current} fail={onFailure} />
        ))}
      {opened
        .sort((a, b) => Number(b === active) - Number(a === active))
        .map((lab) => (
          <StationVisit key={lab.path} lab={lab} active={lab === active} flat={flat} />
        ))}
    </>
  )
}
