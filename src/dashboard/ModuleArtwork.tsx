// Обложка раздела. Шаги сетки и кубов совпадают в проекции 2:1.
export function ModuleArtwork() {
  return (
    <svg aria-hidden="true" viewBox="0 0 510 312" width="510" height="312" fill="none">
      <defs>
        <pattern id="mesh" patternUnits="userSpaceOnUse" width="92" height="46" x="2" y="1">
          <path d="M0 0 92 46M92 0 0 46" stroke="#409da4" strokeWidth=".7" opacity=".4" />
          <path d="M0 23 46 0 92 23 46 46Z" stroke="#4b8f9b" strokeWidth=".45" opacity=".29" />
          <circle cx="46" cy="23" r="1.35" fill="#4b999e" opacity=".6" />
        </pattern>
        <linearGradient id="faceTop" x1="0" y1="0" x2=".85" y2="1">
          <stop stopColor="#8fffe8" />
          <stop offset=".5" stopColor="#4ce9d4" />
          <stop offset="1" stopColor="#1ab3b4" />
        </linearGradient>
        <linearGradient id="faceLeft" x1="1" y1=".1" x2=".16" y2="1">
          <stop stopColor="#2bcebd" />
          <stop offset=".72" stopColor="#128487" />
          <stop offset="1" stopColor="#105963" />
        </linearGradient>
        <linearGradient id="faceRight" x1="0" y1="0" x2=".2" y2="1">
          <stop stopColor="#1e9ea0" />
          <stop offset=".6" stopColor="#075c69" />
          <stop offset="1" stopColor="#103b51" />
        </linearGradient>
        <radialGradient id="light">
          <stop stopColor="#0fe8c9" stopOpacity=".30" />
          <stop offset="1" stopColor="#0fe8c9" stopOpacity="0" />
        </radialGradient>
        <g id="block" strokeLinejoin="round">
          <path
            d="M-39 0 0 19.5V65.5L-39 46Z"
            fill="url(#faceLeft)"
            stroke="#4ef2e2"
            strokeWidth=".9"
          />
          <path
            d="M0 19.5 39 0V46L0 65.5Z"
            fill="url(#faceRight)"
            stroke="#35c1be"
            strokeWidth=".9"
          />
          <path
            d="M-39 0 0-19.5 39 0 0 19.5Z"
            fill="url(#faceTop)"
            stroke="#b1fff2"
            strokeWidth="1.3"
          />
          <path d="M0 19.5V65.5" stroke="#79fff0" strokeWidth="1.15" />
          <path d="M-36 4.5 -3 21V59L-36 42.5Z" fill="#47feea" opacity=".075" />
          <path
            d="M-39 46 0 26.5 39 46M0 26.5V-19.5"
            stroke="#acfffc"
            opacity=".19"
            strokeWidth=".9"
          />
        </g>
        <g id="cross">
          <path d="M-4 0H4M0-4V4" stroke="#78ccc4" strokeWidth="1.25" />
        </g>
      </defs>
      <path d="M-90 -50H650V390H-90Z" fill="url(#mesh)" />
      <ellipse cx="257" cy="160" rx="240" ry="145" fill="url(#light)" />
      <g opacity=".7">
        <use href="#cross" x="94" y="47" />
        <use href="#cross" x="48" y="208" />
        <use href="#cross" x="462" y="93" />
        <use href="#cross" x="416" y="254" />
      </g>
      <g stroke="#63dacd" strokeDasharray="3 4" opacity=".6">
        <path d="M85 124V190M262 12V37M393 101V167M216 190V265" />
      </g>
      <path d="M85 185 262 96.5 393 162 216 250.5Z" fill="#081b21" opacity=".75" />
      {Array.from({ length: 3 }, (_, row) =>
        Array.from({ length: 4 }, (_, col) => (
          <use
            key={row + '-' + col}
            href="#block"
            x={262 + (row - col) * 46}
            y={55 + (row + col) * 23}
          />
        )),
      )}
      <g stroke="#71ecd9" strokeWidth="1.2">
        <path d="M69 190 121 216M148 229.5 200 255.5 M65 194 73 186M196 259.5 204 251.5" />
        <path d="M232 255.5 307 218M334 204.5 409 167M228 251.5 236 259.5M405 163 413 171" />
      </g>
      <g fill="#97ffeb" fontSize="18" fontWeight="550" textAnchor="middle">
        <text x="135" y="229">
          3
        </text>
        <text x="320" y="218">
          4
        </text>
      </g>
    </svg>
  )
}
