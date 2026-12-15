import { useId, useState } from 'react'
import s from '../laboratory.module.css'

type Props = {
  label: string
  symbol: string
  value: number
  limits: { min: number; max: number; step: number }
  format: (value: number) => string
  parse: (text: string) => number | null
  onChange: (value: number) => void
}

export function ParameterControl({ label, symbol, value, limits, format, parse, onChange }: Props) {
  const id = useId()
  const [draft, setDraft] = useState<string | null>(null)
  const invalid = draft !== null && parse(draft) === null
  return (
    <div className={s.parameter}>
      <label htmlFor={id}>
        {label} <b>{symbol}</b>
      </label>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={draft ?? format(value)}
        aria-invalid={invalid}
        aria-describedby={invalid ? id + '-error' : undefined}
        onChange={(event) => {
          const text = event.target.value
          const number = parse(text)
          setDraft(text)
          if (number !== null) onChange(number)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setDraft(null)
          if (e.key === 'Enter' && !invalid) e.currentTarget.blur()
        }}
        onBlur={() => setDraft(null)}
      />
      <input
        type="range"
        {...limits}
        value={value}
        aria-label={label + ' ' + symbol + ' — ползунок'}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {invalid && (
        <small id={id + '-error'} role="alert">
          От {limits.min} до {limits.max} с шагом {format(limits.step)}. На модели {format(value)}.
        </small>
      )}
    </div>
  )
}
