import { Investigation } from '../../components/Investigation'
import { Actions, Range } from '../../components/ExperimentTools'
import { levels, tilts, slice } from './plane'
import { PlaneDiagram, PlaneFormula } from './PlaneDiagram'
import { sectionPlan } from './investigation'
import { lazy, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { concepts, explain } from './lesson'
import type { Focus } from './geometry'
import { RotateCcw } from 'lucide-react'
import { ParameterControl } from '../../components/ParameterControl'
import { ScenePanel } from '../../components/ScenePanel'
import { SelfCheck } from '../../components/SelfCheck'
import type { CameraControl } from '../../types'
import { format, parseSize, value } from '../../length'
import { measure, initial, lengths, diameters, type Settings } from './mathematics'
import { SectionSvg } from './SectionSvg'
import { FormulaPanel } from './FormulaPanel'
import { questions } from './scenario'
import s from '../../laboratory.module.css'
import t from './axial.module.css'

const Scene = lazy(() => import('./AxialScene'))
const hints = {
  oblique: 'Поверните сечение и сравните площади.',
  top: 'Сверху сечение видно как диаметр.',
  front: 'При повороте сечения на 0° видна его полная ширина.',
  side: 'При повороте сечения на 90° видна его полная ширина.',
}

export function AxialLab({ practice }: { practice: string }) {
  const [params] = useSearchParams()
  const [settings, set] = useState<Settings>({
    ...initial,
    r: parseSize(params.get('r') ?? '', lengths) ?? initial.r,
    h: parseSize(params.get('h') ?? '', lengths) ?? initial.h,
    solid: params.get('solid') === 'cylinder' ? 'cylinder' : 'cone',
  })
  const [focus, highlight] = useState<Focus | undefined>(
    () => concepts.find(([id]) => id === params.get('part'))?.[0],
  )
  const [diameterInput, chooseDiameter] = useState(false)
  const [plane, selectPlane] = useState<'axial' | 'cross'>('axial')
  const [level, setLevel] = useState(50)
  const [tilt, setTilt] = useState(0)
  const [degrees, rotate] = useState(45)
  const [showBody, show] = useState(true)
  const m = useMemo(() => measure(settings), [settings])
  const cut = useMemo(
    () => (plane === 'cross' ? slice(m, level, tilt) : undefined),
    [m, plane, level, tilt],
  )
  const control = useRef<CameraControl | null>(null)
  const station = useRef<HTMLDivElement>(null)
  function apply(next: Settings, percent?: number) {
    selectPlane(percent === undefined ? 'axial' : 'cross')
    setTilt(0)
    setLevel(percent ?? 50)
    set(next)
    highlight(undefined)
    chooseDiameter(false)
    rotate(45)
    show(true)
    control.current?.view('oblique')
    station.current?.scrollIntoView({ block: 'nearest' })
  }
  const range = diameterInput ? diameters : lengths
  const selector = (
    <div role="group" aria-label="Выбор тела" className={s.modes + ' ' + t.solids}>
      {(['cone', 'cylinder'] as const).map((solid) => (
        <button
          key={solid}
          aria-pressed={settings.solid === solid}
          onClick={() => set({ ...settings, solid })}
        >
          {solid === 'cone' ? 'Конус' : 'Цилиндр'}
        </button>
      ))}
    </div>
  )
  const rotation = (
    <div className={t.rotate}>
      <label htmlFor="section-rotation">
        Поворот сечения <b>{degrees}°</b>
      </label>
      <label>
        <input type="checkbox" checked={showBody} onChange={(e) => show(e.target.checked)} />
        Показать тело
      </label>
      <input
        id="section-rotation"
        type="range"
        min={0}
        max={180}
        step={5}
        aria-valuetext={degrees + '°'}
        value={degrees}
        onChange={(e) => rotate(Number(e.target.value))}
      />
    </div>
  )
  return (
    <>
      <div className={s.grid}>
        <div ref={station} className={'panel ' + s.station + ' ' + t.station}>
          <Actions
            label="Положение плоскости"
            options={{ axial: 'Осевое', cross: 'Поперечное' }}
            value={plane}
            change={(p) => {
              selectPlane(p)
              show(true)
              control.current?.view('oblique')
            }}
          />
          <ScenePanel
            control={control}
            toolbar={selector}
            sceneControls={cut ? null : rotation}
            hints={
              cut
                ? {
                    oblique: 'Плоскость выделена оранжевым, сечение — зелёным.',
                    top: 'Вид сверху показывает проекцию сечения.',
                    front: 'Спереди хорошо виден наклон плоскости.',
                    side: 'Для точной формы сечения выберите схему.',
                  }
                : hints
            }
            diagram={cut ? <PlaneDiagram cut={cut} m={m} /> : <SectionSvg m={m} focus={focus} />}
            scene={(props) => (
              <Scene
                {...props}
                cut={cut}
                m={m}
                focus={focus}
                degrees={degrees}
                showBody={showBody}
              />
            )}
          >
            {cut ? (
              <output className={s.reading} aria-label="Размеры поперечного сечения">
                <span>
                  <small>
                    {cut.shape} · {cut.slope ? 'полуоси' : 'радиус'}
                  </small>
                  <b className={s.green}>
                    {cut.slope ? format(cut.major) + ' и ' + format(cut.minor) : format(cut.major)}{' '}
                    см
                  </b>
                </span>
                <span>
                  <small>Площадь сечения</small>
                  <b className={s.blue}>S {value(cut.area)} см²</b>
                </span>
              </output>
            ) : (
              <output className={s.reading} aria-label="Измерения сечения">
                <span>
                  <small>Образующая</small>
                  <b className={s.green}>ℓ {value(m.slant)}</b>
                </span>
                <span>
                  <small>Площадь сечения</small>
                  <b className={s.blue}>S = {format(m.area)}</b>
                </span>
              </output>
            )}
          </ScenePanel>
        </div>
        <section className={'panel ' + s.controls + ' ' + t.controls} aria-label="Размеры тела">
          <div className="spread">
            <h2>Размеры</h2>
            <button className="text-link" onClick={() => apply(initial)}>
              <RotateCcw size={14} />
              Сбросить
            </button>
          </div>
          <div
            className={s.modes + ' ' + t.inputMode}
            role="group"
            aria-label="Что известно об основании"
          >
            <button aria-pressed={!diameterInput} onClick={() => chooseDiameter(false)}>
              Радиус
            </button>
            <button aria-pressed={diameterInput} onClick={() => chooseDiameter(true)}>
              Диаметр
            </button>
          </div>
          <ParameterControl
            key={diameterInput ? 'd' : 'r'}
            label={diameterInput ? 'Диаметр' : 'Радиус'}
            symbol={diameterInput ? 'd' : 'r'}
            limits={range}
            format={format}
            parse={(text) => parseSize(text, range)}
            value={diameterInput ? m.diameter : m.r}
            onChange={(n) => set({ ...settings, r: diameterInput ? n / 2 : n })}
          />
          <ParameterControl
            label="Высота"
            symbol="h"
            limits={lengths}
            format={format}
            parse={(text) => parseSize(text, lengths)}
            value={m.h}
            onChange={(h) => set({ ...settings, h })}
          />
          <p>
            {diameterInput
              ? 'Диаметр от 2 до 80 с шагом 1. Высота от 1 до 40 с шагом 0,5.'
              : 'От 1 до 40 с шагом 0,5.'}
          </p>
          {cut ? (
            <>
              <h2>Секущая плоскость</h2>
              <Range
                label="Высота от основания"
                {...levels}
                value={level}
                change={(n) => {
                  setLevel(n)
                  if (!n || n === 100) setTilt(0)
                }}
                suffix="%"
              />
              <p>
                z = {format(cut.level)} см из {format(m.h)} см
              </p>
              {level > 0 && level < 100 ? (
                <>
                  <Range
                    label="Наклон от предельного"
                    {...tilts}
                    value={tilt}
                    change={setTilt}
                    suffix="%"
                  />
                  <p>
                    Угол {value(cut.angle)}°. Наклон ограничен, чтобы срез оставался внутри тела.
                  </p>
                </>
              ) : (
                <p>Сдвиньте плоскость внутрь тела, чтобы менять наклон.</p>
              )}
            </>
          ) : (
            <>
              <label className={t.picker}>
                Выделить на модели
                <select
                  value={focus ?? ''}
                  onChange={(e) => {
                    highlight(concepts.find(([id]) => id === e.target.value)?.[0])
                    control.current?.view('oblique')
                    rotate(45)
                    show(true)
                  }}
                >
                  <option value="">Все размеры</option>
                  {concepts.map(([id, title]) => (
                    <option key={id} value={id}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>
              {focus && <p aria-live="polite">{explain(focus, m.cone)}</p>}
              <h2>Сравнение сечений</h2>
              <p>
                При одинаковых радиусе и высоте треугольник занимает половину площади
                прямоугольника.
              </p>
              <div className={s.formula}>
                <b className={m.cone ? s.blue : undefined}>Конус · S = {format(m.coneArea)}</b>
                <b className={!m.cone ? s.blue : undefined}>
                  Цилиндр · S = {format(m.cylinderArea)}
                </b>
              </div>
            </>
          )}
        </section>
        <Investigation
          plan={sectionPlan(settings, !!cut, level, tilt, apply)}
          live={
            <>
              <b>{cut ? cut.shape : m.cone ? 'Треугольник' : 'Прямоугольник'}</b>
              <p>
                {cut
                  ? 'Высота среза ' + format(cut.level) + ' см'
                  : 'Ширина ' + format(m.diameter) + ' см, высота ' + format(m.h) + ' см'}
              </p>
              <b>S {value(cut ? cut.area : m.area)} см²</b>
            </>
          }
        >
          {cut ? (
            <PlaneFormula m={m} cut={cut} />
          ) : (
            <FormulaPanel m={m} diameterInput={diameterInput} />
          )}
        </Investigation>
      </div>
      <SelfCheck questions={questions} apply={apply} practice={practice} />
    </>
  )
}
