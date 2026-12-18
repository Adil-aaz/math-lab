import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { facing, number, stations } from './navigation'
import { exhibit } from './exhibits'

type Paint = CanvasRenderingContext2D
const tau = Math.PI * 2

function print(width: number, height: number, paint: (c: Paint) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')!
  paint(c)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = paint === floor ? 4 : 1
  return new MeshBasicMaterial({ map })
}

function gradient(c: Paint, h: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, 0, 0, h)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

// Лёгкая панорама за остеклением. Один цилиндр оставляет глубину при движении вдоль окон.
function skyline(c: Paint) {
  let seed = 12
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  c.fillStyle = gradient(c, 530, '#77b5e2', '#bcdffa', '#fcfdf6')
  c.fillRect(0, 0, 2048, 1024)
  for (let i = 0; i < 6; i++) {
    const ridge = c.createLinearGradient(0, 320 + i * 31, 0, 450 + i * 31)
    ridge.addColorStop(0, ['#dceaf5', '#c9e1f0', '#a0c3dc', '#77a2bf', '#638aa2', '#406d7d'][i]!)
    ridge.addColorStop(1, '#e3f1f5')
    c.fillStyle = ridge
    c.beginPath()
    c.moveTo(0, 1024)
    for (let x = 0; x <= 2048; x++) {
      const a = (tau * x) / 2048
      const y =
        368 +
        i * 31 +
        Math.sin(a * 9 + i * 12) * 31 +
        Math.sin(a * 23 + i * 3) * 13 +
        Math.cos(a * 51 + i * 5) * 6
      const peak = y - random() * (i + 2)
      c.lineTo(x, peak)
      if (i === 5 && random() > 0.68) {
        c.lineTo(x + 0.4, peak - random() * 9)
        c.lineTo(x + 0.85, peak)
      }
    }
    c.lineTo(2048, 1024)
    c.fill()
  }
  c.fillStyle = gradient(c, 1024, '#367ca5', '#b3dae8', '#9ebac4')
  c.fillRect(0, 547, 2048, 477)
  for (let i = 0; i < 800; i++) {
    c.fillStyle = '#ffffff89'
    c.fillRect(random() * 2048, 550 + random() * 170, random() * 26, 1)
  }
}

function logo(c: Paint) {
  c.fillStyle = gradient(c, 512, '#11263e', '#253f60', '#10233c')
  c.fillRect(0, 0, 1024, 512)
  c.lineWidth = 1.4
  for (let i = 0; i < 28; i++) {
    c.strokeStyle = '#75beef38'
    c.beginPath()
    c.moveTo(0, 115 + i * 12)
    c.bezierCurveTo(310, 460 + i * 3, 520, 420 - i * 6, 1024, 190 + i * 12)
    c.stroke()
  }
  c.save()
  c.translate(187, 59)
  c.scale(2.35, 2.35)
  for (const [color, d] of [
    ['#b2e7ff', 'M1 10 18 0 35 10 27 15 18 10 9 15Z'],
    ['#5c9eff', 'M1 13 9 17.7V28L18 33 26 28V18L35 13V32L18 40 1 31Z'],
    ['#ffffff', 'M18 13 24.7 17V25L18 29 11.3 25V17Z'],
  ] as const) {
    c.fillStyle = color
    c.fill(new Path2D(d))
  }
  c.restore()
  c.fillStyle = '#ffffff'
  c.font = 'bold 99px Arial'
  c.fillText('MATH', 300, 142)
  c.fillStyle = '#8ed7ff'
  c.fillText('LAB', 608, 142)
}

