import * as T from 'three/webgpu'
import { attribute, cameraPosition, mix, positionWorld, smoothstep, uniform, vec3, vec4, Discard, If, Fn } from 'three/tsl'
import { autumn, sunDirection } from './daylight'
import { inside, level, randomSource } from './site'
import type { MapData, Poly } from './world'

// The streamed city stops about 360 m out. Past that, draw every footprint
// as a plain massed block, every surveyed tree as a low crown and a coarse
// terrain sheet, in a separate pass behind the detailed scene. A few draw
// calls in total, no textures, no shadows, never raycast.
export const farReach = 1700
const near = uniform(330)

type Buffers = { position: number[]; color: number[]; index: number[] }
const buffers = (): Buffers => ({ position: [], color: [], index: [] })
// Fixed light from the southwest sky, baked into vertex colors. The shader
// only dims the whole layer for dusk and night.
const light = new T.Vector3(-0.45, 0.78, 0.43).normalize()
function shade(normal: T.Vector3) {
  return 0.6 + 0.4 * Math.max(0, normal.dot(light))
}
function push(b: Buffers, p: number[], c: number[], evergreen: number) {
  b.position.push(...p)
  b.color.push(c[0], c[1], c[2], evergreen)
}

function massing(data: MapData, at: (x: number, z: number) => Buffers) {
  const v = new T.Vector2(),
    normal = new T.Vector3()
  for (const b of data.buildings) {
    if (/^(stadium|roof|carport)$/.test(b.type)) continue
    const ring: T.Vector2[] = []
    for (const [x, z] of b.p) {
      const last = ring.at(-1)
      if (!last || Math.hypot(last.x - x, last.y - z) > 0.9) ring.push(new T.Vector2(x, z))
    }
    if (ring.length > 2 && ring[0].distanceTo(ring[ring.length - 1]) < 0.9) ring.pop()
    if (ring.length < 3) continue
    const out = at(ring[0].x, ring[0].y)
    let area = T.ShapeUtils.area(ring)
    if (Math.abs(area) < 25) continue
    if (area > 0) ring.reverse()
    area = Math.abs(area)
    // Pull the block 0.6 m inside the footprint so a detailed shell always
    // hides it where both are drawn.
    const centre = ring.reduce((a, p) => a.add(p), new T.Vector2()).divideScalar(ring.length)
    for (const p of ring) {
      v.subVectors(p, centre)
      const d = v.length()
      if (d > 1.2) p.addScaledVector(v, -0.6 / d)
    }
    const dwelling = /^(apartments|house|residential|detached|dormitory|terrace|semidetached_house)$/.test(b.type)
    const campus = !!b.code || b.type === 'university' || b.type === 'college' || b.source === 'iu'
    const levels = b.floors && b.floors > 0 ? Math.round(b.floors) : 0
    const height =
      b.h && b.h > 0 ? b.h
      : levels ? levels * (dwelling ? 3.12 : campus ? 3.94 : 3.53) + 0.48
      : area > 600 ? 13 : area > 210 ? 8.1 : 5.2
    const grounds = ring.map(p => level(p.x, p.y)).sort((a, b) => a - b)
    const base = grounds[0] - 1,
      top = grounds[grounds.length >> 1] + height
    const hash = Math.abs(Math.sin(ring[0].x * 12.9898 + ring[0].y * 78.233) * 43758.5453) % 1
    const wall = campus && !dwelling
      ? [0.68 + 0.05 * hash, 0.64 + 0.04 * hash, 0.56 + 0.03 * hash]
      : dwelling
        ? hash < 0.45 ? [0.79, 0.78, 0.74] : hash < 0.75 ? [0.66, 0.58, 0.47] : [0.55, 0.34, 0.28]
        : hash < 0.55 ? [0.58, 0.37, 0.3] : [0.7, 0.68, 0.64]
    const roof = dwelling || area < 220 ? [0.3, 0.29, 0.29] : [0.52, 0.52, 0.5]
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        c = ring[(i + 1) % ring.length]
      normal.set(c.y - a.y, 0, a.x - c.x).normalize()
      const s = shade(normal),
        tone = wall.map(x => x * s)
      const k = out.position.length / 3
      const foot = tone.map(x => x * 0.72)
      push(out, [a.x, base, a.y], foot, 0)
      push(out, [c.x, base, c.y], foot, 0)
      push(out, [c.x, top, c.y], tone, 0)
      push(out, [a.x, top, a.y], tone, 0)
      out.index.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
    const k = out.position.length / 3
    const lid = roof.map(x => x * shade(normal.set(0, 1, 0)))
    for (const p of ring) push(out, [p.x, top, p.y], lid, 0)
    for (const [a, b2, c] of T.ShapeUtils.triangulateShape(ring, [])) out.index.push(k + a, k + c, k + b2)
  }
}

