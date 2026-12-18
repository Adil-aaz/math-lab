import s from './investigation.module.css'

type Choices<K extends string> = {
  label: string
  options: Partial<Record<K, string>>
  value: K
  change: (value: K) => void
}
export function Picker<K extends string>({ label, options, value, change }: Choices<K>) {
  return (
    <label className={s.picker}>
      {label}
      <select value={value} onChange={(e) => change(e.target.value as K)}>
        {Object.keys(options).map((key) => (
          <option key={key} value={key}>
            {options[key as K]}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Actions<K extends string>({ label, options, value, change }: Choices<K>) {
  return (
    <div className={s.actions} role="group" aria-label={label}>
      {Object.keys(options).map((key) => (
        <button key={key} aria-pressed={key === value} onClick={() => change(key as K)}>
          {options[key as K]}
        </button>
      ))}
    </div>
  )
}
export function Range({
  label,
  value,
  change,
  min,
  max,
  step,
  suffix,
}: {
  label: string
  value: number
  change: (n: number) => void
  min: number
  max: number
  step: number
  suffix: string
}) {
  return (
    <label className={s.range}>
      <span>
        {label}{' '}
        <b>
          {value}
          {suffix}
        </b>
      </span>
      <input
        type="range"
        aria-label={label}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => change(Number(e.target.value))}
      />
    </label>
  )
}
