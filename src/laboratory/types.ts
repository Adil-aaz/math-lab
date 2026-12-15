export type Point = [number, number, number]
export type Segment = [Point, Point]
export const views = {
  oblique: 'Общий вид',
  top: 'Сверху',
  front: 'Спереди',
  side: 'Справа',
}
export type View = keyof typeof views
export type CameraControl = {
  view: (preset: View) => void
  zoom: (factor: number) => void
}
