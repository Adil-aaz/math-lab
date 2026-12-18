import { Actions, Picker, Range } from '../../components/ExperimentTools'
import { Investigation } from '../../components/Investigation'
import { figure, figurePlan, actions, preset, planes, axes, type Motion } from './figure'
import { FigurePanel, position } from './FigurePanel'
import { format } from '../../length'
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
  const [object, choose] = useState<'point' | 'triangle'>('point')
  const [motion, adjust] = useState(preset)
  const shape = useMemo(() => (object === 'triangle' ? figure(motion) : null), [motion, object])
  const [settings, set] = useState(initial)
  const m = useMemo(() => transform(settings), [settings])
  const model = useMemo(() => geometry(m), [m])
  const control = useRef<CameraControl | null>(null)
  const station = useRef<HTMLDivElement>(null)
  function showFigure(next: Motion) {
    choose('triangle')
    adjust(next)
    control.current?.view('oblique')
  }
  function apply(next: Settings) {
    choose('point')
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
          <Actions
            label="Объект"
            options={{ point: 'Точка', triangle: 'Треугольник ABC' }}
            value={object}
            change={(v) => {
              choose(v)
              control.current?.view('oblique')
            }}
          />
          {shape ? (
            <Picker
              label="Действие над фигурой"
              options={actions}
              value={motion.action}
              change={(action) => adjust({ ...motion, action })}
            />
          ) : (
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
          )}
          <ScenePanel
            control={control}
            hints={
              shape
                ? { ...hints, oblique: 'Синий контур — ABC, зелёный — образ A′B′C′.' }
                : m.kind === 'chain'
                  ? { ...hints, oblique: 'A → B — отражение, B → A′ — перенос.' }
                  : hints
            }
            diagram={<TransformSvg model={shape?.model ?? model} />}
            scene={(props) => <Scene {...props} model={shape?.model ?? model} />}
          >
            {!shape && m.reflect && (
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
            {shape ? (
              <output className={s.reading} aria-label="Сравнение фигур">
                <span>
                  <small>Сторона до и после</small>
                  <b>
                    AB = {format(shape.before.ab)} · A′B′ = {format(shape.result.ab)}
                  </b>
                </span>
                <span>
                  <small>Площадь до и после</small>
                  <b>
                    {format(shape.before.area)} → {format(shape.result.area)}
                  </b>
                </span>
              </output>
            ) : (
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
            )}
          </ScenePanel>
        </div>
        <section className={'panel ' + s.controls} aria-label="Параметры преобразования">
          {shape ? (
            <>
              <div className="spread">
                <h2>{actions[motion.action]}</h2>
                <button className="text-link" onClick={() => showFigure(preset)}>
                  <RotateCcw size={14} />
                  Сбросить
                </button>
              </div>
              {motion.action === 'shift' ? (
                <Coordinates
                  name="v"
                  title="Вектор переноса"
                  point={motion.vector}
                  limits={limits}
                  onChange={(i, n) => {
                    const vector: Point = [...motion.vector]
                    vector[i] = n
                    adjust({ ...motion, vector })
                  }}
                />
              ) : motion.action === 'plane' ? (
                <Picker
                  label="Плоскость отражения"
                  options={planes}
                  value={motion.plane}
                  change={(plane) => adjust({ ...motion, plane })}
                />
              ) : (
                <>
                  <Picker
                    label="Ось"
                    options={axes}
                    value={motion.axis}
                    change={(axis) => adjust({ ...motion, axis })}
                  />
                  {motion.action === 'rotate' ? (
                    <Range
                      label="Угол поворота"
                      min={-180}
                      max={180}
                      step={15}
                      suffix="°"
                      value={motion.degrees}
                      change={(degrees) => adjust({ ...motion, degrees })}
                    />
                  ) : (
                    <p>Полуоборот на 180° вокруг {motion.axis}.</p>
                  )}
                </>
              )}
              <h2>Координаты вершин</h2>
              <div className={s.formula}>
                {shape.after.map((p, i) => (
                  <div key={i}>
                    {'ABC'[i]}′{position(p)}
                  </div>
                ))}
              </div>
              <p>Исходная фигура остаётся на месте. Каждое действие применяется к ней заново.</p>
              <p>
                ∠A = ∠A′ = {format(shape.result.angle)}°. Длины сторон, углы и площадь сохраняются.
              </p>
            </>
          ) : (
            <>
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
            </>
          )}
        </section>
        <Investigation
          plan={figurePlan(motion, !!shape, showFigure)}
          live={
            shape ? (
              <>
                <p>A(1; 1; 1) → A′{position(shape.after[0]!)}</p>
                <b>B(4; 1; 1) → B′{position(shape.after[1]!)}</b>
                <p>C(1; 4; 5) → C′{position(shape.after[2]!)}</p>
              </>
            ) : (
              <p>
                A{coordinates(m.a)} → A′{coordinates(m.end)}
              </p>
            )
          }
        >
          {shape ? <FigurePanel motion={motion} shape={shape} /> : <FormulaPanel m={m} />}
        </Investigation>
      </div>
      <SelfCheck questions={questions} apply={apply} practice={practice} />
    </>
  )
}
