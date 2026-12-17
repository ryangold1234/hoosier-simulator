import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three/webgpu'
import { box, m, material, rail, type Point } from './builder'
import { lettering } from './lettering'
import { level } from './site'
import { railStart, railEnd, railY, railZ, crossings, trainState, carCount, trainSpacing } from './quadSite'

const yawAt = (x: number) => -Math.atan((railZ(x + 2) - railZ(x - 2)) / 4)
const steel = material(0x585655, '', 0.49, 0.65)
const gravel = material(0x756d68, 'concrete'),
  tie = material(0x4c392f)
const point = (x: number, offset: number, h: number): Point => [x, railY(x) + h, railZ(x) + offset]
function track(root: T.Group) {
  const print = lettering()
  for (let x = railStart; x < railEnd; x += 4) {
    const middle = x + 2,
      theta = yawAt(middle)
    const over = crossings.some((u) => Math.abs(u - middle) < 15)
    for (const s of [-1, 1]) {
      rail(steel, point(x, s * 0.734, 0.146), point(x + 4, s * 0.734, 0.146), 0.096, 0.096, 4)
      if (over) {
        rail(m.iron, point(x, s * 2.31, -0.36), point(x + 4, s * 2.31, -0.36), 0.55, 0.55, 4)
        rail(steel, point(x, s * 2.39, 1.18), point(x + 4, s * 2.39, 1.18), 0.05)
        rail(steel, point(x, s * 2.39, -0.16), point(x, s * 2.39, 1.18), 0.05)
      }
    }
    const lift = railY(x + 4) - railY(x)
    box(
      over ? m.iron : gravel,
      ...point(middle, 0, -0.38),
      4.14,
      0.66 + Math.abs(lift) * 0.25,
      over ? 4.85 : 4.15,
      0,
      1,
      theta,
    )
    for (let i = 0; i < 5; i++) {
      const u = x + i * 0.8
      box(tie, ...point(u, 0, 0.024), 0.25, 0.15, 2.74, 0, 1, theta)
    }
  }
  for (const cx of crossings) {
    const theta = yawAt(cx)
    for (const s of [-1, 1]) {
      const x = cx + s * 12.4
      box(m.cast, ...point(x, 0, -5.41), 3.35, 9.5, 6.4, 0, 1, theta)
      box(m.rough, ...point(x, 0, -1.07), 3.7, 0.56, 6.68, 0, 1, theta)
      for (let j = -5; j <= 5; j++)
        box(steel, ...point(cx + j * 1.83, 2.68 * s, -0.38), 0.09, 0.86, 0.19, 0, 1, theta)
      print(
        'INDIANA  RAIL  ROAD',
        ...point(cx, 2.94 * s, -0.39),
        9.1,
        0.62,
        theta + (s < 0 ? Math.PI : 0),
        '#232327',
        '#e3daba',
      )
    }
  }
  // Flush crossing planks with flange gaps on Woodlawn.
  for (const off of [-1.45, 0, 1.45]) box(m.cast, ...point(260, off, 0.102), 18, 0.21, 1.18, 0, 1, yawAt(260))
  const signals = [new T.MeshBasicMaterial({ color: 0x380403 }), new T.MeshBasicMaterial({ color: 0x380403 })]
  for (const s of [-1, 1]) {
    const x = 260 + s * 7,
      z = railZ(x) + s * 5.7,
      h = level(x, z)
    rail(steel, [x, h, z], [x, h + 4.5, z], 0.083)
    for (const j of [-1, 1]) {
      const u = x + j * 0.39
      rail(m.iron, [u, h + 3, z - 0.11], [u, h + 3, z + 0.11], 0.29, 0.29, 16)
      const red = new T.Mesh(new T.CircleGeometry(0.187, 16), signals[j > 0 ? 0 : 1])
      red.position.set(u, h + 3, z + s * 0.13)
      red.rotation.y = s < 0 ? Math.PI : 0
      root.add(red)
      rail(m.white, [x - 0.74, h + 4 + j * 0.38, z], [x + 0.74, h + 4 - j * 0.38, z], 0.117, 0.117, 4)
    }
    print('RAILROAD CROSSING', x, h + 2.42, z + s * 0.11, 1.9, 0.31, s < 0 ? Math.PI : 0, '#ede7df', '#261f1d')
    for (const u of [280, 484, 626, 684, 892, 986]) {
      const v = railZ(u) + s * 4.3,
        b = level(u, v)
      box(steel, u, b + 1, v, 0.06, 2, 0.06)
      print('NO TRESPASSING', u, b + 1.7, v + s * 0.042, 1.68, 0.36, s < 0 ? Math.PI : 0)
    }
  }
  return signals
}