function crowns(data: MapData, at: (x: number, z: number) => Buffers) {
  const random = randomSource(40417)
  const leafy = (x: number, z: number, height: number, width: number, conifer: boolean) => {
    const out = at(x, z)
    const g = level(x, z),
      k = out.position.length / 3
    const hue = random()
    const base = conifer ? [0.08, 0.16 + 0.03 * hue, 0.1] : [0.14 + 0.05 * hue, 0.24 + 0.04 * hue, 0.08]
    const low = base.map(x => x * 0.55),
      high = base.map(x => x * 1.12)
    const r = width / 2,
      bottom = g + (conifer ? 0.6 : height * 0.34),
      top = g + height
    // Two rings of five make a rounded crown, or a stepped cone for
    // conifers. Shading falls off from the lit top to the shaded skirt.
    const flag = conifer ? 0 : 1
    const rings = conifer
      ? [[0.18, 1], [0.55, 0.55]]
      : [[0.55, 1], [0.84, 0.72]]
    push(out, [x, top, z], high, flag)
    for (const [rise, scale] of rings)
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566 + hue * 2 + rise,
          wobble = 0.85 + 0.3 * random()
        const tone = base.map(c => c * (0.8 + 0.35 * rise) * (0.9 + 0.2 * Math.max(0, Math.cos(a - 2.4))))
        push(out, [x + r * scale * wobble * Math.cos(a), bottom + (top - bottom) * rise, z + r * scale * wobble * Math.sin(a)], tone, flag)
      }
    push(out, [x, bottom, z], low, flag)
    for (let i = 0; i < 5; i++) {
      const j = (i + 1) % 5
      const w0 = k + 1 + i, w1 = k + 1 + j, u0 = k + 6 + i, u1 = k + 6 + j
      out.index.push(k + 11, w1, w0)
      out.index.push(w0, w1, u1, w0, u1, u0)
      out.index.push(k, u0, u1)
    }
  }
  for (const [x, z, kind, dbh] of data.inventory || []) {
    const conifer = kind === 2
    const height = conifer ? Math.min(28, 2.5 + 0.7 * dbh) : kind === 1 ? Math.min(9.5, 2.6 + 0.36 * dbh) : Math.min(27, 3 + 0.62 * dbh)
    leafy(x, z, Math.max(3, height), height * (conifer ? 0.5 : kind === 1 ? 0.95 : 0.7), conifer)
  }
  const surveyed = new Set((data.inventory || []).map(([x, z]) => Math.floor(x / 112) + 128 * Math.floor(z / 112)))
  for (const [x, z] of data.trees)
    if (!surveyed.has(Math.floor(x / 112) + 128 * Math.floor(z / 112))) leafy(x, z, 11 + 5 * random(), 8 + 3 * random(), false)
  // Mapped woods: Dunn's Woods, the Arboretum and the wooded ravines.
  for (const wood of data.woods as Poly[]) {
    const xs = wood.map(p => p[0]),
      zs = wood.map(p => p[1])
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 13)
      for (let z = Math.min(...zs); z < Math.max(...zs); z += 13) {
        const u = x + 10 * random(),
          v = z + 10 * random()
        if (inside(u, v, wood)) leafy(u, v, 14 + 9 * random(), 11 + 5 * random(), random() < 0.08)
      }
  }
}

function terrain(data: MapData, out: Buffers) {
  const [west, north, east, south] = data.bounds
  const spacing = 40,
    pad = 900
  const cols = Math.ceil((east - west + 2 * pad) / spacing),
    rows = Math.ceil((south - north + 2 * pad) / spacing)
  const k0 = out.position.length / 3
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const x = west - pad + i * spacing,
        z = north - pad + j * spacing
      const t = Math.abs(Math.sin(x * 0.013 + z * 0.021)) * 0.06
      push(out, [x, level(Math.min(east, Math.max(west, x)), Math.min(south, Math.max(north, z))) - 0.9, z], [0.36 + t, 0.5 + t, 0.22], 1)
    }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const a = k0 + j * (cols + 1) + i
      out.index.push(a, a + cols + 1, a + 1, a + 1, a + cols + 1, a + cols + 2)
    }
}

