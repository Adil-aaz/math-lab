import { lazy, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, RotateCcw } from 'lucide-react'
import { Link } from 'react-router'
import { ScenePanel } from '../../components/ScenePanel'
import { ParameterControl } from '../../components/ParameterControl'
import type { CameraControl } from '../../types'
import { CuboidSvg } from './CuboidSvg'
import { cuboid } from './geometry'
import { example, format, limits, parseLength, result, type Dimensions } from './mathematics'
import {
  axes,
  calculate,
  elements,
  firstFace,
  formulas,
  quantities,
  start,
  target,
  check,
  type Answers,
  type Inspector,
  type Quantity,
  type Readings,
  type Selection,
} from './construction'
import lab from '../../laboratory.module.css'
import s from './constructor.module.css'

export const constructorTitle = 'Геометрический конструктор'
const Scene = lazy(() => import('./CuboidScene'))
const hints = {
  oblique: 'Вращайте модель и нажимайте на её детали.',
  top: 'Вид сверху. Верхние и нижние вершины попарно совпадают.',
  front: 'Вид спереди. Видны длина a и высота c.',
  side: 'Вид справа. Видны ширина b и высота c.',
}
const steps = [
  'Исследование модели',
  'Изменение размеров',
  'Закономерности',
  'Почему так считаем',
  'Пример по шагам',
  'Самостоятельная задача',
]
const forward = [
  'Изменить размеры',
  'Сравнить',
  'Разобрать формулы',
  'Посмотреть пример',
  'Решить задачу',
]
const blank: Answers = { volume: '', surface: '', d: '' }
const measures = { volume: 'Объём, см³', surface: 'Площадь поверхности, см²', d: 'Диагональ, см' }
const labels = { face: 'Грани', edge: 'Рёбра', vertex: 'Вершины' }
const kinds = ['face', 'edge', 'vertex'] as const
function Elements({
  model,
  dims,
  inspector,
  task,
}: {
  model: ReturnType<typeof cuboid>
  dims: Dimensions
  inspector: Inspector
  task: boolean
}) {
  const list = elements(model, dims)
  const {
    selected: { kind, index },
    select,
  } = inspector
  const current = list[kind][index]!
  return (
    <div className={s.elements}>
      <select
        aria-label="Выделить элемент"
        value={kind + ':' + index}
        onChange={(e) => {
          const [name, i] = e.target.value.split(':')
          select({ kind: name as Selection['kind'], index: Number(i) })
        }}
      >
        {kinds.map((k) => (
          <optgroup key={k} label={labels[k] + ' · ' + list[k].length}>
            {list[k].map((item, i) => (
              <option key={i} value={k + ':' + i}>
                {item.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <div aria-live="polite">
        <span>{current.label}</span>
        {!task && <b>{current.detail}</b>}
      </div>
    </div>
  )
}

function DimensionsEditor({
  dims,
  change,
  reset,
}: {
  dims: Dimensions
  change: (d: Dimensions) => void
  reset: () => void
}) {
  return (
    <section className={s.editor} aria-label="Размеры модели">
      <div className="spread">
        <h3>Размеры, см</h3>
        <button className="text-link" onClick={reset}>
          <RotateCcw size={14} />
          Сбросить
        </button>
      </div>
      {axes.map(([key, label, symbol]) => (
        <ParameterControl
          key={key}
          {...{ label, symbol, limits, format }}
          value={dims[key]}
          parse={parseLength}
          onChange={(n) => change({ ...dims, [key]: n })}
        />
      ))}
    </section>
  )
}

function Calculations({
  m,
  focus,
  onFocus,
  exampleMode,
}: {
  m: Readings
  focus: Quantity | null
  onFocus: (q: Quantity | null) => void
  exampleMode: boolean
}) {
  const items = formulas(m)
  return (
    <section aria-label="Расчёты" className={s.results}>
      {quantities.map((q, i) => {
        const item = items[q]
        const expanded = q === focus
        return (
          <div key={q}>
            <button aria-expanded={expanded} onClick={() => onFocus(expanded ? null : q)}>
              <span>
                {exampleMode && i + 1 + '. '}
                {item.title}
              </span>
              <strong>
                {item.symbol} {item.answer} {item.unit}
              </strong>
              <ChevronDown size={15} />
              <span className={s.numeric}>
                {item.symbol} = {item.substitution}
              </span>
            </button>
            {expanded && (
              <div className={s.explain}>
                <b>{item.formula}</b>
                <p>{item.why}</p>
                {exampleMode && <b className={s.worked}>{item.worked}</b>}
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}

function Comparison({
  before,
  after,
  changed,
  choose,
}: {
  before: Readings
  after: Readings
  changed: boolean
  choose: (changed: boolean) => void
}) {
  const sign = after.h > before.h ? '+' : '−'
  return (
    <div className={s.comparison}>
      <p>
        Площадь основания не зависит от высоты. Оставим основание {format(before.a)} ×{' '}
        {format(before.b)} см и {after.h > before.h ? 'увеличим' : 'уменьшим'} высоту на 1 см.
      </p>
      <div className={s.compareSwitch}>
        <button aria-pressed={!changed} onClick={() => choose(false)}>
          Было · c = {format(before.h)}
        </button>
        <button aria-pressed={changed} onClick={() => choose(true)}>
          Стало · c = {format(after.h)}
        </button>
      </div>
      <p>
        Один слой толщиной 1 см изменяет объём на {sign}
        {format(before.a * before.b)} см³. У каждой боковой грани меняется полоска высотой 1 см. В
        сумме получаем {sign}2 × ({format(before.a)} + {format(before.b)}) = {sign}
        {format(2 * (before.a + before.b))} см².
      </p>
      <p>
        Длина диагонали меняется меньше чем на 1 см. До изменения — d {result(before.d)} см, после —{' '}
        d {result(after.d)} см.
      </p>
    </div>
  )
}

function Task({
  dims,
  answers,
  edit,
  checked,
  submit,
  retry,
}: {
  dims: Dimensions
  answers: Answers
  edit: (a: Answers) => void
  checked: boolean
  submit: () => void
  retry: () => void
}) {
  const grade = checked ? check(dims, answers) : null
  const right = formulas(calculate(target))
  return (
    <form
      className={s.task}
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      {quantities.map((q) => (
        <label key={q}>
          {measures[q]}
          <input
            required
            autoComplete="off"
            inputMode="decimal"
            value={answers[q]}
            onChange={(e) => edit({ ...answers, [q]: e.target.value })}
          />
        </label>
      ))}
      {!checked && (
        <button className="primary" type="submit">
          Проверить ответ
        </button>
      )}
      {grade && (
        <div className={s.feedback} role="status">
          <h3>{grade.correct ? 'Верно! Все три ответа совпали.' : 'Проверьте решение'}</h3>
          {grade.errors.map((error) => (
            <p key={error}>{error}</p>
          ))}
          {grade.correct &&
            quantities.map((q) => {
              const item = right[q]
              return (
                <p key={q}>
                  {item.symbol} = {item.substitution} {item.answer} {item.unit}
                </p>
              )
            })}
          {!grade.correct && (
            <button type="button" className="text-link" onClick={retry}>
              Попробовать ещё раз
            </button>
          )}
        </div>
      )}
    </form>
  )
}

export function Constructor() {
  const [step, setStep] = useState(0)
  const [dims, setDims] = useState(start)
  const [built, setBuilt] = useState(example)
  const [changed, setChanged] = useState(false)
  const [answers, setAnswers] = useState(blank)
  const [checked, setChecked] = useState(false)
  const [selected, setSelected] = useState<Selection>(firstFace)
  const [diagonal, setDiagonal] = useState(false)
  const [focus, setFocus] = useState<Quantity | null>(null)
  const control = useRef<CameraControl | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const task = step === 5
  const comparison = useMemo(
    () => ({ ...dims, h: dims.h + (dims.h + 1 > limits.max ? -1 : 1) }),
    [dims],
  )
  const size = task ? built : step === 4 ? example : step === 2 && changed ? comparison : dims
  const m = calculate(size)
  const model = useMemo(() => cuboid(size), [size])
  const layers = { edges: true, base: false, projection: diagonal && focus === 'd', diagonal }
  const inspector = { selected, select: setSelected }
  function explain(q: Quantity | null) {
    setFocus(q)
    if (!q) return
    setDiagonal(q === 'd')
    setSelected(
      q === 'volume'
        ? { kind: 'face', index: 3 }
        : q === 'surface'
          ? firstFace
          : { kind: 'edge', index: 10 },
    )
    control.current?.view('oblique')
  }
  function go(next: number) {
    setStep(next)
    setChanged(false)
    setDiagonal(next === 2)
    setFocus(null)
    setSelected(next === 1 || next === 2 ? { kind: 'face', index: 3 } : firstFace)
    if (next === 3 || next === 4) explain('volume')
    else control.current?.view('oblique')
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
  function change(next: Dimensions) {
    if (task) {
      setBuilt(next)
      setChecked(false)
    } else setDims(next)
  }
  return (
    <div className={lab.lab + ' ' + s.build}>
      <header className={lab.heading}>
        <Link className="text-link" to="/world" replace>
          <ArrowLeft size={16} />В комнату
        </Link>
        <h1>{constructorTitle}</h1>
        <Link className="text-link" to="/world/diagonal">
          Диагональ параллелепипеда <ArrowRight size={15} />
        </Link>
      </header>
      <div className={'panel ' + s.workspace}>
        <section className={lab.station + ' ' + s.model} aria-label="Прямоугольный параллелепипед">
          <ScenePanel
            control={control}
            hints={hints}
            toolbar={
              <label className={s.toggle}>
                <input
                  type="checkbox"
                  checked={diagonal}
                  onChange={(e) => setDiagonal(e.target.checked)}
                />
                Диагональ AC₁
              </label>
            }
            scene={(props) => (
              <Scene {...props} model={model} values={m} layers={layers} inspector={inspector} />
            )}
            diagram={<CuboidSvg model={model} values={m} layers={layers} inspector={inspector} />}
          >
            <Elements model={model} dims={size} inspector={inspector} task={task} />
          </ScenePanel>
        </section>
        <aside className={s.lesson}>
          <div className={s.intro}>
            <div className="spread">
              <h2 tabIndex={-1} ref={heading}>
                {steps[step]}
              </h2>
              <small>
                Шаг {step + 1} из {steps.length}
              </small>
            </div>
            {step === 0 && (
              <p>
                Найдите на модели 6 граней, 12 рёбер и 8 вершин. Выбирайте их на рисунке или в
                списке под ним.
              </p>
            )}
            {step === 1 && (
              <p>
                Измените только высоту c. Что останется прежним — объём коробки или площадь
                выделенного основания?
              </p>
            )}
            {step === 2 && (
              <Comparison
                before={calculate(dims)}
                after={calculate(comparison)}
                changed={changed}
                choose={setChanged}
              />
            )}
            {step === 3 && (
              <p>
                Откройте каждый расчёт. Сопоставьте формулу с выделенной частью модели и измените
                размеры.
              </p>
            )}
            {step === 4 && (
              <p>
                Коробка 3 × 4 × 12 см. Разберите по порядку, сколько в неё помещается, сколько
                материала нужно для всех граней и какова длина диагонали.
              </p>
            )}
            {task && (
              <p>
                Постройте коробку длиной {target.a} см, шириной {target.b} см и высотой {target.h}{' '}
                см. Найдите объём, площадь всей поверхности и длину пространственной диагонали.
              </p>
            )}
          </div>
          {step !== 2 && step !== 4 && (
            <DimensionsEditor
              dims={size}
              change={change}
              reset={() => change(task ? example : start)}
            />
          )}
          {task ? (
            <Task
              dims={built}
              answers={answers}
              edit={(a) => {
                setAnswers(a)
                setChecked(false)
              }}
              checked={checked}
              submit={() => setChecked(true)}
              retry={() => {
                setAnswers(blank)
                setChecked(false)
              }}
            />
          ) : (
            <Calculations m={m} focus={focus} onFocus={explain} exampleMode={step === 4} />
          )}
          <div className={s.footer}>
            {step > 0 && (
              <button className="text-link" onClick={() => go(step - 1)}>
                <ArrowLeft size={15} />
                Назад
              </button>
            )}
            {!task && (
              <button className="primary" onClick={() => go(step + 1)}>
                {forward[step]} <ArrowRight size={16} />
              </button>
            )}
            {task && checked && check(built, answers).correct && (
              <Link className="primary" replace to="/world">
                Завершить <ArrowRight size={16} />
              </Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