// Боковой свет, тени подиумов и разметка запекаются один раз в план пола.
function floor(c: Paint) {
  c.scale(100, 100)
  c.translate(10, 8)
  c.fillStyle = gradient(c, 10, '#b7c6d3', '#dbe4e9', '#aabccc')
  c.fillRect(-10, -8, 20, 18)
  for (let i = -7; i < 10; i += 3) {
    const sun = c.createLinearGradient(-1, 0, 10, 0)
    sun.addColorStop(0, '#fffdeb00')
    sun.addColorStop(1, '#fffdf0e0')
    c.fillStyle = sun
    c.beginPath()
    c.moveTo(-1, i + 5.5)
    c.lineTo(10, i)
    c.lineTo(10, i + 2.74)
    c.lineTo(-1, i + 8.24)
    c.fill()
  }
  // Рассеянные блики от потолочных светильников на матовом керамограните.
  c.save()
  c.scale(1, 1.65)
  for (const x of [-1.5, 1.5])
    for (const z of [-2.4, 0, 2.4, 4.8]) {
      disc(x, z, 1.54, ['#ffffff88', '#ffffff4a', '#ffffff00'])
    }
  c.restore()
  c.lineWidth = 0.012
  c.strokeStyle = '#5f768846'
  for (let x = -10; x < 10; x += 2) for (let z = -8; z < 10; z += 2) c.strokeRect(x, z, 2, 2)
  function disc(x: number, z: number, r: number, colors: string[]) {
    const g = c.createRadialGradient(x, z, 0, x, z, r)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    c.fillStyle = g
    c.fillRect(x - r, z - r, 2 * r, 2 * r)
  }
  for (const s of stations) {
    c.save()
    c.translate(s.x, s.z)
    c.rotate(-facing(s))
    c.beginPath()
    c.arc(0, 0, 1.65, 0, tau)
    c.strokeStyle = '#647f9e94'
    c.lineWidth = 0.018
    c.stroke()
    c.beginPath()
    c.arc(0, 0, 1.65, 1.13, 2.01)
    c.strokeStyle = s.color
    c.lineWidth = 0.065
    c.stroke()
    c.fillStyle = s.color
    for (let i = 0; i < 3; i++) c.fillRect(-0.14 + 0.12 * i, 1.8, 0.038, 0.11)
    c.restore()
    c.save()
    c.translate(s.x - 0.54, s.z + 0.2)
    c.rotate(-0.35)
    c.scale(1.44, 1)
    disc(0, 0, 2.05, ['#203655ce', '#25446672', '#25446600'])
    c.restore()
    disc(s.x, s.z, 1.55, ['#0c203ecd', '#132a49ed', '#142b4b00'])
  }
  for (const [x, z, dx, dz] of [
    [-10, 0, 1, 0],
    [10, 0, -1, 0],
    [0, -8, 0, 1],
    [0, 10, 0, -1],
  ] as const) {
    const g = c.createLinearGradient(x, z, x + dx * 1.6, z + dz * 1.6)
    g.addColorStop(0, '#24394ead')
    g.addColorStop(0.32, '#31486333')
    g.addColorStop(1, '#44576a00')
    c.fillStyle = g
    c.fillRect(-10, -8, 20, 18)
  }
}

// Неподвижные непрозрачные детали собираются в один буфер с цветами вершин.
function batch(group: Group) {
  const parts: BufferGeometry[] = []
  group.updateMatrixWorld()
  group.traverse((obj) => {
    if (!(obj instanceof Mesh)) return
    const geo: BufferGeometry = obj.geometry
    geo.applyMatrix4(obj.matrixWorld)
    const colors: number[] = []
    const pos = geo.getAttribute('position')
    const color: Color = obj.material.color
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)
      const light = 0.62 + 0.38 * Math.min(1, Math.max(y, 0) / 1.15)
      colors.push(color.r * light, color.g * light, color.b * light)
    }
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    parts.push(geo)
    obj.material.dispose()
  })
  const merged = mergeGeometries(parts)
  parts.forEach((part) => part.dispose())
  return new Mesh(merged, new MeshLambertMaterial({ vertexColors: true }))
}

