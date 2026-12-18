import {
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhongMaterial,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  CatmullRomCurve3,
  Vector3,
} from 'three'
import { world, origin } from '../laboratory/core/coordinates'
import { cuboid } from '../laboratory/experiments/cuboid/geometry'
import { initial as dimensions } from '../laboratory/experiments/cuboid/mathematics'
import { geometry as pyramid } from '../laboratory/experiments/volume/geometry'
import { measure as volume, initial as solid } from '../laboratory/experiments/volume/mathematics'
import { section } from '../laboratory/experiments/axial/geometry'
import { measure as axial, initial as cone } from '../laboratory/experiments/axial/mathematics'
import { arc } from '../laboratory/experiments/vectors/geometry'
import { measure as vectors, initial as pair } from '../laboratory/experiments/vectors/mathematics'
import { geometry as reflection } from '../laboratory/experiments/transform/geometry'
import { transform, initial as mirror } from '../laboratory/experiments/transform/mathematics'
import type { Point } from '../laboratory/types'
import type { Station } from './navigation'

function glass(color: string, opacity: number) {
  return new MeshPhongMaterial({
    color,
    opacity,
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
    shininess: 45,
  })
}

function face(points: Point[]) {
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(points.flat(), 3))
  geo.setIndex(points.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3])
  geo.computeVertexNormals()
  return geo
}

// Размеры моделей меняются только общим масштабом. Рёбра и сечения берём из самих опытов.
export function exhibit({ id, color }: Station) {
  const mount = new Group(),
    model = new Group()
  mount.add(model)
  const edge = new MeshPhongMaterial({ color, shininess: 62 })
  const gold = new MeshPhongMaterial({ color: '#ff9a12' })
  const cyan = new MeshPhongMaterial({ color: '#0ca9d1' })
  const white = new MeshBasicMaterial({ color: '#f9ffff' })
  const up = new Vector3(0, 1, 0)
  function node(p: Point, r: number, material = edge) {
    const mesh = new Mesh(new SphereGeometry(r, 16, 12), material)
    mesh.position.set(...p)
    model.add(mesh)
  }
  function line(
    a: Point,
    b: Point,
    r: number,
    material: MeshPhongMaterial | MeshBasicMaterial = edge,
    arrow = false,
  ) {
    const v = new Vector3(...b).sub(new Vector3(...a))
    const length = v.length()
    v.normalize()
    const tip = arrow ? r * 5.5 : 0
    const shaft = new Mesh(new CylinderGeometry(r, r, length - tip, 10), material)
    shaft.position.set(...a).addScaledVector(v, (length - tip) / 2)
    shaft.quaternion.setFromUnitVectors(up, v)
    model.add(shaft)
    if (arrow) {
      const head = new Mesh(new ConeGeometry(r * 2.65, tip, 18), material)
      head.position.set(...b).addScaledVector(v, -tip / 2)
      head.quaternion.copy(shaft.quaternion)
      model.add(head)
    }
  }
  if (id === 'diagonal') {
    const { edges, diagonal, center } = cuboid(dimensions)
    const { a, b, h } = dimensions
    const body = new Mesh(new BoxGeometry(a, h, b), glass('#228dff', 0.26))
    body.position.set(...center)
    model.add(body)
    for (const [p, q] of edges) line(p, q, 0.069)
    line(...diagonal, 0.12, gold)
    diagonal.forEach((p) => node(p, 0.21, gold))
    model.position.set(...center).multiplyScalar(-1)
    mount.scale.setScalar(0.32)
    mount.rotation.set(0.21, -0.34, 0, 'YXZ')
    model.position.y += 6.65
  }
  if (id === 'volume') {
    const shape = pyramid(volume(solid))
    for (const { vertices, opacity } of shape.faces)
      model.add(
        new Mesh(
          face(vertices),
          glass(
            vertices.includes(shape.apex) || vertices === shape.cut ? '#ffad12' : '#ff7914',
            opacity * 2.1,
          ),
        ),
      )
    for (const { segment, width } of shape.edges)
      line(...segment, width * 0.085, width > 2 ? gold : edge)
    node(shape.apex, 0.19, gold)
    model.scale.setScalar(0.26)
    model.rotation.set(0.21, 0.48, 0, 'YXZ')
    model.position.y = 2.26
  }
  if (id === 'section') {
    const m = axial(cone)
    const cut = section(m, 28)
    model.add(new Mesh(new ConeGeometry(m.r, m.h, 48), glass('#00c9ae', 0.27)))
    model.add(new Mesh(face(cut.outline), glass('#23ebbc', 0.54)))
    const circle = new Mesh(new TorusGeometry(m.r, 0.073, 10, 64), edge)
    circle.rotation.x = Math.PI / 2
    circle.position.y = -m.h / 2
    model.add(circle)
    for (const { segment } of cut.strokes) line(...segment, 0.054)
    line(cut.base, cut.top, 0.071, gold)
    node(cut.top, 0.12, gold)
    model.scale.setScalar(0.419)
    model.rotation.x = 0.22
    model.position.y = 2.1
  }
  if (id === 'dot3') {
    const m = vectors(pair)
    const axis = new MeshPhongMaterial({ color: '#4d6686' })
    for (const v of [
      [3, 0, 0],
      [0, 4.4, 0],
      [0, 0, 3],
    ] as Point[]) {
      line([-0.45 * v[0], -0.15 * v[1], -0.45 * v[2]], v, 0.044, axis, true)
    }
    line(origin, world(pair.u), 0.127, edge, true)
    line(origin, world(pair.v), 0.127, cyan, true)
    const path = arc(m).map((p) => new Vector3(...p))
    model.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(path), 24, 0.066, 8, false), gold))
    node(origin, 0.2)
    model.rotation.set(0.16, -0.78, 0, 'YXZ')
    model.scale.setScalar(0.455)
    model.position.y = 1.34
  }
  if (id === 'move3') {
    const plane = reflection(transform({ ...mirror, a: [3, 0, 0], plane: 'Oyz' }))
    model.add(new Mesh(face(plane.corners), glass('#387ce5', 0.43)))
    plane.grid.forEach(([a, b]) => line(a, b, 0.021, white))
    plane.corners.forEach((p, i) => line(p, plane.corners[(i + 1) % 4]!, 0.047, cyan))
    const [a, b] = plane.bisected!
    line(a, b, 0.054)
    node(a, 0.86)
    node(b, 0.86, cyan)
    node(origin, 0.15, gold)
    model.scale.setScalar(0.28)
    model.rotation.set(0.12, -0.55, 0, 'YXZ')
    model.position.y = 2.11
  }
  return mount
}
