import { lazy, useMemo, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { ScenePanel } from '../../components/ScenePanel'
import { Coordinates } from '../../components/Coordinates'
import { SelfCheck } from '../../components/SelfCheck'
import { coordinates } from '../../core/coordinates'
import type { Point, CameraControl } from '../../types'
import {
  initial,
  limits,
  modes,
  normals,
  transform,
  type Settings,
  type Plane,
} from './mathematics'
import { geometry } from './geometry'
import { TransformSvg } from './TransformSvg'
import { FormulaPanel } from './FormulaPanel'
import { questions } from './scenario'
import s from '../../laboratory.module.css'
import t from './transform.module.css'

const Scene = lazy(() => import('./TransformScene'))
const hints = {
  oblique: 'Вращайте модель, чтобы сравнить A и A′.',
  top: 'Сверху видны x и y. Точки с разными z могут совпасть.',
  front: 'Спереди видны x и z. Глубина y скрыта.',
  side: 'Справа видны y и z. Координата x скрыта.',
}
export function TransformLab({ practice }: { practice: string }) {
  const [settings, set] = useState(initial)
  const m = useMemo(() => transform(settings), [settings])
  const model = useMemo(() => geometry(m), [m])
  const control = useRef<CameraControl | null>(null)
  const station = useRef<HTMLDivElement>(null)
  function apply(next: Settings) {
    set(next)
    control.current?.view('oblique')
    station.current?.scrollIntoView({ block: 'nearest' })
  }
  function update(key: 'a' | 'center' | 'vector', index: number, n: number) {
    const point: Point = [...settings[key]]
    point[index] = n
    set({ ...settings, [key]: point })
  }
  return (
    <>
      <div className={s.grid}>
        <div ref={station} className={'panel ' + s.station + ' ' + t.station}>
          <div role="group" aria-label="Преобразование" className={s.modes + ' ' + t.kinds}>
            {(Object.keys(modes) as Settings['kind'][]).map((kind) => (
              <button
                key={kind}
                aria-pressed={settings.kind === kind}
                onClick={() => set({ ...settings, kind })}
              >
                {modes[kind]}
              </button>
            ))}
          </div>
          <ScenePanel
            control={control}
            hints={
              m.kind === 'chain'
                ? { ...hints, oblique: 'A → B — отражение, B → A′ — перенос.' }
                : hints
            }
            diagram={<TransformSvg model={model} />}
            scene={(props) => <Scene {...props} model={model} />}
          >
            {m.reflect && (
              <div className={t.planes} role="group" aria-label="Плоскость отражения">
                <span>Плоскость</span>
                <div className={s.views}>
                  {(Object.keys(normals) as Plane[]).map((plane) => (
                    <button
                      key={plane}
                      aria-pressed={settings.plane === plane}
                      onClick={() => set({ ...settings, plane })}
                    >
                      {plane}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <output className={s.reading} aria-label="Координаты до и после преобразования">
              <span>
                <small>Исходная точка</small>
                <b className={s.blue}>A{coordinates(m.a)}</b>
              </span>
              <span>
                <small>Образ точки</small>
                <b className={s.green}>A′{coordinates(m.end)}</b>
              </span>
            </output>
          </ScenePanel>
        </div>
        <section className={'panel ' + s.controls} aria-label="Параметры преобразования">
          <div className="spread">
            <h2>Координаты</h2>
            <button className="text-link" onClick={() => apply(initial)}>
              <RotateCcw size={14} />
              Сбросить
            </button>
          </div>
          <p>Целые числа от −9 до 9</p>
          <Coordinates
            name="A"
            title="Точка A"
            limits={limits}
            point={m.a}
            onChange={(i, n) => update('a', i, n)}
          />
          {m.kind === 'center' && (
            <Coordinates
              name="C"
              title="Центр C"
              limits={limits}
              point={m.center}
              secondary
              onChange={(i, n) => update('center', i, n)}
            />
          )}
          {m.translate && (
            <Coordinates
              name="v"
              title="Вектор v"
              limits={limits}
              point={m.vector}
              secondary
              onChange={(i, n) => update('vector', i, n)}
            />
          )}
          {m.kind === 'plane' && (
            <>
              <h2>Точка на плоскости</h2>
              <p>
                Обнулите координату {'xyz'[m.axis]}, чтобы совместить A с её отражением. Верните
                прежнее значение ползунком.
              </p>
              <button
                className="secondary"
                disabled={m.a[m.axis] === 0}
                onClick={() => update('a', m.axis, 0)}
              >
                Поместить A в {m.plane}
              </button>
            </>
          )}
          {m.kind === 'chain' && (
            <p className={t.intermediate}>
              После отражения <b>B{coordinates(m.image)}</b>
            </p>
          )}
        </section>
        <FormulaPanel m={m} />
      </div>
      <SelfCheck questions={questions} apply={apply} practice={practice} />
    </>
  )
}