export function freight(root: T.Group) {
  const lights = track(root)
  const frame = new T.MeshStandardMaterial({ color: 0x222225 })
  const stripe = new T.MeshStandardMaterial({ color: 0xf5e7ca })
  const colors = [0xbb2425, 0x83452e, 0x426079, 0xb69959, 0x766f61].map(
    (color) => new T.MeshStandardMaterial({ color }),
  )
  const cube = new T.BoxGeometry()
  const wheel = new T.CylinderGeometry(0.44, 0.44, 1.78, 12).rotateX(Math.PI / 2)
  const cars = Array.from({ length: carCount }, (_, i) => {
    const car = new T.Group()
    const body = i ? colors[1 + (i % 4)] : colors[0]
    function part(mat: T.Material, x: number, y: number, z: number, w: number, h: number, d: number) {
      const mesh = new T.Mesh(cube, mat)
      mesh.position.set(x, y, z)
      mesh.scale.set(w, h, d)
      car.add(mesh)
    }
    part(frame, 0, 1, 0, 14.9, 0.38, 2.65)
    for (const x of [-5.38, -3.89, 3.89, 5.38]) {
      const axle = new T.Mesh(wheel, frame)
      axle.position.set(x, 0.45, 0)
      car.add(axle)
    }
    if (!i) {
      part(body, -1, 2.53, 0, 11.7, 2.74, 2.47)
      part(body, 4.3, 3.04, 0, 3.22, 3.79, 3.02)
      part(frame, 4.35, 4.02, 0, 3.25, 0.87, 3.08)
      part(body, 6.25, 2, 0, 1.71, 1.77, 2.78)
      part(stripe, 0, 1.55, 0, 14.11, 0.28, 3.04)
      part(new T.MeshBasicMaterial({ color: 0xffefb2 }), 5.96, 4.65, 0, 0.1, 0.24, 0.56)
    } else {
      part(body, 0, 2.9, 0, 13.94, 3.49, 2.99)
      part(frame, 0, 4.68, 0, 14.05, 0.14, 3.07)
      for (let j = -6; j <= 6; j++) part(body, j, 2.9, 0, 0.105, 3.53, 3.14)
      part(frame, 0, 2.87, 0, 3.56, 3.23, 3.13)
      part(body, 0, 2.87, 0, 3.38, 3.08, 3.18)
    }
    // Batch rigid parts by finish so the train costs only a few draws per car.
    const batches = new Map<T.Material, T.BufferGeometry[]>()
    for (const child of car.children) {
      if (!(child instanceof T.Mesh)) continue
      child.updateMatrix()
      const parts = batches.get(child.material) ?? []
      parts.push(child.geometry.clone().applyMatrix4(child.matrix))
      batches.set(child.material, parts)
    }
    car.clear()
    for (const [mat, parts] of batches) car.add(new T.Mesh(mergeGeometries(parts), mat))
    car.name = i ? 'INRD freight ' + i : 'INRD locomotive'
    root.add(car)
    return car
  })
  let seconds = 0
  return (dt: number) => {
    seconds += dt
    const { x, warning, flash } = trainState(seconds)
    cars.forEach((car, i) => {
      const u = x - i * trainSpacing
      car.visible = u >= railStart + 7 && u <= railEnd - 7
      car.position.set(...point(u, 0, 0.24))
      car.rotation.set(0, yawAt(u), Math.atan2(railY(u + 5) - railY(u - 5), 10.14), 'YXZ')
    })
    lights.forEach((light, i) => light.color.set(warning && i === flash ? 0xff1705 : 0x380403))
  }
}
