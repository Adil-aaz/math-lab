type Props = { split?: boolean }

export function AreaDiagram({ split = false }: Props) {
  const units = split ? 7 : 3
  const side = 126,
    cell = side / units,
    divide = 3 * cell
  return (
    <svg
      role="img"
      viewBox="0 0 168 158"
      aria-label={
        split
          ? 'Квадрат со стороной 7 содержит квадраты площадью 9 и 16 и два прямоугольника площадью 12.'
          : 'Три ряда по три единичных квадрата дают площадь девять.'
      }
    >
      <g transform="translate(24 6)">
        <rect width={side} height={side} fill="#c9ece7" />
        {split && (
          <>
            <rect x={divide} width={side - divide} height={divide} fill="#f5dfb6" />
            <rect y={divide} width={divide} height={side - divide} fill="#f5dfb6" />
            <rect
              x={divide}
              y={divide}
              width={side - divide}
              height={side - divide}
              fill="#dbe5fa"
            />
          </>
        )}
        {Array.from({ length: units + 1 }, (_, i) => (
          <path
            key={i}
            d={`M ${i * cell} 0 V ${side} M 0 ${i * cell} H ${side}`}
            stroke="#618e97"
            strokeWidth=".9"
          />
        ))}
        {split && (
          <>
            <path
              d={`M ${divide} 0 V ${side} M 0 ${divide} H ${side}`}
              stroke="#284b66"
              strokeWidth="2"
            />
            {[
              [divide / 2, divide / 2, '9'],
              [(side + divide) / 2, divide / 2, '12'],
              [divide / 2, (side + divide) / 2, '12'],
              [(side + divide) / 2, (side + divide) / 2, '16'],
            ].map(([x, y, n]) => (
              <text
                key={x + '-' + y}
                x={x}
                y={y}
                fill="#203957"
                stroke="white"
                strokeWidth="4"
                paintOrder="stroke"
                fontSize="14"
                fontWeight="600"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {n}
              </text>
            ))}
          </>
        )}
        <text x={side / 2} y="145" fill="#27445e" fontSize="12" textAnchor="middle">
          {split ? '3 + 4 = 7' : '3 × 3 = 9'}
        </text>
      </g>
    </svg>
  )
}
