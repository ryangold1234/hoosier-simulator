// North quad behind Hodge: the Conrad Prebys Career Services Center, the Fee
// Lane Garage (BL448), the Central Heating Plant (BL445), and the Indiana Rail
// Road between 11th Street and Law Lane with a freight train that passes now
// and then.
//
// Plans follow the IU GIS footprints already in campus.json. Heights and
// elevations come from the north quad context pack (Dec 2026) and online
// photos, so they are estimates until Ryan's January field photos:
//   Prebys   https://broadcast.iu.edu/images/prebys_career.jpg
//            https://kelley.iu.edu/programs/full-time-mba/admissions/meet-us/text-based-tour.html
//   Plant    https://construction.iu.edu/capital-projects/projects/img/iu-bloomington/central-heating-plant/exterior-central-heating-plant-cars-lot.jpg
//   Garage   IU building list: 6 levels, 223,279 sq ft, 709 N Fee Ln
// The track is the OpenStreetMap INRD Indianapolis Subdivision line (ways
// 75499438, 77661760 and their neighbours, read Dec 17 2026), projected the
// same way as campus.json (UTM 16N). OSM tags the Fee Lane span as a rail
// bridge over the road and Woodlawn as a gated level crossing.
import { line } from './northQuadSite'
import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { add, box, m, material, rail, type Mat, type Point } from './builder'
import { lettering } from './lettering'
import { level, randomSource } from './site'

const pi = Math.PI
const W = -pi / 2,
  N = pi,
  E = pi / 2,
  S = 0
const stone = m.stone,
  cast = m.cast
const zinc = material(0x8f979c, '', 0.48, 0.55)
const prism = material(0x6f8f8a, '', 0.1, 0.55)
prism.envMapIntensity = 1.3
const mullion = material(0xe9e7df, '', 0.55, 0.1)
const oak = material(0x7a4a2a, '', 0.62)
const lit = material(0xe7bc78, '', 0.31, 0.18)
lit.emissive.set(0x9d611b)
const plant = material(0xeeece6, '', 0.9)
const soot = material(0x2c2c2e, '', 0.66, 0.35)
const steel = material(0x5a5d60, '', 0.5, 0.7)
const louvre = material(0x9ea3a4, '', 0.5, 0.45)
const deckLight = material(0xfff1d6, '', 0.4)
deckLight.emissive.set(0xffe2b0)
const green = material(0x1e4636, '', 0.46, 0.55)
const crimson = material(0x8c1d26, '', 0.8)
const ballast = material(0x77726a, 'concrete', 1, 0, 0.9)
const tie = material(0x4b3b2f, '', 0.95)
const railSteel = material(0x7b7168, '', 0.38, 0.82)
const girder = material(0x3e3934, '', 0.62, 0.55)
const pane = m.pane
// Precast spandrels on the back of the garage, paler than poured concrete.
const precast = material(0xe4e2da, 'limestone', 0.95, 0, 0.2)

// A vertical face: u runs along the wall, v is depth toward the outside.
function face(x: number, z: number, a: number, y0: number) {
  const cs = Math.cos(a),
    sn = Math.sin(a)
  const p = (u: number, y: number, v: number): Point => [x + u * cs + v * sn, y0 + y, z - u * sn + v * cs]
  const b = (mat: Mat, u: number, y: number, v: number, w: number, h: number, d: number, tint = 1) =>
    box(mat, ...p(u, y, v), w, h, d, 0, tint, a, mat === stone ? 2.1 : 1.8)
  // Line from (u0, y0) to (u1, y1) drawn as a thin bar in the wall plane.
  const bar = (mat: Mat, u0: number, h0: number, u1: number, h1: number, v: number, w: number, d: number) =>
    add(
      new T.BoxGeometry(Math.hypot(u1 - u0, h1 - h0) + w, w, d).rotateZ(Math.atan2(h1 - h0, u1 - u0)).rotateY(a),
      mat,
      p((u0 + u1) / 2, (h0 + h1) / 2, v),
    )
  return { p, b, bar }
}

export const northQuadView = [650, -776, 140, 5] as const

