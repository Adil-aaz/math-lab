import {
  Box3,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { furnish } from './architecture'
import { approach, clamp, entrance, stations, walk, type Pose, type Station } from './navigation'

export type Controls = {
  dispose(): void
  go(station?: Station): void
  press(key: string): void
  release(key: string): void
  step(key: string): void
  stop(): void
}

export function enter(
  canvas: HTMLCanvasElement,
  labels: HTMLElement,
  pose: Pose,
  onNear: (station: Station | null) => void,
  open: (station: Station) => void,
  fail: () => void,
): Controls {
  const context = canvas.getContext('webgl2', {
    alpha: false,
    antialias: true,
    powerPreference: 'low-power',
  })
  if (!context) throw new Error('WebGL 2 недоступен')
  const renderer = new WebGLRenderer({ canvas, context })
  const scene = new Scene()
  const camera = new PerspectiveCamera(62, 1, 0.045, 82)
  const sun = new DirectionalLight(0xfff1da, 1.92)
  sun.position.set(6, 9, 4)
  const fill = new DirectionalLight(0xd8ebff, 1.13)
  fill.position.set(-3, 5, -4)
  scene.add(new HemisphereLight(0xfafbff, 0xc6d9f3, 1.98), sun, fill)
  const keys = new Set<string>()
  // Короткое касание должно сделать шаг даже между двумя кадрами.
  const taps = new Set<string>()
  let quality = 1
  let movingQuality = 1
  let previousFrame = 0
  const target = new Vector3()
  const ray = new Raycaster()
  const bounds = stations.map(
    ({ x, z }) =>
      new Box3(new Vector3(x - 1.06, 0.02, z - 1.06), new Vector3(x + 1.06, 3.08, z + 1.06)),
  )
  const buttons = Array.from(labels.querySelectorAll('a'))
  let near: Station | null = null
  let width = 1,
    height = 1,
    last = 0,
    frame = 0
  let drag: {
    id: number
    x: number
    y: number
    startX: number
    startY: number
    moved: boolean
  } | null = null

  function hit(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new Vector2(((clientX - rect.left) / width) * 2 - 1, 1 - ((clientY - rect.top) / height) * 2),
      camera,
    )
    let closest = Infinity,
      result: Station | undefined
    bounds.forEach((box, i) => {
      if (!ray.ray.intersectBox(box, target)) return
      const d = camera.position.distanceTo(target)
      if (d < closest) {
        closest = d
        result = stations[i]
      }
    })
    return result
  }

  function signs() {
    // Ближняя подпись имеет приоритет. На узком экране остальные доступны через список.
    const visible: { x: number; y: number }[] = []
    const gap = width < 1110 ? 136 : 162
    let next: Station | null = null
    const sorted = stations
      .map((station, i) => {
        const dx = station.x - pose.x,
          dz = station.z - pose.z
        const distance = Math.hypot(dx, dz)
        const ahead = (-dx * Math.sin(pose.yaw) - dz * Math.cos(pose.yaw)) / distance
        return { station, distance, ahead, button: buttons[i]! }
      })
      .sort((a, b) => a.distance - b.distance)
    for (const { station, distance, ahead, button } of sorted) {
      if (!next && distance < 4.25 && ahead > 0.8 && Math.abs(pose.pitch) < 0.78) next = station
      target.set(station.x, -0.17, station.z).project(camera)
      const x = Math.round(((1 + target.x) * width) / 2),
        y = Math.round(((1 - target.y) * height) / 2)
      button.hidden =
        station === next ||
        target.z > 1 ||
        target.z < 0 ||
        x < gap / 2 ||
        x > width - gap / 2 ||
        y < 85 ||
        y > height - 76 ||
        visible.some((p) => Math.abs(p.x - x) < gap && Math.abs(p.y - y) < 50)
      if (!button.hidden) {
        visible.push({ x, y })
        button.style.transform = 'translate(' + x + 'px,' + y + 'px) translateX(-50%)'
      }
    }
    if (near !== next) {
      near = next
      onNear(next)
    }
  }

  function render() {
    camera.position.set(pose.x, 2.03, pose.z)
    camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ')
    renderer.render(scene, camera)
    signs()
  }
  function tick(now: number) {
    frame = 0
    const dt = last ? clamp((now - last) / 1000, 0, 0.08) : 1 / 16
    last = now
    const held = (code: string) => Number(keys.has(code) || taps.has(code))
    pose.yaw += (held('ArrowLeft') - held('ArrowRight')) * dt * 1.65
    pose.pitch = clamp(pose.pitch + (held('ArrowUp') - held('ArrowDown')) * dt * 1.28, -1.18, 1.18)
    walk(pose, held('KeyD') - held('KeyA'), held('KeyW') - held('KeyS'), dt)
    taps.clear()
    try {
      // На медленной графике снижаем разрешение только на время движения.
      const moving = keys.size > 0 || drag?.moved
      if (moving && previousFrame && now - previousFrame > 49)
        movingQuality = Math.max(Math.min(0.5, quality), movingQuality * 0.76)
      previousFrame = moving ? now : 0
      const ratio = moving ? movingQuality : quality
      if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio)
      render()
    } catch {
      fail()
      return
    }
    if (keys.size) request()
    else last = 0
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(tick)
  }
  function resize() {
    width = Math.max(1, canvas.clientWidth)
    height = Math.max(1, canvas.clientHeight)
    camera.aspect = width / height
    camera.fov = clamp((2 * Math.atan(1.18 / camera.aspect) * 180) / Math.PI, 48, 78)
    camera.updateProjectionMatrix()
    quality = Math.min(devicePixelRatio, 1.5, Math.sqrt(2100000 / (width * height)))
    movingQuality = quality
    renderer.setPixelRatio(quality)
    renderer.setSize(width, height, false)
    request()
  }
  function press(key: string) {
    taps.add(key)
    keys.add(key)
    request()
  }
  function release(key: string) {
    keys.delete(key)
  }
  function stop() {
    if (keys.size || drag?.moved) request()
    keys.clear()
    taps.clear()
    last = 0
    drag = null
  }
  function down(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return
    if (e.code === 'KeyE' && near && !e.repeat) {
      open(near)
      return
    }
    if (
      !['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(
        e.code,
      )
    )
      return
    e.preventDefault()
    if (!e.repeat) press(e.code)
  }
  function start(e: PointerEvent) {
    if (drag || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    }
  }
  function move(e: PointerEvent) {
    if (!drag) {
      if (e.pointerType === 'mouse') canvas.toggleAttribute('data-hit', !!hit(e.clientX, e.clientY))
      return
    }
    if (drag.id !== e.pointerId) return
    if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 5) return
    drag.moved = true
    const gain = 2.45 / Math.max(390, Math.min(width, height))
    pose.yaw -= (e.clientX - drag.x) * gain
    pose.pitch = clamp(pose.pitch - (e.clientY - drag.y) * gain, -1.18, 1.18)
    drag.x = e.clientX
    drag.y = e.clientY
    request()
  }
  function end(e: PointerEvent) {
    if (drag?.id !== e.pointerId) return
    if (!drag.moved) {
      const station = hit(e.clientX, e.clientY)
      if (station) open(station)
    }
    if (drag.moved) request()
    drag = null
  }
  const events = new AbortController()
  const options = { signal: events.signal }
  const observer = new ResizeObserver(resize)
  function dispose() {
    events.abort()
    observer.disconnect()
    cancelAnimationFrame(frame)
    scene.traverse((obj) => {
      if (!(obj instanceof Mesh)) return
      obj.geometry.dispose()
      obj.material.map?.dispose()
      obj.material.dispose()
    })
    renderer.dispose()
    if (!context!.isContextLost()) renderer.forceContextLoss()
  }
  try {
    furnish(scene)
    canvas.addEventListener('webglcontextlost', fail, options)
    canvas.addEventListener('pointerdown', start, options)
    canvas.addEventListener('pointermove', move, options)
    canvas.addEventListener('pointerup', end, options)
    canvas.addEventListener(
      'lostpointercapture',
      (e) => {
        if (drag?.id === e.pointerId) {
          drag = null
          request()
        }
      },
      options,
    )
    window.addEventListener('keydown', down, options)
    window.addEventListener('keyup', (e) => release(e.code), options)
    window.addEventListener('blur', stop, options)
    document.addEventListener('visibilitychange', stop, options)
    observer.observe(canvas)
    resize()
  } catch (error) {
    dispose()
    throw error
  }
  return {
    dispose,
    press,
    release,
    stop,
    go(station) {
      stop()
      Object.assign(pose, station ? approach(station) : entrance)
      request()
    },
    step(key) {
      taps.add(key)
      request()
    },
  }
}
