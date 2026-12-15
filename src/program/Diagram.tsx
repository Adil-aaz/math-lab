import type { Section } from '../curriculum/ent/types'
import s from './diagram.module.css'

// У каждого раздела — своя статическая схема. Подписи описывают содержание,
// числа на рисунке никак не связаны с результатами пользователя.
const dot = (x: number, y: number) => (
  <circle
    key={x + ',' + y}
    cx={x}
    cy={y}
    r="4"
    fill="currentColor"
    stroke="white"
    strokeWidth="1.5"
  />
)
const axis = <path className={s.axis} d="M15 132H285l-7 -4m7 4 -7 4" />
const grid = (
  <g className={s.axis}>
    <path d="M16 83h268l-7 -4m7 4 -7 4M150 151V12l-4 7m4 -7 4 7" />
    <text x={284} y={101}>
      x
    </text>
    <text x={166} y={18}>
      y
    </text>
  </g>
)

function figure(id: string) {
  switch (id) {
    case 'numbers':
      return (
        <>
          {axis}
          <path d="M52 132V34H150V132Z" className={s.fill} />
          <path d="M52 132L150 34" />
          <path className={s.dashed} d="M150 34 A138.593 138.593 0 0 1 190.593 132" />
          <path d="M52 120h12v12M248 128v8" className={s.axis} />
          {dot(52, 132)}
          {dot(150, 34)}
          {dot(150, 132)}
          <text x="101" y="24">
            1
          </text>
          <text x="38" y="89">
            1
          </text>
          <text x="52" y="152">
            0
          </text>
          <text x="150" y="152">
            1
          </text>
          <text x="248" y="152">
            2
          </text>
          <text x="96" y="76" transform="rotate(-45 96 76)">
            √2
          </text>
          <g className={s.green}>
            {dot(190.593, 132)}
            <text x="191" y="152">
              √2
            </text>
          </g>
        </>
      )
    case 'equations':
      return (
        <>
          {grid}
          <path d="M42 19 Q150 275 258 19" />
          {dot(73.63, 83)}
          {dot(226.37, 83)}
          <text x="57" y="102">
            x₁
          </text>
          <text x="242" y="102">
            x₂
          </text>
          <g className={s.green}>
            {dot(150, 147)}
            <text x="204" y="29">
              y = f(x)
            </text>
          </g>
        </>
      )
    case 'equation-systems':
      return (
        <>
          {grid}
          <path d="M28 134L258 19" />
          <path className={s.green} d="M44 16L294 116" />
          {dot(166.22, 64.89)}
          <text x="178" y="45">
            P
          </text>
        </>
      )
    case 'inequalities':
      return (
        <>
          {axis}
          <path d="M57 132H232" strokeWidth="4" />
          <path d="M57 125V67H232V125" className={s.dashed} />
          <circle cx="57" cy="132" r="5" fill="white" />
          <circle cx="232" cy="132" r="5" fill="white" />
          <text x="144" y="48">
            a &lt; x &lt; b
          </text>
          <text x="57" y="153">
            a
          </text>
          <text x="232" y="153">
            b
          </text>
        </>
      )
    case 'inequality-systems':
      return (
        <>
          {axis}
          <path d="M103 132V33H268l-7 -4m7 4 -7 4" />
          <path className={s.green} d="M205 132V76H27l7 -4m-7 4 7 4" />
          <path className={s.fill} d="M103 76H205V132H103Z" />
          <text x="175" y="24">
            x ≥ a
          </text>
          <text x="64" y="66">
            x ≤ b
          </text>
          {dot(103, 132)}
          {dot(205, 132)}
          <text x="103" y="152">
            a
          </text>
          <text x="205" y="152">
            b
          </text>
        </>
      )
    case 'sequences':
      return (
        <>
          {axis}
          {[1, 2, 4, 8].map((n, i) => (
            <g key={n} transform={'translate(' + (50 + 65 * i) + ' 132)'}>
              <rect className={s.fill} x="-15" y={-12 * n} width="30" height={12 * n} />
              <text y={-12 * n - 10}>{n}</text>
              <text className={s.axis} y="20">
                {i + 1}
              </text>
            </g>
          ))}
          <text x="281" y="152">
            n
          </text>
        </>
      )
    case 'analysis':
      return (
        <>
          {axis}
          <path className={s.axis} d="M44 149V13l-4 7m4 -7 4 7" />
          <path className={s.fill} d="M84 132V111Q144 45 214 51V132Z" />
          <path d="M64 136Q74 122 84 111Q144 45 214 51Q246 54 270 68" />
          <text x="218" y="35">
            f(x)
          </text>
          <text x="84" y="151">
            a
          </text>
          <text x="214" y="151">
            b
          </text>
          <text x="155" y="105">
            S
          </text>
        </>
      )
    case 'plane':
      return (
        <>
          <circle cx="150" cy="82" r="67" className={s.green} />
          <path d="M150 15L96.4 122.2H203.6Z" className={s.fill} />
          <path className={s.dashed} d="M150 15V122.2M150 112h10v10" />
          {dot(150, 15)}
          {dot(96.4, 122.2)}
          {dot(203.6, 122.2)}
          <text x="133" y="14">
            A
          </text>
          <text x="80" y="133">
            B
          </text>
          <text x="221" y="133">
            C
          </text>
        </>
      )
    case 'solids':
      return (
        <>
          <path className={s.dashed} d="M75 121L135 82H228M135 82V13" />
          <path className={s.fill} d="M75 52L135 13H228V82L168 121H75Z" />
          <path d="M75 52H168L228 13M168 52V121" />
          <path className={s.green} d="M75 121L228 13" />
          {dot(75, 121)}
          {dot(228, 13)}
          <text x="62" y="139">
            A
          </text>
          <text x="248" y="19">
            C₁
          </text>
          <text x="122" y="141">
            a
          </text>
        </>
      )
    case 'space':
      return (
        <>
          <path className={s.axis} d="M103 5V94L34 146M103 94H279" />
          <path className={s.dashed} d="M103 94L50 134H200L253 94M200 134V54L253 14H103" />
          <path d="M103 94L200 54l-12 -2m12 2 -7 10" strokeWidth="3" />
          <text x="96" y="111">
            O
          </text>
          <text x="151" y="61">
            v
          </text>
          <text x="21" y="153">
            x
          </text>
          <text x="286" y="99">
            y
          </text>
          <text x="89" y="17">
            z
          </text>
        </>
      )
  }
}
export function Diagram({ section }: { section: Section }) {
  return (
    <svg viewBox="0 0 300 166" className={s.drawing} aria-label={section.figure} role="img">
      {figure(section.id)}
    </svg>
  )
}