// ---------------------------------------------------------------- Prebys ---
// Two tall floors over a ground level on the Fee Lane side. The west front
// is a projecting bay: a pointed glass window wall under a steep gable whose
// glazing carries a diamond lattice, between limestone wings. Entrance and
// turn direction follow Ryan's Fee Lane photos and walkthrough.
function prebys(print: ReturnType<typeof lettering>, root: T.Group) {
  const random = randomSource(452)
  const gy = 11.7,
    eave = 14,
    low = -3
  const slab = (x0: number, x1: number, z0: number, z1: number, h: number, mat = stone) => {
    box(mat, (x0 + x1) / 2, gy + (h + low) / 2, (z0 + z1) / 2, x1 - x0, h - low, z1 - z0, 0, 1, 0, 2.1)
    box(m.white, (x0 + x1) / 2, gy + h - 0.12, (z0 + z1) / 2, x1 - x0 + 0.24, 0.26, z1 - z0 + 0.24)
  }
  // Split the lower slab around the passage and foyer, keeping the roof continuous.
  slab(676.96, 720.18, -740.98, -731, eave)
  slab(676.96, 682, -731, -726, eave)
  slab(689, 720.18, -731, -721.23, eave)
  box(stone,685.5,gy+9.35,-728.5,7,9.3,5)
  {
    const f=face(676.96,-739.4,W,gy)
    for(const h of [2.3,7.15,11.55]){
      f.b(pane,0,h,.06,.92,2.1,.12)
      f.b(stone,0,h-1.14,.15,1.23,.16,.36)
    }
  }
  // North block, a little lower, stepping back from the plaza.
  slab(685.85, 717.14, -749, -740.98, eave - 1.6)
  slab(690.72, 717.14, -754.05, -748.9, eave - 1.6)

  // Punched windows in three tiers with stone sills and heads.
  const tiers = [
    [0.9, 3.3],
    [4.8, 8.6],
    [9.6, 12.6],
  ]
  function windows(f: ReturnType<typeof face>, w: number, n: number, top = eave, skip = -1) {
    const pitch = w / n
    for (let i = 0; i < n; i++) {
      if (i === skip) continue
      const u = (i - (n - 1) / 2) * pitch
      for (const [lo, hi] of tiers) {
        if (hi > top - 0.8) continue
        const ww = Math.min(1.9, pitch * 0.5)
        f.b(m.iron, u, (lo + hi) / 2, 0.02, ww + 0.1, hi - lo + 0.1, 0.08)
        f.b(random() < 0.06 ? lit : pane, u, (lo + hi) / 2, 0.05, ww - 0.05, hi - lo - 0.05, 0.04, 0.7 + random() * 0.5)
        f.b(mullion, u, (lo + hi) / 2, 0.08, 0.06, hi - lo, 0.05)
        f.b(stone, u, lo - 0.08, 0.12, ww + 0.3, 0.14, 0.26, 1.05)
      }
    }
    f.b(stone, 0, top - 1.1, 0.08, w, 0.22, 0.2, 1.08)
    f.b(stone, 0, 0.2, 0.1, w, 0.5, 0.24, 0.92)
  }
  windows(face(684.9, -721.23, S, gy), 11.2, 3)
  windows(face(720.18, -731.1, E, gy), 19.7, 5)
  windows(face(685.85, -745, W, gy), 8, 2, eave - 1.6)
  windows(face(703.9, -754.05, N, gy), 26.4, 6, eave - 1.6)
  windows(face(717.14, -747.5, E, gy), 13, 3, eave - 1.6)
  windows(face(688.3, -749, N, gy), 4.8, 1, eave - 1.6)

  // Facing east from Fee, the entrance is on the right (south). Keep the
  // corner pier free of the door swing. Hall depth and foyer are estimates.
  const floor = 12
  const wall = (mat: Mat, x0: number, x1: number, z0: number, z1: number, h0: number, h1: number) =>
    box(mat, (x0+x1)/2, floor+(h0+h1)/2, (z0+z1)/2, x1-x0, h1-h0, z1-z0)
  wall(stone,676.96,689,-726,-721.23,4.45,eave+0.14)
  wall(stone,676.96,677.97,-722.38,-721.23,-1,4.46)
  wall(stone,679.1,689,-722.1,-721.23,-1,4.46)
  wall(stone,679.1,679.34,-726,-725.12,0,4.46)
  wall(stone,679.1,679.34,-722.88,-722.1,0,4.46)
  wall(stone,679.1,679.34,-725.12,-722.88,3.52,4.46)
  wall(pane,679.19,679.25,-725.12,-722.88,2.85,3.52)
  wall(oak,679.12,679.32,-725.16,-722.84,2.79,2.89)
  wall(oak,679.12,679.32,-724.04,-723.96,2.84,3.52)
  for(const z of [-725.14,-722.86]) wall(oak,679.12,679.32,z-.06,z+.06,0,3.56)
  // Cream corridor with a left-hand opening through to the Prebys foyer.
  wall(m.paving,676.4,689,-731,-721.23,-.4,.055)
  wall(plant,679.34,689,-722.24,-722.1,0,4.46)
  wall(plant,688.8,689,-731,-722.1,0,4.46)
  wall(plant,679.34,689,-726,-722.1,3.94,4.46)
  wall(plant,682,689,-731,-726,3.94,4.46)
  for(const [a,b] of [[679.34,683],[685,689]]) {
    wall(plant,a,b,-726.12,-725.86,0,3.95)
    wall(oak,a,b,-725.87,-725.81,0,.13)
  }
  wall(plant,683,685,-726.12,-725.86,2.85,3.95)
  for(const x of [683,685]) wall(oak,x-.07,x+.07,-726.17,-725.8,0,2.89)
  wall(oak,682.93,685.07,-726.17,-725.8,2.78,2.92)
  print('PREBYS CAREER CENTER',684,floor+3.35,-725.79,2.74,.37,S,'#782033','#fffaed','bold 76px Georgia')
  wall(crimson,682,689,-731,-730.85,0,3.95)
  print('CONRAD PREBYS CENTER',685.5,floor+1.93,-730.81,4.1,.52,S,'#782033','#fffaed','bold 76px Georgia')
  for (const x of [678,681,684,687]) {
    const h = x < 679 ? 4.42 : 3.91
    wall(deckLight,x-.39,x+.39,-724.22,-723.78,h-.05,h+.04)
    if(x>682) wall(deckLight,x-.39,x+.39,-728.82,-728.38,h-.05,h+.04)
  }
  for (const z of [-724.7,-723.98,-722.5]) {
    box(m.iron,676.89,gy+7.58,z,.16,5.53,.52)
    box(prism,676.78,gy+7.58,z,.08,5.34,.42)
    for(const h of [6.6,9.65])box(mullion,676.71,gy+h,z,.12,.07,.5)
    box(mullion,676.9,gy+11.97,z,.23,3.17,.55)
    box(zinc,676.76,gy+11.97,z,.08,3.45,.05)
  }
  for(const h of [4.62,10.4]) box(stone,676.85,gy+h,-723.58,.38,.17,4.67)
  // Both glazed leaves fold toward the hall as the walker approaches from either side.
  const leaves = [-1,1].map(side=>{
    const hinge = new T.Group()
    hinge.name = 'Prebys entrance leaf'
    hinge.position.set(679.22,floor,-724+side*1.1)
    const part=(mat: Mat,y:number,z:number,w:number,h:number,d:number)=>{
      const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat)
      mesh.position.set(0,y,-side*z)
      hinge.add(mesh)
    }
    part(oak,1.42,.55,.09,2.78,1.09)
    part(pane,1.75,.55,.105,1.71,.79)
    part(m.brass,1.25,.99,.21,.62,.045)
    root.add(hinge)
    return hinge
  })

  // Projecting bay and its pointed glass wall.
  const bay = face(675.7, -731.9, W, gy)
  box(stone, 676.33, gy + (eave + low) / 2, -727.1, 1.3, eave - low, 2.7, 0, 1, 0, 2.1)
  box(stone, 676.33, gy + (eave + low) / 2, -736.65, 1.3, eave - low, 2.7, 0, 1, 0, 2.1)
  box(stone, 676.33, gy + 0.2, -731.9, 1.3, 1.2, 7, 0, 0.9)
  for (const k of [-1, 1]) {
    // Each half of the point is a glass plane angled out to the centre.
    const a = W + k * 0.43
    const f = face(675.1, -731.9 + k * 1.37, a, gy)
    f.b(prism, 0, 7.3, 0, 3.05, 12.6, 0.06)
    for (let j = -2; j <= 2; j++) f.b(mullion, j * 0.74, 7.3, 0.05, 0.08, 12.6, 0.12)
    for (const h of [4.4, 8.9]) {
      // Pale lattice spandrel at each floor line.
      f.b(mullion, 0, h, 0.06, 3.05, 0.9, 0.08)
      for (let j = 0; j < 6; j++) f.bar(stone, -1.5 + j * 0.5, h - 0.4, -1.5 + j * 0.5 + 0.5, h + 0.4, 0.11, 0.05, 0.05)
    }
  }
  for (const k of [-1, 1]) bay.b(stone, k * 4.8, eave / 2, 0.2, 0.9, eave + 1.6, 1.1, 1.04)
  bay.b(stone, 0, eave + 0.1, 0.15, 10.6, 0.5, 1.1, 1.08)
  // Steep gable: glass with a diamond lattice on the west end, metal roof
  // planes running back into the block, a stone east gable.
  const half = 6.15,
    rise = 7.4,
    deep = 15
  const tri = new T.Shape()
  tri.moveTo(-half, 0)
  tri.lineTo(0, rise)
  tri.lineTo(half, 0)
  tri.closePath()
  const gableAt = (x: number, mat: Mat, d: number) => {
    const g = new T.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false })
    g.translate(0, 0, -d / 2).rotateY(W)
    add(g, mat, [x, gy + eave + 0.35, -731.9], 1, 1.8)
  }
  gableAt(675.75, prism, 0.08)
  gableAt(675.7 + deep, stone, 0.4)
  const slope = Math.atan2(rise, half),
    run = Math.hypot(half, rise)
  for (const k of [-1, 1]) {
    const g = new T.BoxGeometry(deep, 0.22, run + 0.5).rotateX(k * slope)
    add(g, zinc, [675.7 + deep / 2, gy + eave + 0.35 + rise / 2, -731.9 + (k * half) / 2], 1, 2.4)
    // Standing seams across each roof plane.
    for (let j = 0; j < 9; j++) {
      const t = (j + 0.5) / 9
      const yy = gy + eave + 0.5 + rise * t,
        zz = -731.9 + k * half * (1 - t)
      box(mullion, 675.7 + deep / 2, yy, zz, deep, 0.04, 0.05, 0, 1, 0)
    }
  }
  const front = face(675.68, -731.9, W, gy + eave + 0.35)
  // Diamond lattice: diagonals parallel to the two roof edges, running from
  // the base of the triangle up to the opposite edge.
  for (let i = 1; i < 10; i++) {
    const u0 = -half + (i * 2 * half) / 10
    for (const dir of [-1, 1]) {
      const u1 = (u0 + dir * half) / 2
      front.bar(mullion, u0, 0, u1, (rise / half) * Math.abs(u1 - u0), -0.02, 0.07, 0.08)
    }
  }
  front.bar(stone, -half - 0.3, -0.1, 0, rise + 0.25, 0.05, 0.42, 0.6)
  front.bar(stone, half + 0.3, -0.1, 0, rise + 0.25, 0.05, 0.42, 0.6)

  // Plaza: low limestone wall with the carved name, green lampposts with
  // crimson banners along Fee Lane.
  const wy = level(669.5, -746.75)
  box(stone, 669.5, wy + 0.25, -746.75, 1.1, 1.3, 8.3, 0, 0.98)
  box(stone, 669.5, wy + 0.93, -746.75, 1.25, 0.12, 8.45, 0, 1.08)
  print('CONRAD PREBYS CENTER', 668.93, wy + 0.5, -746.75, 6.6, 0.42, W, '#d9d1c1', '#6c6457', '600 64px Georgia')
  for (const z of [-726.5, -737.3]) lamppost(671.5, z, W, false)
  lamppost(667.2, -752, W)
  return (camera?: T.Camera) => {
    if (!camera) return
    const d = Math.hypot(camera.position.x-679.22,camera.position.z+724)
    const t = Math.max(0,Math.min(1,(4.1-d)/2.4))
    leaves.forEach((hinge,i)=>hinge.rotation.y = (i ? -1 : 1)*t*t*(3-2*t)*pi/2)
  }
}

