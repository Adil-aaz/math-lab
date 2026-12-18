import { combine, operations, vectorPlan, type Mode } from './operations'
import { OperationPanel } from './OperationPanel'
import { TransformSvg } from '../transform/TransformSvg'
import { Investigation } from '../../components/Investigation'
import { Actions } from '../../components/ExperimentTools'
import { lazy, useMemo, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { ScenePanel } from '../../components/ScenePanel'
import { SelfCheck } from '../../components/SelfCheck'
import { Coordinates } from '../../components/Coordinates'
import type { CameraControl, Point } from '../../types'
import { origin, coordinates } from '../../core/coordinates'
import { initial, measure, angleText, relation, result, limits, type Pair } from './mathematics'
import { questions } from './scenario'
import { VectorSvg } from './VectorSvg'
import { FormulaPanel } from './FormulaPanel'
import s from '../../laboratory.module.css'
import styles from './vectors.module.css'

const OperationScene = lazy(() => import('../transform/TransformScene'))
const Scene = lazy(() => import('./VectorScene'))
const hints = {
  oblique: '«Схема» показывает истинный угол.',
  top: 'Вид сверху показывает проекции на плоскость Oxy.',
  front: 'Спереди видны координаты x и z.',
  side: 'Справа видны координаты y и z.',
}

export function VectorLab({ practice }: { practice: string }) {
  const [pair, setPair] = useState(initial)
  const [mode, select] = useState<Mode>('angle')
  const [start, move] = useState<Point>(origin)
  const op = useMemo(
    () => (mode === 'angle' ? null : combine(pair, mode, start)),
    [pair, mode, start],
  )
  const m = useMemo(() => measure(pair), [pair])
  const control = useRef<CameraControl | null>(null)
  const station = useRef<HTMLDivElement>(null)
  function apply(next: Pair, action: Mode = 'angle') {
    select(action)
    move(origin)
    setPair(next)
    control.current?.view('oblique')
    station.current?.scrollIntoView({ block: 'nearest' })
  }
  function update(name: keyof Pair, index: number, n: number) {
    const point: Point = [...pair[name]]
    point[index] = n
    setPair({ ...pair, [name]: point })
  }
  return (
    <>
      <div className={s.grid}>
        <div className={'panel ' + s.station + ' ' + styles.station} ref={station}>
          <Actions label="Операция с векторами" options={operations} value={mode} change={select} />
          <ScenePanel
            control={control}
            hints={
              op
                ? {
                    top: 'Тяните концы u и v по x и y или используйте стрелки клавиатуры.',
                    front: 'Тяните концы u и v по x и z или используйте стрелки клавиатуры.',
                    side: 'Тяните концы u и v по y и z или используйте стрелки клавиатуры.',
                    oblique:
                      'w — итоговый сдвиг. Для перемещения концов выберите вид сверху, спереди или справа.',
                  }
                : hints
            }
            diagram={op ? <TransformSvg model={op.model} /> : <VectorSvg m={m} />}
            scene={(props) =>
              op ? (
                <OperationScene
                  {...props}
                  model={op.model}
                  handles={{ pair, start, change: setPair }}
                />
              ) : (
                <Scene {...props} m={m} />
              )
            }
          >
            <div className={styles.legend}>
              <span className={s.blue}>u = {coordinates(m.u)}</span>
              <span className={s.green}>v = {coordinates(m.v)}</span>
            </div>
            {op ? (
              <output className={s.reading} aria-label="Результат операции">
                <span>
                  <small>u {op.sign} v</small>
                  <b>w = {coordinates(op.w)}</b>
                </span>
                <span>
                  <small>{op.unit ? 'Длина результата' : 'Нет направления'}</small>
                  <b>|w| {result(op.length)}</b>
                </span>
              </output>
            ) : (
              <output className={s.reading} aria-label="Результаты для векторов">
                <span>
                  <small>Скалярное произведение</small>
                  <b>u · v = {m.dot}</b>
                </span>
                <span>
                  <small>{relation(m)}</small>
                  <b className={s.blue}>{angleText(m)}</b>
                </span>
              </output>
            )}
          </ScenePanel>
        </div>
        <section className={'panel ' + s.controls} aria-label="Координаты векторов">
          <div className="spread">
            <h2>Координаты</h2>
            <button className="text-link" onClick={() => apply(initial)}>
              <RotateCcw size={14} />
              Сбросить
            </button>
          </div>
          <p>Целые числа от −5 до 5</p>
          {(['u', 'v'] as const).map((name) => (
            <Coordinates
              key={name}
              name={name}
              title={'Вектор ' + name}
              point={pair[name]}
              secondary={name === 'v'}
              limits={limits}
              onChange={(i, n) => update(name, i, n)}
            />
          ))}
          {op ? (
            <>
              <details className={styles.origin}>
                <summary>Переместить начало P</summary>
                <Coordinates
                  name="P"
                  title="Начало векторов"
                  point={start}
                  limits={limits}
                  onChange={(i, n) => {
                    const p: Point = [...start]
                    p[i] = n
                    move(p)
                  }}
                />
              </details>
              <p>
                Начало P{coordinates(start)}. Конец P + w = {coordinates(op.end)}.
              </p>
            </>
          ) : (
            <div className={styles.examples}>
              <h3>Координата z вектора v</h3>
              <p>
                Меняйте z и следите за знаком скалярного произведения. При каком значении угол
                прямой?
              </p>
              <div>
                {[3, 0, -3].map((z) => (
                  <button
                    key={z}
                    className="secondary"
                    onClick={() => update('v', 2, z)}
                    aria-pressed={pair.v[2] === z}
                  >
                    z = {z}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
        <Investigation
          plan={vectorPlan(pair, mode, apply)}
          live={
            <>
              <p>
                |u| {result(Math.sqrt(m.u2))} · |v| {result(Math.sqrt(m.v2))}
              </p>
              <b>{op ? 'w = ' + coordinates(op.w) : relation(m) + ' · ' + angleText(m)}</b>
              {op && (
                <p>{op.unit ? 'Длина |w| ' + result(op.length) : 'Направление не определено'}</p>
              )}
            </>
          }
        >
          {op ? <OperationPanel pair={pair} op={op} /> : <FormulaPanel m={m} />}
        </Investigation>
      </div>
      <SelfCheck questions={questions} apply={apply} practice={practice} />
    </>
  )
}
