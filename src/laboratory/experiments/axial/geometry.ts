import type { Point, Segment } from '../../types'
import type { Label } from '../../core/labels'
import type { Measures } from './mathematics'
import { format, value } from '../../length'

export const colors = {
  edge: '#41658e',
  radius: '#2057cf',
  height: '#ad5003',
  slant: '#007861',
  angle: '#397466',
}
export type Focus =
  'body' | 'radius' | 'diameter' | 'height' | 'slant' | 'cut' | 'triangle' | 'area'

export function section(m: Measures, degrees: number, focus?: Focus) {
  const { r, h, cone, slant } = m
  const angle = (degrees * Math.PI) / 180
  const x = Math.cos(angle),
    z = -Math.sin(angle)
  // Два противоположных радиуса задают диаметр в плоскости сечения.
  function point(distance: number, y: number): Point {
    return [x * distance, y - h / 2, z * distance]
  }
  const left = point(-r, 0),
    right = point(r, 0),
    base = point(0, 0),
    top = point(0, h)
  const upperLeft = cone ? top : point(-r, h),
    upperRight = cone ? top : point(r, h)
  const outline = cone ? [left, right, top] : [left, right, upperRight, upperLeft]
  const strokes: { segment: Segment; color: string; weight: number }[] = []
  function add(a: Point, b: Point, color: string, weight: number) {
    strokes.push({ segment: [a, b], color, weight })
  }
  const single =
    focus === 'radius' || focus === 'diameter' || focus === 'height' || focus === 'slant'
  const muted = '#91a6bf'
  const emphasis = (part: Focus, color: string, weight: number): [string, number] =>
    focus === part ? [color, 4] : single ? [muted, 1] : [color, weight]
  if (focus === 'diameter' || focus === 'area') add(left, right, colors.radius, 4)
  else {
    add(left, base, colors.edge, 1.35)
    add(base, right, ...emphasis('radius', colors.radius, 2.4))
  }
  const topStrokes = strokes.slice()
  add(left, upperLeft, colors.edge, 1.35)
  if (!cone) add(upperLeft, upperRight, colors.edge, 1.35)
  add(base, top, ...emphasis('height', colors.height, 1.8))
  add(right, upperRight, ...emphasis('slant', colors.slant, 2.4))
  const d = Math.min(Math.max(r, h) * 0.065, Math.min(r, h) * 0.23)
  add(point(d, 0), point(d, d), colors.angle, 1)
  add(point(d, d), point(0, d), colors.angle, 1)
  const labels: Label[] = [
    {
      from: base,
      to: right,
      text: 'r = ' + format(r),
      kind: 'r',
      compact: 'r',
      color: colors.radius,
    },
    {
      from: base,
      to: top,
      text: 'h = ' + format(h),
      kind: 'h',
      at: 0.34,
      compact: 'h',
      color: colors.height,
    },
    {
      from: right,
      to: upperRight,
      text: 'ℓ ' + value(slant),
      kind: 'l',
      compact: 'ℓ',
      color: colors.slant,
    },
  ]
  const diameter: Label = {
    from: left,
    to: right,
    text: 'd = ' + format(m.diameter),
    compact: 'd',
    kind: 'd-width',
    color: colors.radius,
  }
  const shown =
    focus === 'body'
      ? []
      : focus === 'diameter'
        ? [diameter]
        : single
          ? labels.filter(
              (label) => label.kind === (focus === 'slant' ? 'l' : focus === 'radius' ? 'r' : 'h'),
            )
          : focus === 'area'
            ? [diameter, labels[1]!]
            : labels
  return { outline, strokes, topStrokes, labels: shown, base, top, left, right, upperRight }
}