// Green IU lamppost with a crimson banner pair.
function lamppost(x: number, z: number, a: number, banners=true) {
  const y = level(x, z)
  rail(green, [x, y, z], [x, y + 4.6, z], 0.07, 0.07, 8)
  box(green, x, y + 0.35, z, 0.34, 0.7, 0.34)
  box(m.lamp, x, y + 4.9, z, 0.42, 0.55, 0.42)
  box(green, x, y + 5.22, z, 0.5, 0.1, 0.5)
  if (!banners) return
  const cs = Math.cos(a),
    sn = Math.sin(a)
  for (const k of [-1, 1]) {
    const bx = x + k * 0.38 * cs,
      bz = z - k * 0.38 * sn
    box(crimson, bx, y + 3.3, bz, 0.62, 1.5, 0.03, 0, 1, a + pi / 2)
    box(green, bx, y + 4.08, bz, 0.66, 0.04, 0.04, 0, 1, a + pi / 2)
  }
}

// ---------------------------------------------------------------- Garage ---
// Six open decks behind Godfrey. Limestone piers and stair towers on the Fee
// Lane front, plain concrete spandrels on the 11th Street and courtyard sides.
// The vehicle entrance is at the 11th and Fee corner.
function garage(print: ReturnType<typeof lettering>) {
  const random = randomSource(448)
  const x0 = 535.1,
    x1 = 639.8,
    zs = -701.2,
    zn = -739.9
  const floor0 = 10.3,
    step = 2.95,
    levels = 6
  const top = floor0 + step * (levels - 1)
  const cx = (x0 + x1) / 2,
    cz = (zs + zn) / 2
  // Footing down into the slope so no gap shows on the low west end.
  box(precast, cx, floor0 - 2.2, cz, x1 - x0, 4.6, zs - zn, 0, 0.86)
  for (let i = 1; i < levels; i++) {
    const y = floor0 + i * step
    box(precast, cx, y - 0.18, cz, x1 - x0 - 0.4, 0.36, zs - zn - 0.4, 0, 0.9)
    // Warm strip lights under each deck read as a lit garage at night.
    for (let k = 0; k < 4; k++)
      box(deckLight, cx, y - 0.4, zn + 5 + k * 9.6, x1 - x0 - 8, 0.05, 0.22)
  }
  // Interior column grid seen through the openings.
  for (let x = x0 + 8.7; x < x1 - 4; x += 8.7)
    for (const z of [zn + 12.9, zs - 12.9]) box(precast, x, (floor0 + top) / 2, z, 0.6, top - floor0, 0.6, 0, 0.9)
  // Perimeter: spandrels at every deck, piers between bays.
  const sides: [number, number, number, number, boolean][] = [
    // centre x, centre z, angle, length, limestone
    [x1, cz, E, zs - zn, true],
    [cx, zn, N, x1 - x0, false],
    [x0, cz, W, zs - zn, false],
    [(x0 + 591.4) / 2, zs, S, 591.4 - x0, false],
  ]
  // Centred between two piers (12 bays of 8.73 m on the north side).
  const gateX = 618, gap = 3.9
  for (const [x, z, a, len, lime] of sides) {
    const f = face(x, z, a, 0)
    const mat = lime ? stone : precast
    const bays = Math.round(len / 8.7),
      pitch = len / bays
    for (let i = 1; i < levels; i++) {
      const y = floor0 + i * step
      f.b(mat, 0, y + 0.42, 0.15, len, 1.08, 0.3, lime ? 1 : 0.92)
      if (lime) f.b(stone, 0, y + 0.98, 0.25, len + 0.2, 0.1, 0.42, 1.08)
    }
    f.b(mat, 0, top + 1.2, 0.15, len, 0.25, 0.32, 1.06)
    for (let j = 0; j <= bays; j++) {
      const u = -len / 2 + j * pitch
      f.b(mat, u, (floor0 + top + 1.3) / 2, 0.2, lime ? 0.95 : 0.6, top + 1.3 - floor0, lime ? 0.62 : 0.4, lime ? 0.97 : 0.9)
    }
    // Low plinth below the first deck, open at the 11th Street entrance.
    if (a !== N) f.b(mat, 0, floor0 + 0.9, 0.18, len, 1.2, 0.36, 0.88)
    else {
      const gu = cx - gateX,
        w0 = gu - gap + len / 2,
        w1 = len / 2 - gu - gap
      f.b(mat, -len / 2 + w0 / 2, floor0 + 0.9, 0.18, w0, 1.2, 0.36, 0.88)
      f.b(mat, len / 2 - w1 / 2, floor0 + 0.9, 0.18, w1, 1.2, 0.36, 0.88)
    }
  }
  // Stair and elevator towers: limestone at the Fee Lane corners, concrete
  // at the far west end. They rise a storey above the roof deck.
  const tower = (x: number, z: number, w: number, d: number, mat: Mat) => {
    const h = top + 4.2 - floor0 + 1
    box(mat, x, floor0 - 1 + h / 2, z, w, h, d, 0, 1, 0, 2.1)
    box(m.white, x, floor0 - 1 + h - 0.1, z, w + 0.25, 0.25, d + 0.25)
    const f = face(x + w / 2, z, E, 0)
    f.b(pane, 0, (floor0 + top + 3) / 2, 0.03, 1.1, top + 3 - floor0 - 1, 0.04)
    const g = face(x, z - d / 2, N, 0)
    g.b(pane, 0, (floor0 + top + 3) / 2, 0.03, 1.1, top + 3 - floor0 - 1, 0.04)
  }
  tower(634.9, -735, 9.6, 9.6, stone)
  tower(540.2, -735, 10, 9.6, precast)
  // Vehicle entrance on 11th near Fee with a clearance bar.
  const gate = face(gateX, zn, N, 0)
  gate.b(m.iron, 0, floor0 + 1.3, -1.2, gap * 2, 2.6, 0.2, 0.2)
  rail(m.iron, gate.p(-gap, floor0 + 2.4, 0.9), gate.p(gap, floor0 + 2.4, 0.9), 0.05, 0.05, 6)
  for (const k of [-1, 1]) rail(m.iron, gate.p(k * gap, floor0 + 2.4, 0.9), gate.p(k * gap, floor0 + 3.1, 0.9), 0.03, 0.03, 4)
  print('CLEARANCE 6\'-10"', ...gate.p(0, floor0 + 2.4, 0.97), 3, 0.3, N, '#f2c230', '#191919', 'bold 70px Arial')
  print('FEE LANE GARAGE', ...gate.p(0, floor0 + step + 0.42, 0.32), 5.4, 0.55, N, '#7d1a22', '#f4ede0', '600 66px Georgia')
  // Maroon IU monument sign at the corner of 11th and Fee.
  const sy = level(645.9, -744.7)
  box(stone, 645.9, sy + 0.25, -744.7, 2.9, 0.5, 1.1, 0, 0.95)
  box(crimson, 645.9, sy + 1.25, -744.7, 2.6, 1.5, 0.7)
  box(m.white, 645.9, sy + 2.03, -744.7, 2.7, 0.07, 0.8)
  print('Fee Lane Parking Garage', 646.27, sy + 1.45, -744.7, 2.35, 0.3, E, '#7d1a22', '#f4ede0', '600 58px Georgia')
  print('709 North Fee Lane', 646.27, sy + 1.0, -744.7, 1.9, 0.24, E, '#7d1a22', '#e9dcc4', '52px Georgia')
  // Roof deck: lights and parked cars.
  for (let x = x0 + 13; x < x1 - 8; x += 21.7)
    for (const z of [cz]) {
      rail(steel, [x, top, z], [x, top + 7.5, z], 0.09, 0.07, 8)
      box(m.lamp, x, top + 7.6, z, 1.1, 0.2, 0.5)
    }
  const colors = [0xc8cacd, 0xf2f2ef, 0x274a7a, 0x9b1c24, 0x1d1f22, 0x6f7377, 0x3d5a46, 0xb8a98a]
  const bodies = colors.map((c) => material(c, '', 0.32, 0.5))
  for (const z of [zn + 5.6, cz - 6.4, cz + 6.4, zs - 5.6]) {
    for (let x = x0 + 12; x < x1 - 12; x += 2.7) {
      if (random() < 0.32) continue
      const body = bodies[Math.floor(random() * bodies.length)]
      const long = 4.4 + random() * 0.5,
        yy = top + 0.05
      box(body, x, yy + 0.55, z, 1.8, 0.7, long, 0.12)
      box(body, x, yy + 1.13, z + 0.25, 1.62, 0.52, long * 0.52, 0.12)
      box(pane, x, yy + 1.13, z + 0.25, 1.66, 0.38, long * 0.5)
      for (const dz of [-1, 1]) box(m.iron, x, yy + 0.33, z + dz * long * 0.32, 1.86, 0.62, 0.62, 0.15)
    }
  }
}