// Streets as flat asphalt ribbons just above the coarse ground, so a road
// runs on into the distance instead of ending in a lawn.
const lanes: Record<string, number> = {
  trunk: 13, trunk_link: 8, primary: 12, primary_link: 8, secondary: 10, secondary_link: 8,
  tertiary: 9, residential: 7, unclassified: 7, service: 4.5,
}
function streets(data: MapData, at: (x: number, z: number) => Buffers) {
  const asphalt = [0.33, 0.33, 0.34]
  for (const road of data.roads) {
    const width = lanes[road.type]
    if (!width) continue
    for (let i = 1; i < road.p.length; i++) {
      const [ax, az] = road.p[i - 1],
        [bx, bz] = road.p[i]
      const len = Math.hypot(bx - ax, bz - az)
      if (len < 0.5) continue
      const nx = ((az - bz) / len) * width / 2,
        nz = ((bx - ax) / len) * width / 2
      const out = at(ax, az)
      const k = out.position.length / 3
      for (const [x, z] of [[ax + nx, az + nz], [ax - nx, az - nz], [bx - nx, bz - nz], [bx + nx, bz + nz]])
        push(out, [x, level(x, z) - 0.05, z], asphalt, 0)
      out.index.push(k, k + 2, k + 1, k, k + 3, k + 2)
    }
  }
}

export function farField(data: MapData, dome: T.Mesh) {
  // Nine regions so the far pass can skip whatever is behind the player.
  // The ground sheet is one more mesh that always draws.
  const [west, north, east, south] = data.bounds
  const ground = buffers(),
    parts = Array.from({ length: 9 }, buffers)
  const at = (x: number, z: number) =>
    parts[Math.min(2, Math.max(0, Math.floor(((x - west) / (east - west)) * 3))) +
      3 * Math.min(2, Math.max(0, Math.floor(((z - north) / (south - north)) * 3)))]
  terrain(data, ground)
  streets(data, at)
  massing(data, at)
  crowns(data, at)
  const material = new T.MeshBasicNodeMaterial({ fog: true, side: T.DoubleSide })
  const tone = attribute<'vec4'>('tone', 'vec4')
  const ochre = vec3(0.62, 0.36, 0.1)
  const day = smoothstep(-0.12, 0.3, sunDirection.y).mul(0.88).add(0.06)
  // Keep the detailed scene in charge up close, also through gaps between
  // nearby leaves and facades.
  material.colorNode = Fn(() => {
    If(positionWorld.sub(cameraPosition).length().lessThan(near), () => { Discard() })
    return vec4(mix(tone.rgb, ochre, autumn.mul(tone.a).mul(0.75)).mul(day), 1)
  })()
  const scene = new T.Scene()
  let triangles = 0
  for (const [i, out] of [ground, ...parts].entries()) {
    if (!out.index.length) continue
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(out.position, 3))
    g.setAttribute('tone', new T.Uint8BufferAttribute(out.color.map(c => Math.round(255 * Math.min(1, c))), 4, true))
    g.setIndex(out.position.length / 3 > 65535 ? new T.Uint32BufferAttribute(out.index, 1) : new T.Uint16BufferAttribute(out.index, 1))
    g.computeBoundingSphere()
    const mesh = new T.Mesh(g, material)
    mesh.name = i ? 'Far view · region ' + i : 'Far view · ground'
    mesh.frustumCulled = i > 0
    mesh.raycast = () => {}
    scene.add(mesh)
    triangles += out.index.length / 3
  }

  const sky = new T.Mesh(dome.geometry, dome.material)
  sky.name = 'Far view · sky'
  sky.frustumCulled = false
  sky.renderOrder = 999
  sky.scale.setScalar(farReach * 0.96)
  scene.add(sky)
  const view = new T.PerspectiveCamera()
  return {
    scene,
    triangles,
    // Draw the far layer and sky first, then the detailed scene on top of
    // it with only depth cleared. The full dome stays in the main scene for
    // reflection probes and is hidden during that second pass.
    draw(renderer: T.WebGPURenderer, main: T.Scene, camera: T.PerspectiveCamera, reach: number) {
      near.value = reach
      scene.fogNode = main.fogNode
      view.position.copy(camera.position)
      view.quaternion.copy(camera.quaternion)
      view.fov = camera.fov
      view.aspect = camera.aspect
      view.near = Math.max(1, reach * 0.6)
      view.far = farReach
      view.updateProjectionMatrix()
      view.updateMatrixWorld()
      sky.position.copy(camera.position)
      renderer.render(scene, view)
      const clear = renderer.autoClear,
        shown = dome.visible
      renderer.autoClear = false
      dome.visible = false
      renderer.clearDepth()
      renderer.render(main, camera)
      dome.visible = shown
      renderer.autoClear = clear
    },
  }
}
