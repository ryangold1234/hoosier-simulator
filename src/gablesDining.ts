import * as T from 'three/webgpu'
import { RoomKit, paint, pattern, seeded, wood } from './campusFurniture'
import { guests } from './walnutDining'

const iron = 0x211b19,
  red = 0x981b27,
  brass = 0xbe8744,
  white = 0xfff3da
const pi = Math.PI
const print = (map: T.Texture) => new T.MeshBasicMaterial({ map })

// The photos span several menu revisions. Keep the sports wall and the
// service window together, with the counter visible down the central aisle.
function counter(k: RoomKit) {
  const flag = print(
    paint(1536, 340, (c) => {
      c.fillStyle = '#e8cd95'
      c.fillRect(0, 0, 1536, 340)
      const names = [
        'IOWA',
        'WISCONSIN',
        'PURDUE',
        'MICHIGAN',
        'ILLINOIS',
        'OHIO STATE',
        'INDIANA',
        'PENN STATE',
      ]
      names.forEach((name, i) => {
        c.save()
        c.translate(22 + (i % 4) * 380, 15 + Math.floor(i / 4) * 162)
        c.fillStyle = ['#212023', '#ad212f', '#362d23', '#162545', '#d35625', '#8e1a20', '#aa1024', '#132b53'][
          i
        ]
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(355, 67)
        c.lineTo(0, 134)
        c.fill()
        c.fillStyle = '#fbeac5'
        c.fillRect(10, 6, 6, 122)
        c.font = 'bold 39px Georgia'
        c.fillText(name, 27, 81, 210)
        c.restore()
      })
    }),
  )
  const menu = print(
    paint(2048, 496, (c) => {
      const sections = [
        ['WINGS', 'Buffalo', 'BBQ', 'Garlic', 'Teriyaki'],
        ['SIDES', 'Curly fries', 'Onion rings', 'Loaded fries', 'Chips'],
        ['BURGERS', 'Becker Double Decker', 'Mendoza Burger', 'Pepperjack', 'SouthernQ'],
        ['CHICKEN', 'Buffalo chicken', 'Grilled chicken', 'Tenders', 'Boneless wings'],
        ['SALADS', 'House', 'Caesar', 'Buffalo', 'Grilled chicken'],
        ['DRINKS', 'Fountain drinks', 'Lemonade', 'Iced tea', 'Water'],
      ]
      sections.forEach(([title, ...lines], i) => {
        const x = i * 341
        c.fillStyle = '#251512'
        c.fillRect(x, 0, 342, 496)
        c.fillStyle = i % 2 ? '#98202c' : '#af2931'
        c.fillRect(x + 8, 9, 325, 478)
        c.fillStyle = '#fff1c2'
        c.font = 'bold 57px Georgia'
        c.fillText(title, x + 22, 80, 285)
        c.fillRect(x + 22, 103, 290, 3)
        lines.forEach((line, j) => {
          c.font = 'bold 31px Arial'
          c.fillText(line, x + 22, 170 + j * 86, 285)
          c.fillStyle = '#edaf82'
          c.fillRect(x + 22, 193 + j * 86, 283, 1)
          c.fillStyle = '#fff2ce'
        })
      })
    }),
  )
  k.box(0xe6c693, 0, 3.9, -6.78, 6.28, 2.8, 1.06)
  k.flat(flag, 0, 4.25, -6.23, 5.75, 1.27)
  k.flat(menu, 0, 2.97, -6.2, 6.24, 1.23)
  k.box(iron, 0, 2.33, -6.19, 6.4, 0.09, 0.18)
  for (const x of [-2, -1, 0, 1, 2]) {
    k.box(k.lamp, x, 2.38, -6.82, 0.92, 0.06, 0.86)
    k.bar(white, [x, 5, -6], [x, 4.84, -6.1], 0.075)
    k.box(0xb7a086, x, 1.2, -7.56, 0.97, 1.68, 0.55)
    for (let i = 0; i < 5; i++) k.box(iron, x, 1.89 + i * 0.023, -7.27, 0.79, 0.012, 0.02)
  }
  k.box(iron, 0, 1.45, -7.16, 5.7, 0.08, 0.48)
  for (let i = 0; i < 15; i++) {
    const x = -2.5 + 0.36 * i
    k.bar(i % 2 ? white : red, [x, 1.49, -7.06], [x, 1.66, -7.06], 0.06, 0.045)
  }
  const oak = wood(0xa36639, 9)
  k.box(oak, 0, 0.52, -5.85, 8, 1.04, 0.86)
  for (let i = -19; i <= 19; i++) k.box(0x512811, i * 0.2, 0.5, -5.41, 0.024, 0.95, 0.04)
  k.box(iron, 0, 1.035, -5.85, 8.13, 0.09, 1)
  k.box(oak, 0, 1.1, -5.85, 8.18, 0.05, 1.02, 0.02)
  for (const s of [-1, 1]) {
    k.label(s < 0 ? 'ORDER' : 'PICK UP', s * 1.2, 0.66, -5.37, 1.46, 0.38)
    k.box(iron, s * 1.94, 1.29, -5.83, 0.11, 0.35, 0.1)
    k.box(iron, s * 1.94, 1.52, -5.8, 0.59, 0.39, 0.075, 0.02)
    k.label('BuffaLouie’s', s * 1.94, 1.52, -5.755, 0.53, 0.33)
  }
}