// ----------------------------------------------------------- Heating plant ---
// Boiler house and wings built in the plant's own frame, which runs parallel
// to the track. Three dark stacks and a pale silo carry the skyline. Stack
// heights are not published; these are scaled from the IU photo and flagged
// for January photo triangulation.
function heatingPlant() {
  const random = randomSource(445)
  const s = -0.2141669,
    ox = 560,
    oz = -792
  const cs = Math.cos(s),
    sn = Math.sin(s)
  const at = (u: number, v: number): [number, number] => [ox + u * cs + v * sn, oz - u * sn + v * cs]
  const gy = 12.3
  const block = (u0: number, u1: number, v0: number, v1: number, h: number, tint = 1) => {
    const [x, z] = at((u0 + u1) / 2, (v0 + v1) / 2)
    box(plant, x, gy + (h - 4) / 2, z, u1 - u0, h + 4, v1 - v0, 0, tint, s, 2.2)
    box(plant, x, gy + h + 0.35, z, u1 - u0 + 0.3, 0.7, v1 - v0 + 0.3, 0, 1.06, s)
  }
  block(-24.7, 16, -10.9, 19.3, 27)
  block(-41.4, -1.7, -13.2, -10.9, 15, 0.96)
  block(-51.4, -24.7, -7.9, 11, 14, 0.97)
  block(-27.5, -24.7, 11, 19.2, 9)
  block(-9.2, 0.7, 19.3, 22, 6, 0.95)
  block(16, 20.5, -10.9, 11.2, 19, 0.98)
  block(20.5, 27.5, -4.5, 6, 10)
  block(38, 49.9, -9.6, 1, 9, 0.96)
  // Tall narrow windows, louvres and doors on the long faces.
  const faces: [number, number, number, number, number][] = [
    // u, v, angle, length, height
    [-4.35, -10.9, N + s, 40.7, 27],
    [-4.35, 19.3, S + s, 40.7, 27],
    [-38, -7.9, N + s, 26, 14],
    [-38, 11, S + s, 26, 14],
    [-51.4, 1.5, W + s, 18.9, 14],
    [16, 0, E + s, 22, 19],
  ]
  for (const [u, v, a, len, h] of faces) {
    const [x, z] = at(u, v)
    const f = face(x, z, a, gy)
    const n = Math.max(2, Math.round(len / 6.5))
    for (let i = 0; i < n; i++) {
      const uu = (i - (n - 1) / 2) * (len / n)
      if (h > 20 && i % 2 === 0) f.b(pane, uu, h * 0.52, 0.04, 1.3, h * 0.72, 0.05, 0.7 + random() * 0.4)
      else if (random() < 0.5) f.b(louvre, uu, h - 3.2, 0.04, 2.4, 1.6, 0.06)
    }
    if (len > 20) f.b(steel, -len * 0.3, 2.1, 0.05, 3.6, 4.2, 0.08)
  }
  // Silo on the round part of the footprint.
  const [sx, sz] = at(31.7, -3.4)
  add(new T.CylinderGeometry(6.6, 6.6, 28, 28, 1), plant, [sx, gy + 12, sz], 1.02, 2.2)
  add(new T.ConeGeometry(6.9, 1.6, 28), plant, [sx, gy + 26.8, sz], 1.06)
  for (let k = 0; k < 4; k++) add(new T.TorusGeometry(6.65, 0.08, 4, 28).rotateX(pi / 2), steel, [sx, gy + 4 + k * 6, sz])
  // Stacks: one tall with a steel frame round its top, two shorter.
  const stack = (u: number, v: number, base: number, h: number, r: number, frame: boolean) => {
    const [x, z] = at(u, v)
    add(new T.CylinderGeometry(r * 0.92, r, h, 20, 1, true), soot, [x, gy + base + h / 2, z], 1, 3)
    add(new T.CylinderGeometry(r * 0.95, r * 0.95, 0.5, 20), steel, [x, gy + base + h - 0.25, z])
    for (let k = 1; k < 4; k++) add(new T.TorusGeometry(r * 1.02, 0.07, 4, 20).rotateX(pi / 2), steel, [x, gy + base + (h * k) / 4, z])
    if (!frame) return
    const y0 = gy + base + h * 0.55,
      y1 = gy + base + h - 2,
      e = r + 1.1
    for (const [du, dv] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const [lx, lz] = at(u + du * e, v + dv * e)
      rail(steel, [lx, y0, lz], [lx, y1, lz], 0.14, 0.14, 6)
    }
    for (let y = y0; y <= y1 + 0.01; y += (y1 - y0) / 3) {
      const [px, pz] = at(u, v)
      box(steel, px, y, pz, e * 2 + 0.6, 0.22, e * 2 + 0.6, 0, 1, s)
      box(soot, px, y + 0.01, pz, r * 2 + 0.1, 0.24, r * 2 + 0.1, 0, 1, s)
    }
  }
  stack(-16, 4, 27, 44, 2.3, true)
  stack(2, 2, 27, 26, 1.5, false)
  stack(9, 8, 27, 26, 1.5, false)
}

