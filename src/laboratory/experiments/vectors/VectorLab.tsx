import { lazy, useMemo, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { ScenePanel } from '../../components/ScenePanel'
import { SelfCheck } from '../../components/SelfCheck'
import { ParameterControl } from '../../components/ParameterControl'
import type { CameraControl, Point } from '../../types'
import { format } from '../../length'
import {
  initial,
  measure,
  coordinates,
  angleText,
  relation,
  limits,
  parseCoordinate,
  type Pair,
} from './mathematics'
import { questions } from './scenario'
import { VectorSvg } from './VectorSvg'
import { FormulaPanel } from './FormulaPanel'
import s from '../../laboratory.module.css'
import styles from './vectors.module.css'

const Scene = lazy(() => import('./VectorScene'))
const hints = {
  oblique: '«Схема» показывает истинный угол.',
  top: 'Вид сверху показывает проекции на плоскость Oxy.',
  front: 'Спереди видны координаты x и z.',
  side: 'Справа видны координаты y и z.',
}

export function VectorLab({ practice }: { practice: string }) {
  const [pair, setPair] = useState(initial)
  const m = useMemo(() => measure(pair), [pair])
  const control = useRef<CameraControl | null>(null)
  const station = useRef<HTMLDivElement>(null)
  function apply(next: Pair) {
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
          <ScenePanel
            control={control}
            hints={hints}
            diagram={<VectorSvg m={m} />}
            scene={(props) => <Scene {...props} m={m} />}
          >
            <div className={styles.legend}>
              <span className={s.blue}>u = {coordinates(m.u)}</span>
              <span className={s.green}>v = {coordinates(m.v)}</span>
            </div>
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
          </ScenePanel>
        </div>
        <section
          className={'panel ' + s.controls + ' ' + styles.controls}
          aria-label="Координаты векторов"
        >
          <div className="spread">
            <h2>Координаты</h2>
            <button className="text-link" onClick={() => apply(initial)}>
              <RotateCcw size={14} />
              Сбросить
            </button>
          </div>
          <p>Целые числа от −5 до 5</p>
          {(['u', 'v'] as const).map((name) => (
            <div key={name} className={name === 'u' ? styles.first : styles.second}>
              <h3>Вектор {name}</h3>
              {['x', 'y', 'z'].map((axis, i) => (
                <ParameterControl
                  key={axis}
                  label={name}
                  symbol={axis}
                  value={pair[name][i]!}
                  limits={limits}
                  format={format}
                  parse={parseCoordinate}
                  onChange={(n) => update(name, i, n)}
                />
              ))}
            </div>
          ))}
          <div className={styles.examples}>
            <h3>Координата z вектора v</h3>
            <p>
              Меняйте z и следите за знаком скалярного произведения. При каком значении угол прямой?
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
        </section>
        <FormulaPanel m={m} />
      </div>
      <SelfCheck questions={questions} apply={apply} practice={practice} />
    </>
  )
}
