import { places } from '../curriculum/sheets'
import { dictionary } from '../curriculum/terminology/dictionary'
import s from './plate.module.css'

// Единый масштаб для четырёх печатных иллюстраций. На каждой видимой
// грани линии сетки идут по границам единичных кубиков.
function Block({ side, height, x, y }: { side: 1 | 10; height: 1 | 10; x: number; y: number }) {
  const w = 7.5 * side
  const d = 4 * side
  const h = 8.5 * height
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <g stroke="currentColor" strokeWidth=".85">
        <path fill="var(--a)" d={`M0 0 ${w} ${d} 0 ${2 * d} ${-w} ${d}Z`} />
        <path fill="var(--b)" d={`M${-w} ${d}l${w} ${d}v${h}l${-w} ${-d}Z`} />
        <path fill="var(--c)" d={`M0 ${2 * d}l${w} ${-d}v${h}l${-w} ${d}Z`} />
      </g>
      <g fill="none" stroke="currentColor" strokeWidth=".62" opacity=".78">
        {Array.from({ length: side - 1 }, (_, i) => {
          const dx = (i + 1) * 7.5,
            dy = (i + 1) * 4
          return <path key={i} d={`M${-dx} ${dy}l${w} ${d}v${h}M${dx} ${dy}l${-w} ${d}v${h}`} />
        })}
        {Array.from({ length: height - 1 }, (_, i) => (
          <path key={i} d={`M${-w} ${d + (i + 1) * 8.5}l${w} ${d} ${w} ${-d}`} />
        ))}
      </g>
    </g>
  )
}

function Blocks({ term }: { term: (typeof places)[number]['term'] }) {
  switch (term) {
    case 'thousands':
      return <Block side={10} height={10} x={90} y={8} />
    case 'hundreds':
      return (
        <>
          <Block side={10} height={1} x={90} y={84.5} />
          <path d="M15 93v30m150-30v30" stroke="currentColor" strokeDasharray="3 3" opacity=".6" />
          <Block side={10} height={1} x={90} y={43} />
        </>
      )
    case 'tens':
      return (
        <>
          {[0, 1, 2, 3].map((i) => (
            <Block key={i} side={1} height={10} x={51 + i * 26} y={78 - i * 9} />
          ))}
        </>
      )
    case 'units':
      return (
        <>
          {(
            [
              [90, 114],
              [68, 126],
              [112, 126],
              [46, 138],
              [90, 138],
            ] as const
          ).map(([x, y], i) => (
            <Block key={i} side={1} height={1} x={x} y={y} />
          ))}
        </>
      )
  }
}

export function PlacePlate() {
  return (
    <>
      <figure className={s.places} aria-label="Разряды числа 1245 слева направо">
        {places.map((item) => (
          <div key={item.term} data-place={item.term} className={s.column}>
            <strong>{item.digit}</strong>
            <svg viewBox="0 0 180 188" role="img" aria-label={item.label}>
              <Blocks term={item.term} />
            </svg>
            <div className={s.tick} />
            <span>{dictionary[item.term].ru}</span>
            <small lang="kk">{dictionary[item.term].kk}</small>
          </div>
        ))}
      </figure>
      <div className={s.expression} aria-label="Разложение по разрядам">
        <b>1 245</b>
        <i>=</i>
        {places.map(({ value, term }, i) => (
          <span key={term} data-place={term}>
            {i > 0 && <i>+</i>}
            {value}
          </span>
        ))}
      </div>
    </>
  )
}

const components = [
  { symbol: 'a', name: 'Первый множитель', term: 'factor', operator: '' },
  { symbol: 'b', name: 'Второй множитель', term: 'factor', operator: '×' },
  { symbol: 'c', name: 'Произведение', term: 'product', operator: '=' },
] as const

export function NotationPlate() {
  return (
    <>
      <figure className={s.notation} aria-label="a × b = c">
        {components.map(({ symbol, name, term, operator }) => (
          <div key={symbol}>
            {operator && <i>{operator}</i>}
            <b>{symbol}</b>
            <span>{name}</span>
            <small lang="kk">{dictionary[term].kk}</small>
          </div>
        ))}
      </figure>
      <div className={s.expression}>
        <b>a × b</b>
        <i>=</i>
        <b>a · b</b>
      </div>
    </>
  )
}

export function RulesPlate() {
  return (
    <dl className={s.rules}>
      <div>
        <dt>Переместительное</dt>
        <dd>a × b = b × a</dd>
      </div>
      <div>
        <dt>Сочетательное</dt>
        <dd>(a × b) × c = a × (b × c)</dd>
      </div>
      <div>
        <dt>Распределительное</dt>
        <dd>a × (b + c) = a × b + a × c</dd>
      </div>
    </dl>
  )
}