// --------------------------------------------------------------- Railroad ---
// x, z and top of rail. Heights follow the surveyed terrain along the line.
const crossingX = 257.3,
  crossingZ = -891.1
const bridgeFrom = 642.53,
  bridgeTo = 677.6
type Track = { length: number; at: (s: number) => { x: number; y: number; z: number; yaw: number } }
function track(): Track {
  const cum = [0]
  for (let i = 1; i < line.length; i++)
    cum.push(cum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  const length = cum[cum.length - 1]
  return {
    length,
    at(s: number) {
      let i = 1
      while (i < line.length - 1 && cum[i] < s) i++
      const [x0, z0, y0] = line[i - 1],
        [x1, z1, y1] = line[i]
      const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1])
      return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, z: z0 + (z1 - z0) * t, yaw: Math.atan2(x1 - x0, z1 - z0) }
    },
  }
}

function railway(print: ReturnType<typeof lettering>, path: Track) {
  // Ballast, ties and rails, segment by segment.
  for (let i = 1; i < line.length; i++) {
    const [x0, z0, y0] = line[i - 1],
      [x1, z1, y1] = line[i]
    const len = Math.hypot(x1 - x0, z1 - z0),
      spin = Math.atan2(x1 - x0, z1 - z0) - pi / 2
    const pitch = Math.atan2(y1 - y0, len)
    const span = x0 === bridgeFrom
    const seg = (mat: Mat, w: number, h: number, off: number, dy: number, tint = 1) => {
      const g = new T.BoxGeometry(len, h, w).rotateZ(pitch).rotateY(spin)
      const nx = Math.cos(spin + pi / 2),
        nz = -Math.sin(spin + pi / 2)
      add(g, mat, [(x0 + x1) / 2 + nx * off, (y0 + y1) / 2 + dy, (z0 + z1) / 2 + nz * off], tint, 2.4)
    }
    if (!span) {
      seg(ballast, 3.6, 1.3, 0, -0.95)
      seg(ballast, 5.2, 0.8, 0, -1.45, 0.9)
    } else {
      // Deck plate girder bridge over Fee Lane on two concrete piers.
      seg(cast, 3.6, 0.5, 0, -0.6, 0.85)
      for (const k of [-1, 1]) {
        seg(girder, 0.3, 2.3, k * 2.1, 0.15)
        seg(girder, 0.7, 0.12, k * 2.1, 1.3)
      }
    }
    for (const k of [-1, 1]) seg(railSteel, 0.08, 0.16, k * 0.72, -0.08)
    const n = Math.floor(len / 0.62)
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n
      box(tie, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 0.25, z0 + (z1 - z0) * t, 2.6, 0.18, 0.24, 0, 0.8 + ((j * 7) % 5) * 0.07, spin + pi / 2)
    }
  }
  // Rubber crossing panels flush with the rails across Woodlawn.
  {
    const q = path.at(distanceTo(crossingX))
    box(m.iron, q.x, q.y - 0.07, q.z, 12, 0.14, 2.7, 0, 1.6, q.yaw - pi / 2)
    for (const k of [-1, 1]) {
      const nx = Math.cos(q.yaw) * k * 1.9,
        nz = -Math.sin(q.yaw) * k * 1.9
      box(m.street, q.x + nx, q.y - 0.12, q.z + nz, 12, 0.14, 1.1, 0, 1, q.yaw - pi / 2)
    }
  }
  // Piers and abutments under the Fee Lane span.
  for (const [px, wide] of [
    [bridgeFrom - 1, 6],
    [651.2, 4.2],
    [668.6, 4.2],
    [bridgeTo + 1, 6],
  ]) {
    const p = path.at(distanceTo(px))
    const foot = Math.min(level(p.x, p.z), p.y - 3) - 1.5,
      h = p.y - 0.85 - foot
    box(cast, p.x, foot + h / 2, p.z, wide > 5 ? 2.4 : 1.4, h, wide, 0, 0.9, p.yaw - pi / 2)
  }
  // No trespassing signs at the path and street edges near Kelley.
  for (const x of [560, 690, 760]) {
    const p = path.at(distanceTo(x))
    const nx = Math.cos(p.yaw),
      nz = -Math.sin(p.yaw)
    const sx = p.x - nx * 4.2,
      sz = p.z - nz * 4.2,
      y = level(sx, sz)
    rail(steel, [sx, y, sz], [sx, y + 2.2, sz], 0.035, 0.035, 6)
    print('NO TRESPASSING', sx, y + 1.95, sz, 0.85, 0.3, p.yaw - pi / 2, '#ffffff', '#b3121b', 'bold 60px Arial')
  }
}