export function furnish(scene: Scene) {
  const structure = new Group()
  const ink = '#263950',
    steel = '#688197',
    wall = '#eff3fa',
    white = '#ffffff'
  function box(
    parent: Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
  ) {
    const mesh = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color }))
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  function panel(x: number, y: number, z: number, w: number, h: number, mat: MeshBasicMaterial) {
    const mesh = new Mesh(new PlaneGeometry(w, h), mat)
    mesh.position.set(x, y, z)
    scene.add(mesh)
    return mesh
  }
  const sky = new Mesh(new CylinderGeometry(42, 42, 48, 72, 1, true), print(2048, 1024, skyline))
  sky.material.side = DoubleSide
  sky.renderOrder = 2
  sky.position.y = 1.6
  scene.add(sky)
  panel(0, 0, 1, 20, 18, print(2000, 1800, floor)).rotation.x = -Math.PI / 2
  box(structure, 0, 6.18, 1, 20, 0.36, 18, '#c1cfdd')
  for (let x = -9; x <= 9; x += 3) {
    box(structure, x, 5.82, 1, 0.24, 0.42, 18, wall)
    box(structure, x, 5.6, 1, 0.12, 0.04, 18, steel)
  }
  const glow = new MeshBasicMaterial({ color: '#ffffff' })
  for (let z = -6.5; z < 10; z += 3) {
    box(structure, 0, 5.91, z - 1.47, 20, 0.32, 0.14, wall)
    for (const x of [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]) {
      box(structure, x, 5.96, z, 2.65, 0.11, 2.7, '#e1e9ef')
      if (Math.abs(x) < 2 || Math.abs(x) > 6) {
        const w = Math.abs(x) < 2 ? 2.12 : 0.22
        box(structure, x, 5.87, z, w + 0.15, 0.12, 2.42, steel)
        panel(x, 5.8, z, w, 2.27, glow).rotation.x = Math.PI / 2
      }
    }
  }
  for (const side of [-1, 1]) {
    const back = side === 1 ? -8 : 10
    // Панорамные окна, ригели и деревянные ламели у центральной стены.
    for (const y of [0.45, 4.93, 5.6]) {
      box(structure, 0, y, back, 20, 0.14, 0.29, ink)
      box(structure, 10 * side, y, 1, 0.3, 0.14, 18, ink)
    }
    for (const x of [-9.94, -8.45, -6.95, -5.45, -3.95, 3.95, 5.45, 6.95, 8.45, 9.94])
      box(structure, x, 3, back, 0.095, 6, 0.25, ink)
    for (let z = -8; z <= 10; z += 1.5) box(structure, side * 9.96, 3, z, 0.27, 6, 0.105, ink)
    for (const [y, h] of [
      [0.22, 0.45],
      [5.73, 0.54],
    ] as const) {
      box(structure, side * 10, y, 1, 0.55, h, 18, wall)
      box(structure, 0, y, back, 20, h, 0.54, wall)
    }
    box(structure, 0, 2.9, back, 8.1, 5.8, 0.38, ink)
    for (const direction of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        box(
          structure,
          direction * (2.9 + i * 0.131),
          2.98,
          back + side * 0.23,
          0.089,
          5.76,
          0.19,
          i % 3 ? '#d7a57b' : '#bd8455',
        )
      }
      box(structure, direction * 2.77, 2.92, back + side * 0.215, 0.055, 5.41, 0.12, '#d9fbff')
      box(structure, direction * 9.77, 2.98, back + side * 0.22, 0.51, 5.96, 0.56, wall)
    }
    panel(0, 3.79, back + side * 0.206, 5.44, 2.72, print(1024, 512, logo)).rotation.y =
      side === 1 ? 0 : Math.PI
    box(structure, 0, 1.24, back + side * 0.23, 5.44, 2.4, 0.1, ink)
    for (let i = -4; i <= 4; i++)
      box(structure, i * 0.59, 1.24, back + side * 0.29, 0.012, 2.4, 0.01, steel)
  }
  stations.forEach((s, i) => {
    const base = new Group()
    base.position.set(s.x, 0, s.z)
    base.rotation.y = facing(s)
    structure.add(base)
    function drum(top: number, bottom: number, y: number, h: number, color: string) {
      const mesh = new Mesh(
        new CylinderGeometry(top, bottom, h, 64),
        new MeshBasicMaterial({ color }),
      )
      mesh.position.y = y
      base.add(mesh)
    }
    drum(1.19, 1.24, 0.07, 0.14, ink)
    drum(1.13, 1.13, 0.18, 0.08, steel)
    drum(1.06, 1.15, 0.44, 0.46, wall)
    drum(1.11, 1.11, 0.68, 0.055, s.color)
    drum(1.14, 1.09, 0.75, 0.09, ink)
    drum(1.14, 1.14, 0.817, 0.045, white)
    drum(1.05, 1.05, 0.845, 0.018, '#20334b')
    const light = new Mesh(
      new CylinderGeometry(0.91, 0.91, 0.012, 64),
      print(256, 256, (c) => {
        const wash = c.createRadialGradient(128, 128, 12, 128, 128, 132)
        wash.addColorStop(0, '#ecfaff')
        wash.addColorStop(0.48, s.color)
        wash.addColorStop(1, '#102041')
        c.fillStyle = wash
        c.fillRect(0, 0, 256, 256)
        c.strokeStyle = '#ffffff66'
        c.lineWidth = 1.3
        for (let radius = 20; radius < 128; radius += 22) {
          c.beginPath()
          c.arc(128, 128, radius, 0, tau)
          c.stroke()
        }
      }),
    )
    light.position.copy(base.position)
    light.position.y = 0.86
    scene.add(light)
    const rim = new Mesh(
      new TorusGeometry(0.94, 0.024, 6, 64),
      new MeshBasicMaterial({ color: s.color }),
    )
    rim.rotation.x = Math.PI / 2
    rim.position.y = 0.86
    base.add(rim)
    for (let j = 0; j < 48; j++) {
      const angle = (j * tau) / 48
      box(
        base,
        1.09 * Math.sin(angle),
        0.457,
        1.09 * Math.cos(angle),
        0.014,
        0.32,
        0.04,
        '#a4b6c4',
      ).rotation.y = angle
    }
    const tag = panel(
      0,
      0.46,
      0,
      0.56,
      0.32,
      print(224, 128, (c) => {
        c.fillStyle = s.color
        c.fillRect(0, 0, 224, 128)
        c.font = 'bold 96px monospace'
        c.textAlign = 'center'
        c.fillStyle = white
        c.fillText(number(i), 112, 98)
      }),
    )
    tag.position.add(new Vector3(0, 0, 1.14).applyQuaternion(base.quaternion)).add(base.position)
    tag.rotation.y = base.rotation.y
    const sculpture = exhibit(s)
    sculpture.position.copy(base.position)
    sculpture.rotation.y += base.rotation.y
    scene.add(sculpture)
  })
  const shell = batch(structure)
  shell.renderOrder = -1
  scene.add(shell)
}