export function diningRoom() {
  const k = new RoomKit('BuffaLouie’s · 114 S Indiana Ave', true),
    people = guests(k)
  const oak = wood(0x985329, 7),
    dark = wood(0x643317, 5),
    rng = seeded(114)
  const brick = pattern(
    paint(512, 512, (c) => {
      c.fillStyle = '#cca382'
      c.fillRect(0, 0, 512, 512)
      for (let j = 0; j < 16; j++)
        for (let i = -1; i < 6; i++) {
          c.fillStyle = ['#a25637', '#95472e', '#af6641', '#85402d'][Math.floor(rng() * 4)]
          c.fillRect(i * 102.4 + (j % 2) * 51, 32 * j, 99, 29)
        }
    }),
    5,
    3,
  )
  const tile = pattern(
    paint(256, 256, (c) => {
      c.fillStyle = '#452818'
      c.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 16; i++) {
        c.fillStyle = ['#883e2c', '#984f37', '#94452b'][Math.floor(rng() * 3)]
        c.fillRect((i % 4) * 64, Math.floor(i / 4) * 64, 62, 62)
      }
    }),
    8,
    8,
  )
  k.flat(tile, 0, 0, -3, 10, 10, 0, -pi / 2)
  k.box(iron, 0, 5.55, -3, 10, 0.12, 10)
  for (const z of [-6, -3, 0, 1.8]) k.box(dark, 0, 5.32, z, 10, 0.36, 0.24)
  const screen = print(
    paint(512, 288, (c) => {
      c.fillStyle = '#152337'
      c.fillRect(0, 0, 512, 288)
      for (let i = 0; i < 10; i++) {
        c.fillStyle = i % 2 ? '#447542' : '#568d50'
        c.fillRect(i * 51, 42, 50, 214)
        c.fillStyle = '#fff'
        c.fillRect(i * 51, 42, 2, 214)
      }
      for (let i = 0; i < 22; i++) {
        c.fillStyle = i % 2 ? '#af0e1f' : 'white'
        c.fillRect(255 + (i % 2 ? 1 : -1) * (12 + rng() * 85), 56 + rng() * 175, 10, 15)
      }
      c.fillStyle = '#fff'
      c.font = 'bold 23px Arial'
      c.fillText('INDIANA    21       •       4TH      02:17', 20, 30)
    }),
  )
  const glass = print(
    paint(512, 192, (c) => {
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 6; j++) {
          c.fillStyle = j === 2 && i % 2 ? '#b51927' : j === 4 ? '#f6a134' : '#ffe99e'
          c.fillRect(i * 32, j * 32, 30, 30)
        }
    }),
  )
  const shade = print(
    paint(768, 160, (c) => {
      c.fillStyle = '#362323'
      c.fillRect(0, 0, 768, 160)
      for (let i = 0; i < 32; i++)
        for (let j = 0; j < 6; j++) {
          c.fillStyle = j === 4 ? (i % 2 ? '#af1c2d' : '#31447b') : j === 1 ? '#fac35b' : '#fff1be'
          c.fillRect(i * 24, j * 27, 22, 24)
        }
    }),
  )
  const jerseys = [12, 33, 54, 11, 23, 40].map((n, i) =>
    print(
      paint(256, 300, (c) => {
        c.fillStyle = '#f4dfb7'
        c.fillRect(0, 0, 256, 300)
        c.fillStyle = i % 2 ? '#981727' : '#fffaf1'
        c.beginPath()
        for (const [x, y] of [
          [24, 55],
          [96, 20],
          [128, 48],
          [160, 20],
          [232, 55],
          [251, 116],
          [207, 133],
          [199, 107],
          [199, 277],
          [57, 277],
          [57, 107],
          [49, 133],
          [5, 116],
        ])
          c.lineTo(x, y)
        c.fill()
        c.strokeStyle = '#56251c'
        c.stroke()
        c.fillStyle = i % 2 ? 'white' : '#981727'
        c.textAlign = 'center'
        c.font = 'bold 28px Georgia'
        c.fillText('INDIANA', 128, 105)
        c.font = 'bold 107px Georgia'
        c.fillText(String(n), 128, 222)
      }),
    ),
  )
  for (const s of [-1, 1]) {
    const yaw = (-s * pi) / 2
    k.box(brick, 5 * s, 2.74, -3, 0.1, 5.5, 10)
    k.box(brick, 0, 2.74, -3 + 5 * s, 10, 5.5, 0.1)
    k.box(dark, 4.91 * s, 0.6, -3, 0.1, 1.2, 10)
    for (const y of [1.2, 3.06, 5.08]) k.box(oak, 4.82 * s, y, -3, 0.3, 0.14, 10)
    for (let i = 0; i < 6; i++) {
      const z = 1 - i * 1.58
      k.box(dark, 4.81 * s, 4.06, z, 0.12, 1.66, 1.43)
      k.flat(jerseys[i], 4.73 * s, 4.06, z, 1.32, 1.54, yaw)
      k.box(iron, 4.79 * s, 2.17, z, 0.15, 1.07, 1.47)
      k.flat(i % 2 ? screen : jerseys[5 - i], 4.7 * s, 2.17, z, i % 2 ? 1.43 : 0.84, 0.99, yaw)
    }
    k.flat(glass, s * 2.45, 3.75, 1.92, 4.7, 1.35, pi)
    k.box(dark, s * 2.45, 1.54, 1.88, 4.9, 3, 0.14)
    k.label('THE GABLES', s * 2.45, 2.32, 1.78, 2.42, 0.38, pi)
    k.box(dark, s * 3.91, 2.75, -6.5, 1.57, 5.5, 0.33)
    k.flat(screen, s * 3.91, 3.75, -6.3, 1.54, 0.9)
    k.flat(jerseys[s + 2], s * 3.91, 2.18, -6.3, 0.99, 1.16)
    for (const z of [-0.3, -3.2]) {
      const x = 2.85 * s
      k.block(x, z, 3.2, 1.56)
      k.shade(x, z, 3.6, 2)
      k.box(iron, x, 0.38, z, 0.16, 0.76, 0.16)
      k.box(iron, x, 0.04, z, 0.84, 0.08, 0.65)
      k.box(dark, x, 0.74, z, 1.58, 0.1, 1.24, 0.025)
      k.box(z < -1 ? oak : red, x, 0.795, z, 1.55, 0.03, 1.2, 0.014)
      for (const side of [-1, 1]) {
        k.box(dark, x + side * 1.12, 0.26, z, 0.65, 0.52, 1.4)
        k.box(red, x + side * 1.12, 0.51, z, 0.65, 0.13, 1.4, 0.05)
        k.box(oak, x + side * 1.42, 0.82, z, 0.13, 1.47, 1.4)
        k.box(red, x + side * 1.33, 0.93, z, 0.1, 0.72, 1.34, 0.04)
        for (let i = -4; i <= 4; i++) k.box(oak, x + side * 1.42, 1.67, z + i * 0.16, 0.07, 0.34, 0.065)
        k.box(dark, x + side * 1.42, 1.85, z, 0.15, 0.085, 1.43, 0.02)
      }
      k.bar(red, [x, 0.81, z - 0.46], [x, 1.02, z - 0.46], 0.041)
      k.bar(red, [x, 1.02, z - 0.46], [x, 1.09, z - 0.46], 0.009, 0.032)
      k.bar(white, [x + 0.18, 0.81, z - 0.46], [x + 0.18, 1.08, z - 0.46], 0.08, 0.08, 24)
      k.bar(iron, [x + 0.18, 1.08, z - 0.46], [x + 0.18, 1.1, z - 0.46], 0.022)
      k.bar(iron, [x, 2.79, z], [x, 5.5, z], 0.012)
      k.add(new T.CylinderGeometry(0.09, 0.355, 0.29, 32, 1, true), shade, x, 2.65, z)
      k.bar(k.lamp, [x, 2.49, z], [x, 2.505, z], 0.34, 0.34, 32)
      k.add(new T.TorusGeometry(0.35, 0.013, 6, 32), brass, x, 2.5, z, 0, pi / 2)
      k.point(x, 2.28, z, 4, 3)
      if (s < 0) people.seat(x - 1.08, 0.57, z, pi / 2)
    }
  }
  counter(k)
  people.seat(-0.35, 0.82, -6.5, 0, true)
  k.done()
  return { k, people }
}