function distanceTo(x: number) {
  let d = 0
  for (let i = 1; i < line.length; i++) {
    const [x0, z0] = line[i - 1],
      [x1, z1] = line[i]
    const seg = Math.hypot(x1 - x0, z1 - z0)
    if (x <= x1) return d + seg * Math.max(0, (x - x0) / (x1 - x0))
    d += seg
  }
  return d
}

// Woodlawn crossing: crossbuck masts with flashers and gates either side.
function crossing(root: T.Group, path: Track) {
  const lamps = [0, 1].map(() => new T.MeshStandardNodeMaterial({ color: 0x4a1010, roughness: 0.3 }))
  const arm = new T.MeshStandardNodeMaterial({ color: 0xf4f1ea, roughness: 0.6 })
  const band = new T.MeshStandardNodeMaterial({ color: 0xc0151f, roughness: 0.6 })
  const metal = new T.MeshStandardNodeMaterial({ color: 0x9aa0a4, roughness: 0.45, metalness: 0.6 })
  const white = new T.MeshStandardNodeMaterial({ color: 0xf2f2ee, roughness: 0.7 })
  const gates: T.Group[] = []
  // Northbound lane is on the east side, south of the track; southbound on the
  // west side, north of it.
  for (const [side, east] of [
    [1, 1],
    [-1, -1],
  ]) {
    const x = crossingX + east * 6.3,
      z = crossingZ + side * 5.2
    const y = level(x, z)
    const mast = new T.Group()
    mast.position.set(x, y, z)
    root.add(mast)
    const pole = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 4.4, 10), metal)
    pole.position.y = 2.2
    mast.add(pole)
    for (const k of [-1, 1]) {
      const buck = new T.Mesh(new T.BoxGeometry(1.25, 0.22, 0.03), white)
      buck.position.set(0, 4.05, 0.12)
      buck.rotation.z = (k * pi) / 4
      mast.add(buck)
      const head = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.12, 14).rotateX(pi / 2), lamps[k > 0 ? 0 : 1])
      head.position.set(k * 0.38, 3.2, 0.12)
      mast.add(head)
      const hood = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.22, 14, 1, true, 0, pi).rotateX(pi / 2), metal)
      hood.position.set(k * 0.38, 3.26, 0.2)
      mast.add(hood)
    }
    const crossbar = new T.Mesh(new T.BoxGeometry(1.1, 0.12, 0.12), metal)
    crossbar.position.set(0, 3.2, 0.05)
    mast.add(crossbar)
    // Face oncoming traffic: south side faces south, north side faces north.
    mast.rotation.y = side > 0 ? 0 : pi
    // Gate arm pivots at the mast and reaches across the lane to the centre.
    const gate = new T.Group()
    gate.position.set(x - east * 0.35, y + 1.05, z)
    root.add(gate)
    const reach = 5.6
    for (let i = 0; i < 7; i++) {
      const piece = new T.Mesh(new T.BoxGeometry(reach / 7, 0.11, 0.07), i % 2 ? band : arm)
      piece.position.x = -east * (reach / 7) * (i + 0.5)
      gate.add(piece)
    }
    gate.userData.east = east
    gates.push(gate)
    const box2 = new T.Mesh(new T.BoxGeometry(0.4, 0.6, 0.35), metal)
    box2.position.set(x - east * 0.35, y + 0.95, z)
    root.add(box2)
  }
  let lowered = 0
  return (active: boolean, time: number, dt: number) => {
    lowered += ((active ? 1 : 0) - lowered) * Math.min(1, dt * 1.1)
    for (const g of gates) g.rotation.z = (g.userData.east as number) * -(1 - lowered) * (pi / 2) * 0.97
    const blink = active ? Math.floor(time * 1.8) % 2 : -1
    lamps.forEach((l, i) => {
      l.color.set(blink === i ? 0xff2a1a : 0x4a1010)
      l.emissive.set(blink === i ? 0xff2a1a : 0x000000)
    })
  }
}

