import { stairs, entryY } from './gablesLevels'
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
        ['BURGERS', 'Becker Double Decker', 'Mendoza Burger', 'Double smash', 'Bacon + egg'],
        ['CHICKEN', 'Buffalo chicken', 'Grilled chicken', 'Tenders', 'Boneless wings'],
        ['SALADS', 'House', 'Caesar', 'Buffalo', 'Grilled chicken'],
        ['DRINKS', 'Fountain drinks', 'Lemonade', 'Iced tea', 'Water'],
      ]
      sections.forEach(([title, ...lines], i) => {
        const x = i * 341
        c.fillStyle = '#251512'
        c.fillRect(x, 0, 342, 496)
        c.fillStyle = i % 2 ? '#29362f' : '#25312c'
        c.fillRect(x + 8, 9, 325, 478)
        c.fillStyle = '#90232a'
        c.fillRect(x + 8, 9, 325, 95)
        c.fillStyle = '#fff1c2'
        c.font = 'bold 57px Georgia'
        c.fillText(title, x + 22, 80, 285)
        c.fillRect(x + 22, 103, 290, 3)
        lines.forEach((line, j) => {
          c.font = 'bold 31px Arial'
          c.fillText(line, x + 22, 154 + j * 86, 285)
          c.fillStyle = '#ccb588'
          for (let l = 0; l < 2; l++)
            for (let h = 0; h < 8; h++)
              c.fillRect(x + 22 + h * 33, 166 + j * 86 + l * 9, 13 + ((h * 7 + j * 11 + i) % 18), 3)
          c.fillStyle = '#edaf82'
          c.fillRect(x + 22, 193 + j * 86, 283, 1)
          c.fillStyle = '#fff2ce'
        })
      })
    }),
  )
  k.box(0xe6c693, 0, 3.9, -6.78, 6.28, 2.8, 1.06)
  k.flat(flag, 0, 4.14, -6.23, 5.75, 1.05)
  k.box(0x572e19, 0, 4.99, -6.16, 6.38, 0.64, 0.23)
  k.label('IU   •   WELCOME', 0, 4.99, -6.03, 1.44, 0.51)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = side * (1.12 + i * 0.75)
      k.label(
        ['IU', '54', '33'][i],
        x,
        4.99,
        -6.03,
        0.55,
        0.55,
        0,
        i === 1 ? '#862331' : '#e6d5b3',
        i === 1 ? '#fff4dc' : '#8e1a20',
      )
    }
  }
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
  k.flat(tile, 0, 0, -4, 10, 8, 0, -pi / 2)
  k.box(iron, 0, 5.55, -1.15, 10, 0.12, 13.7)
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
  // Hand-drawn team portraits, trophy cases and framed season prints.
  // One atlas of 24 distinct prints. Frames take the next print in a fixed
  // stride, so neighbouring frames never repeat the same design.
  const cells = 24,
    columns = 4,
    rows = cells / columns
  const prints: [string, 'roster' | 'letter' | 'year' | 'pennant' | 'number', string][] = [
    ['INDIANA', 'roster', 'FOOTBALL'],
    ['NCAA CHAMPIONS', 'year', '1940'],
    ['HOOSIERS', 'pennant', 'GO IU'],
    ['ASSEMBLY HALL', 'letter', 'BASKETBALL'],
    ['BLOOMINGTON', 'roster', 'BASEBALL'],
    ['NCAA CHAMPIONS', 'year', '1953'],
    ['MEMORIAL STADIUM', 'number', '12'],
    ['LITTLE 500', 'pennant', 'BIKE RACE'],
    ['HOOSIERS', 'roster', 'BASKETBALL'],
    ['NCAA CHAMPIONS', 'year', '1976'],
    ['CREAM & CRIMSON', 'letter', 'SINCE 1820'],
    ['BIG TEN', 'pennant', 'CONFERENCE'],
    ['INDIANA', 'number', '33'],
    ['NCAA CHAMPIONS', 'year', '1981'],
    ['HOOSIERS', 'roster', 'SOCCER'],
    ['CHAMPIONS', 'letter', 'BASKETBALL'],
    ['BLOOMINGTON', 'pennant', 'INDIANA'],
    ['NCAA CHAMPIONS', 'year', '1987'],
    ['INDIANA', 'roster', 'SOFTBALL'],
    ['GAME DAY', 'number', '54'],
    ['HOOSIER NATION', 'pennant', 'B-TOWN'],
    ['INDIANA', 'letter', 'FOOTBALL'],
    ['HOOSIERS', 'roster', 'WRESTLING'],
    ['KIRKWOOD AVE', 'number', '11'],
  ]
  const gallery = print(
    paint(columns * 384, rows * 256, (c) => {
      prints.forEach(([title, kind, detail], n) => {
        c.save()
        c.translate((n % columns) * 384, Math.floor(n / columns) * 256)
        c.fillStyle = ['#231b1a', '#6d3317', '#32201b', '#955427', '#141414'][n % 5]
        c.fillRect(0, 0, 384, 256)
        c.fillStyle = n % 3 ? '#e8d6b4' : '#ba9257'
        c.fillRect(10, 10, 364, 236)
        c.fillStyle = ['#643028', '#433a34', '#384756', '#8f1720', '#2b3b2c', '#5a1a1f'][n % 6]
        c.fillRect(21, 21, 342, 214)
        c.textAlign = 'center'
        c.fillStyle = '#fce8ba'
        c.font = 'bold 24px Georgia'
        c.fillText(title, 192, 51, 320)
        if (kind === 'letter') {
          c.font = 'bold 112px Georgia'
          c.fillText('IU', 192, 166)
          c.font = 'bold 22px Georgia'
          c.fillText(detail, 192, 207)
        } else if (kind === 'year') {
          c.font = 'bold 92px Georgia'
          c.fillText(detail, 192, 156)
          c.font = 'bold 20px Georgia'
          c.fillText('MEN’S BASKETBALL', 192, 200)
        } else if (kind === 'pennant') {
          c.fillStyle = n % 2 ? '#a5101f' : '#fff2ca'
          c.beginPath()
          c.moveTo(46, 78)
          c.lineTo(340, 140)
          c.lineTo(46, 202)
          c.fill()
          c.fillStyle = n % 2 ? '#fff2ca' : '#a5101f'
          c.font = 'bold 34px Georgia'
          c.textAlign = 'left'
          c.fillText(detail, 64, 152, 220)
        } else if (kind === 'number') {
          c.fillStyle = '#b62328'
          c.fillRect(122, 70, 140, 150)
          c.fillRect(92, 70, 40, 50)
          c.fillRect(252, 70, 40, 50)
          c.fillStyle = '#fff2ca'
          c.font = 'bold 76px Arial'
          c.fillText(detail, 192, 180)
        } else {
          c.font = 'bold 16px Georgia'
          c.fillText(detail, 192, 228)
          const perRow = 7 + (n % 3)
          for (let row = 0; row < 3; row++)
            for (let j = 0; j < perRow; j++) {
              const x = 192 + (j - (perRow - 1) / 2) * 36 + (row % 2) * 8,
                y = 74 + row * 48
              c.fillStyle = '#281e19'
              c.beginPath()
              c.arc(x, y, 11, 0, 2 * pi)
              c.fill()
              c.fillStyle = ['#7e462d', '#c68b66', '#f4c692'][Math.floor(rng() * 3)]
              c.beginPath()
              c.arc(x, y + 3, 9, 0, 2 * pi)
              c.fill()
              c.fillStyle = n % 2 ? '#eee3ce' : '#b62328'
              c.fillRect(x - 14, y + 13, 28, 28)
              c.fillStyle = n % 2 ? '#8a1920' : '#fff2ca'
              c.font = 'bold 13px Arial'
              c.fillText(String(1 + ((j * 7 + row * 13 + n * 5) % 99)), x, y + 31)
            }
        }
        c.restore()
      })
    }),
  )
  let nextPrint = 0
  function frame(_n: number, x: number, y: number, z: number, w: number, h: number, yaw = 0) {
    // 7 is coprime with 24, so consecutive frames cycle through every print.
    const n = (nextPrint++ * 7) % cells
    const plane = new T.PlaneGeometry(w, h),
      uv = plane.attributes.uv
    for (let i = 0; i < 4; i++)
      uv.setXY(
        i,
        ((n % columns) + 0.005 + 0.99 * uv.getX(i)) / columns,
        1 - (Math.floor(n / columns) + 0.995 - 0.99 * uv.getY(i)) / rows,
      )
    k.box(dark, x, y, z, w + 0.04, h + 0.04, 0.05, 0, yaw)
    k.add(plane, gallery, x + 0.028 * Math.sin(yaw), y, z + 0.028 * Math.cos(yaw), yaw)
  }

  const { count, run, rise, left, right } = stairs
  k.flat(tile, 0, entryY, 2.85, 10, 5.7, 0, -pi / 2)
  for (let i = 0; i < count; i++) {
    const y = -rise * i
    k.box(oak, (left + right) / 2, y - rise / 2, (i + 0.5) * run, right - left, rise, run)
    k.box(brass, (left + right) / 2, y + 0.004, (i + 1) * run - 0.02, right - left, 0.012, 0.035)
    for (const x of [left, right]) {
      k.box(oak, x, (y + entryY) / 2, (i + 0.5) * run, 0.11, y - entryY + 0.04, run)
      for (let j = 0; j < 2; j++) k.box(oak, x, y + 0.43, (i + 0.25 + j * 0.5) * run, 0.055, 0.96, 0.055)
    }
  }
  for (const x of [left, right]) {
    k.bar(oak, [x, 1.02, 0], [x, 0.03, count * run], 0.071, 0.071, 8)
    k.box(oak, x, entryY + 0.58, count * run, 0.16, 1.16, 0.16, 0.02)
  }
  for (const [a, b] of [
    [-4.95, left],
    [right, 4.95],
  ]) {
    k.box(oak, (a + b) / 2, entryY / 2, 0, b - a, -entryY, 0.14)
    for (let x = a; x < b; x += 0.14) k.box(oak, x, 0.49, 0, 0.068, 0.99, 0.08)
    k.box(dark, (a + b) / 2, 1, 0, b - a, 0.11, 0.16, 0.015)
    k.box(red, (a + b) / 2, 1.08, 0, b - a, 0.06, 0.18)
    const pieces = a < 0 ? 4 : 3
    for (let i = 0; i < pieces; i++) {
      const w = (b - a) / pieces,
        x = a + w * (i + 0.5)
      frame(i + pieces, x, 0.43, 0.1, w - 0.09, 0.73 + (i % 2) * 0.18)
      frame(i + 9, x, -0.49, 0.1, w - 0.14, 0.63)
    }
  }
  // A timber truss and inset ceiling above the lower dining room.
  for (const z of [0, 2.74, 5.48]) {
    k.box(oak, 0, 4.22, z, 10, 0.27, 0.26)
    for (const s of [-1, 1]) k.bar(dark, [s * 3.5, 4.24, z], [0, 5.45, z], 0.135, 0.135, 6)
    for (let i = -3; i <= 3; i++) k.bar(k.lamp, [i, 4.05, z], [i, 4.105, z], 0.058)
  }
  for (const s of [-1, 1]) {
    const yaw = (-s * pi) / 2
    k.box(brick, 5 * s, 2.22, -1.15, 0.1, 6.56, 13.7)
    k.box(brick, 0, 2.22, s < 0 ? -8 : 5.7, 10, 6.56, 0.1)
    for (const offset of [0, entryY]) {
      const z = offset ? 2.83 : -4,
        d = offset ? 5.65 : 8
      k.box(dark, 4.91 * s, offset + 0.58, z, 0.1, 1.16, d)
      for (const y of [1.16, 2.92, 4.76]) k.box(oak, 4.82 * s, offset + y, z, 0.3, 0.14, d)
      for (let i = 0; i < 4; i++) {
        const u = offset ? 0.7 + i * 1.38 : -0.79 - i * 1.55
        k.box(dark, 4.85 * s, offset + 3.78, u, 0.12, 1.46, 1.37)
        if (i === 1 || i === 3) {
          k.box(iron, 4.69 * s, offset + 3.74, u, 0.18, 1.07, 1.86)
          k.flat(screen, 4.59 * s, offset + 3.74, u, 1.8, 1, yaw)
        } else if (offset && i === 2) {
          k.flat(glass, 4.76 * s, offset + 3.74, u, 1.32, 1.32, yaw)
          for (let j = -3; j <= 3; j++) {
            const v = u + j * 0.155
            k.bar(j % 2 ? white : red, [4.72 * s, offset + 3.01, v], [4.72 * s, offset + 3.16, v], 0.04)
            k.add(new T.SphereGeometry(0.055, 8, 6), brass, 4.72 * s, offset + 3.2, v)
          }
        } else
          k.flat(
            jerseys[(i + (s > 0 ? 1 : 0) + (offset ? 2 : 0)) % 6],
            4.77 * s,
            offset + 3.78,
            u,
            1.11,
            1.34,
            yaw,
          )
        const idx = i + (s > 0 ? 5 : 0) + (offset ? 3 : 0)
        frame(idx, 4.83 * s, offset + 2.39, u, 1.18, 0.75, yaw)
        frame(idx + 1, 4.83 * s, offset + 1.59, u - 0.33, 0.53, 0.56, yaw)
        frame(idx + 6, 4.83 * s, offset + 1.59, u + 0.33, 0.56, 0.49, yaw)
      }
    }
    k.box(dark, 4.72 * s, 2.14, 0, 0.35, 4.45, 0.32)
    k.flat(glass, s * 2.45, 2.89, 5.59, 4.7, 1.35, pi)
    k.box(dark, s * 2.45, 0.53, 5.6, 4.9, 3.08, 0.14)
    for (let i = 0; i < 3; i++)
      k.label(
        ['1940', '1953', '1976', '1981', '1987', 'IU'][i + (s > 0 ? 3 : 0)],
        s * (0.65 + 1.48 * i),
        1.71,
        5.49,
        0.72,
        0.81,
        pi,
      )
    k.box(dark, s * 3.91, 2.75, -6.5, 1.57, 5.5, 0.33)
    k.flat(screen, s * 3.91, 3.75, -6.3, 1.54, 0.9)
    k.flat(jerseys[s + 2], s * 3.91, 2.18, -6.3, 0.99, 1.16)
    frame(s + 3, s * 3.91, 4.72, -6.3, 1.28, 0.7)
    // Entry bar tables and stools leave a clear path to the steps.
    for (const z of [1.47, 3.62]) {
      const x = s * 3.67,
        y = entryY + 0.94
      k.block(x, z, 1.6, 1.6)
      k.box(red, x, y, z, 1.36, 0.085, 1.22, 0.025)
      k.box(iron, x, y - 0.49, z, 0.12, 0.96, 0.12)
      for (const t of [-1, 1]) {
        k.bar(iron, [x + t * 0.7, entryY, z], [x + t * 0.7, y - 0.35, z], 0.055)
        k.bar(dark, [x + t * 0.7, y - 0.35, z], [x + t * 0.7, y - 0.29, z], 0.23, 0.23, 18)
      }
      k.bar(white, [x, y + 0.04, z - 0.32], [x, y + 0.34, z - 0.32], 0.08)
      k.bar(red, [x + 0.18, y + 0.04, z - 0.32], [x + 0.18, y + 0.29, z - 0.32], 0.025, 0.05)
      k.bar(iron, [x, 2.24, z], [x, 5.5, z], 0.013)
      k.add(new T.CylinderGeometry(0.11, 0.34, 0.3, 32, 1, true), shade, x, 2.09, z)
      k.bar(k.lamp, [x, 1.93, z], [x, 1.94, z], 0.33, 0.33, 28)
      k.point(x, 1.87, z, 3.2, 3)
    }
    for (const z of [-3.2]) {
      const x = 2.85 * s
      k.block(x, z, 3.2, 1.56)
      k.shade(x, z, 3.6, 2)
      k.box(iron, x, 0.38, z, 0.16, 0.76, 0.16)
      k.box(iron, x, 0.04, z, 0.84, 0.08, 0.65)
      k.box(dark, x, 0.74, z, 1.58, 0.1, 1.24, 0.025)
      k.box(red, x, 0.795, z, 1.55, 0.03, 1.2, 0.014)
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
  k.label('PEYTON MANNING PASS', 0, 3.79, 5.49, 3, 0.27, pi, '#43271c')
  k.box(iron, 0, 0.23, 5.49, 2.24, 2.5, 0.11)
  for (const x of [-0.53, 0.53]) {
    k.box(0x6f8183, x, 0.25, 5.41, 1.01, 2.36, 0.04)
    k.box(brass, x, 0.06, 5.37, 0.95, 0.045, 0.04)
  }
  counter(k)
  people.seat(-0.35, 0.82, -6.5, 0, true)
  k.done()
  return { k, people }
}
