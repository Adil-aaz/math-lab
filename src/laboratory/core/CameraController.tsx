import { StationContext } from '../StationContext'
import { useContext, useLayoutEffect, useRef, type RefObject } from 'react'
import { useThree } from '@react-three/fiber'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { CameraControl, Point, View } from '../types'

export type CameraProps = {
  control: RefObject<CameraControl | null>
  view: View | null
  onView: (view: View | null) => void
  extent: Point
  boundingRadius?: number
}

const directions: Record<View, Point> = {
  oblique: [8, 6.6, 6],
  top: [0, 1, 0],
  front: [0, 0, 1],
  side: [1, 0, 0],
}

export function CameraController({
  control,
  view,
  onView,
  extent: [x, y, z],
  boundingRadius,
}: CameraProps) {
  const {
    camera,
    gl,
    invalidate,
    size: { width, height },
  } = useThree()
  const { camera: saved } = useContext(StationContext)
  const fit = useRef(1)
  const currentView = useRef(view)
  const orbit = useRef<OrbitControls | null>(null)

  useLayoutEffect(() => {
    const canvas = gl.domElement
    const controls = new OrbitControls(camera, canvas)
    orbit.current = controls
    controls.enablePan = false
    controls.rotateSpeed = 0.65
    controls.cursorStyle = 'grab'
    const orientation = camera.quaternion.clone()
    function change() {
      if (orientation.angleTo(camera.quaternion) > 0.0001) {
        orientation.copy(camera.quaternion)
        onView(null)
      }
      invalidate()
    }
    function zoom(factor: number) {
      camera.zoom = Math.min(controls.maxZoom, Math.max(controls.minZoom, camera.zoom * factor))
      camera.updateProjectionMatrix()
      invalidate()
    }
    function view(preset: View) {
      camera.position.set(...directions[preset]).setLength(100)
      camera.zoom = fit.current
      camera.updateProjectionMatrix()
      controls.update()
      onView(preset)
      invalidate()
    }
    function key(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const step = Math.PI / 18
      switch (event.key) {
        case 'ArrowLeft':
          controls.rotateLeft(step)
          break
        case 'ArrowRight':
          controls.rotateLeft(-step)
          break
        case 'ArrowUp':
          controls.rotateUp(step)
          break
        case 'ArrowDown':
          controls.rotateUp(-step)
          break
        case '+':
        case '=':
          zoom(1.2)
          break
        case '-':
          zoom(1 / 1.2)
          break
        case 'Home':
          view('oblique')
          break
        default:
          return
      }
      event.preventDefault()
    }
    control.current = { view, zoom }
    canvas.tabIndex = 0
    canvas.setAttribute(
      'aria-label',
      'Вращение модели стрелками, масштаб клавишами плюс и минус. Home возвращает общий вид.',
    )
    canvas.addEventListener('keydown', key)
    controls.addEventListener('change', change)
    if (saved?.current) {
      const snapshot = saved.current
      camera.position.set(...snapshot.position)
      camera.zoom = snapshot.zoom * fit.current
      camera.updateProjectionMatrix()
      controls.update()
      onView(snapshot.view)
    } else view('oblique')
    return () => {
      if (saved)
        saved.current = {
          position: camera.position.toArray(),
          zoom: camera.zoom / fit.current,
          view: currentView.current,
        }
      canvas.removeEventListener('keydown', key)
      controls.removeEventListener('change', change)
      controls.dispose()
      orbit.current = null
      control.current = null
    }
  }, [camera, gl, control, invalidate, onView, saved])

  // При вращении помещаем в кадр описанную сферу. В ортогональных видах
  // учитываем только два видимых измерения (например, высота не влияет на вид сверху).
  useLayoutEffect(() => {
    currentView.current = view
    const controls = orbit.current!
    const factor = camera.zoom / fit.current
    const diameter = boundingRadius === undefined ? Math.hypot(x, y, z) : 2 * boundingRadius
    const w = view === 'side' ? z : view === 'top' || view === 'front' ? x : diameter
    const h = view === 'top' ? z : view === 'side' || view === 'front' ? y : diameter
    fit.current = Math.min(Math.max(1, width - 116) / w, Math.max(1, height - 60) / h)
    controls.minZoom = fit.current * 0.5
    controls.maxZoom = fit.current * 3
    camera.zoom = fit.current * factor
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, invalidate, x, y, z, width, height, view, boundingRadius])
  return null
}