// ----------------------------------------------------------------- Train ---
// Two maroon road units and a mixed freight consist. Livery and lettering are
// unverified, so the units carry only numbers.
type Car = { mesh: T.Mesh; length: number; offset: number }
function train(root: T.Group): { cars: Car[]; length: number } {
  const parts: T.BufferGeometry[] = []
  const tint = new T.Color()
  const part = (g: T.BufferGeometry, c: number, x: number, y: number, z: number) => {
    g = g.index ? g.toNonIndexed() : g
    g.translate(x, y, z)
    tint.set(c)
    const n = g.getAttribute('position').count,
      col = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) col.set([tint.r, tint.g, tint.b], i * 3)
    g.setAttribute('color', new T.BufferAttribute(col, 3))
    g.deleteAttribute('uv')
    parts.push(g)
  }
  const truck = (x: number) => {
    part(new T.BoxGeometry(2.6, 0.55, 2.4), 0x2a2725, x, 0.55, 0)
    for (const k of [-0.7, 0.7]) part(new T.CylinderGeometry(0.46, 0.46, 2.5, 12).rotateX(pi / 2), 0x1d1b1a, x + k, 0.46, 0)
  }
  const done = () => {
    return mergeGeometries(parts.splice(0))!
  }
  const mat = new T.MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.2 })
  const kinds: { length: number; build: () => void }[] = [
    {
      // Road locomotive, cab at +x.
      length: 22,
      build() {
        part(new T.BoxGeometry(21.4, 0.5, 3.1), 0x232020, 0, 1.25, 0)
        part(new T.BoxGeometry(14.2, 2.95, 2.7), 0x6e1520, -2.6, 2.95, 0)
        part(new T.BoxGeometry(4.6, 3.45, 3.05), 0x6e1520, 7.6, 3.2, 0)
        part(new T.BoxGeometry(1.6, 1.6, 3.06), 0x6e1520, 10.1, 2.3, 0)
        part(new T.BoxGeometry(0.06, 1.0, 2.5), 0x1a2630, 9.92, 4.2, 0)
        for (const k of [-1, 1]) part(new T.BoxGeometry(2.6, 0.9, 0.04), 0x1a2630, 7.6, 4.15, k * 1.54)
        part(new T.BoxGeometry(21.4, 0.18, 3.16), 0xd7c9a0, 0, 1.55, 0)
        part(new T.CylinderGeometry(0.5, 0.5, 0.35, 14), 0x2a2a2a, -6, 4.6, 0)
        part(new T.CylinderGeometry(0.5, 0.5, 0.35, 14), 0x2a2a2a, -2.5, 4.6, 0)
        part(new T.BoxGeometry(0.3, 0.3, 0.3), 0xfff6cf, 10.95, 3.2, 0)
        truck(-7.5)
        truck(7.5)
      },
    },
    {
      // Covered hopper.
      length: 17.8,
      build() {
        part(new T.BoxGeometry(16.8, 3.2, 3.15), 0x85827c, 0, 3.0, 0)
        part(new T.BoxGeometry(16.4, 0.4, 2.6), 0x75726c, 0, 4.75, 0)
        for (const k of [-4.6, 0, 4.6]) part(new T.ConeGeometry(1.4, 1.2, 4).rotateX(pi).rotateY(pi / 4), 0x75726c, k, 0.95, 0)
        truck(-6.7)
        truck(6.7)
      },
    },
    {
      // Boxcar.
      length: 17.4,
      build() {
        part(new T.BoxGeometry(16.6, 3.6, 3.05), 0x7a3b25, 0, 3.15, 0)
        part(new T.BoxGeometry(16.7, 0.18, 3.1), 0x5d2c1c, 0, 5.0, 0)
        for (const k of [-1, 1]) part(new T.BoxGeometry(3.2, 3.1, 0.05), 0x6a321f, 0, 2.95, k * 1.55)
        truck(-6.5)
        truck(6.5)
      },
    },
    {
      // Tank car.
      length: 18.2,
      build() {
        part(new T.CylinderGeometry(1.45, 1.45, 16.6, 18).rotateZ(pi / 2), 0x1f2022, 0, 2.95, 0)
        part(new T.BoxGeometry(16.8, 0.3, 1.2), 0x1f2022, 0, 1.4, 0)
        part(new T.CylinderGeometry(0.5, 0.5, 0.5, 12), 0x2f3033, 0, 4.55, 0)
        truck(-6.8)
        truck(6.8)
      },
    },
  ]
  const shapes = kinds.map((k) => {
    k.build()
    return done()
  })
  const order = [0, 0, 1, 1, 1, 2, 1, 1, 3, 3, 1, 2, 2, 1, 1, 3]
  const cars: Car[] = []
  let offset = 0
  for (const kind of order) {
    const mesh = new T.Mesh(shapes[kind], mat)
    mesh.castShadow = true
    mesh.matrixAutoUpdate = true
    root.add(mesh)
    cars.push({ mesh, length: kinds[kind].length, offset: offset + kinds[kind].length / 2 })
    offset += kinds[kind].length + 0.9
  }
  return { cars, length: offset }
}

export function northQuad(root: T.Group) {
  const print = lettering(8)
  const doors = prebys(print,root)
  garage(print)
  heatingPlant()
  const path = track()
  railway(print, path)
  const gates = crossing(root, path)
  const { cars, length } = train(root)
  // One train every 3.5 minutes, alternating direction, at 25 mph.
  const speed = 11.2,
    cycle = 210
  const crossAt = distanceTo(crossingX)
  return (dt: number, camera?: T.Camera) => {
    doors(camera)
    const now = Date.now() / 1000
    const n = Math.floor(now / cycle),
      t = now - n * cycle
    const east = n % 2 === 0
    // Distance the front of the train has run, measured in its direction.
    const lead = t * speed - 40
    for (const car of cars) {
      const along = lead - car.offset
      const s = east ? along : path.length - along
      const show = s > 2 && s < path.length - 2
      car.mesh.visible = show
      if (!show) continue
      const q = path.at(s)
      car.mesh.position.set(q.x, q.y - 0.05, q.z)
      car.mesh.rotation.y = q.yaw - pi / 2 + (east ? 0 : pi)
    }
    const at = east ? crossAt : path.length - crossAt
    gates(lead > at - 260 && lead - length < at + 15, now, dt)
  }
}
