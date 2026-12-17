import { floorHeight } from './gablesLevels'
import * as T from 'three/webgpu'
import { paint, seeded } from './campusFurniture'
import { diningRoom } from './gablesDining'
import './gables.css'

export const menu = ['Becker Double Decker', 'Mendoza Burger'] as const
const red = 0x981c23

export function gables() {
  const { k, people } = diningRoom()
  const tray = new T.Group(),
    burger = new T.Group()
  k.scene.add(tray)
  tray.add(burger)
  const plate = new T.Mesh(new T.BoxGeometry(0.48, 0.025, 0.34), new T.MeshStandardMaterial({ color: red }))
  tray.add(plate)
  const liner = paint(768, 512, (c) => {
    c.fillStyle = '#fff9eb'
    c.fillRect(0, 0, 768, 512)
    c.translate(384, 256)
    c.rotate(-0.35)
    c.fillStyle = '#446da4'
    c.textAlign = 'center'
    for (let i = -3; i <= 3; i++)
      for (let j = -5; j <= 5; j++) {
        const x = i * 180 + (j % 2) * 90
        c.font = 'italic bold 24px Georgia'
        c.fillText('Buffa Louie’s', x, j * 88)
        c.font = 'bold 11px Arial'
        c.fillText('ESTABLISHED 1987', x, j * 88 + 15)
      }
  })
  const paper = new T.Mesh(new T.PlaneGeometry(0.45, 0.31), new T.MeshStandardMaterial({ map: liner }))
  paper.rotation.x = -Math.PI / 2
  paper.position.y = 0.016
  tray.add(paper)
  tray.rotation.y = -Math.PI / 2
  const rng = seeded(1987)
  const fryMaterial = new T.MeshStandardMaterial({ color: 0xe09336 })
  for (let i = 0; i < 9; i++) {
    const points = Array.from(
      { length: 25 },
      (_, j) => new T.Vector3(0.021 * Math.cos(j * 0.49), j * 0.0026, 0.021 * Math.sin(j * 0.49)),
    )
    const fry = new T.Mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3(points), 32, 0.0065, 6, false),
      fryMaterial,
    )
    fry.position.set(0.145 + rng() * 0.042, 0.046 + rng() * 0.03, -0.11 + i * 0.025)
    fry.rotation.set(0.3 + rng(), rng(), rng() - 0.5)
    tray.add(fry)
  }
  let y = 0.016
  function layer(color: number, h: number, r: number, top = r) {
    const mesh = new T.Mesh(new T.CylinderGeometry(top, r, h, 32), new T.MeshStandardMaterial({ color }))
    const pos = mesh.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const angle = Math.atan2(pos.getZ(i), pos.getX(i))
      const wave = Math.cos(11 * angle) + 0.5 * Math.sin(17 * angle)
      const d = 1 + wave * 0.032
      pos.setXYZ(i, pos.getX(i) * d, pos.getY(i) + wave * 0.002, pos.getZ(i) * d)
    }
    mesh.geometry.computeVertexNormals()
    mesh.position.y = y + h / 2
    y += h
    burger.add(mesh)
    return mesh
  }
  layer(0xd68b32, 0.032, 0.096)
  layer(0x532413, 0.026, 0.103)
  layer(0xffb72c, 0.009, 0.105)
  const extra: T.Mesh[] = [
    layer(0x492011, 0.026, 0.104),
    layer(0xb4411d, 0.011, 0.109),
    layer(0xfff6de, 0.017, 0.098),
  ]
  for (const side of [-1, 1]) {
    const bacon = new T.Mesh(
      new T.BoxGeometry(0.229, 0.007, 0.032, 20, 1, 1),
      new T.MeshStandardMaterial({ color: 0x992c10, roughness: 0.32 }),
    )
    const pos = bacon.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) + 0.006 * Math.sin(152 * pos.getX(i)))
    bacon.geometry.computeVertexNormals()
    bacon.position.set(0, y - 0.017, 0.037 * side)
    bacon.rotation.y = side * 0.4
    burger.add(bacon)
    extra.push(bacon)
  }
  const stamp = paint(512, 512, (c) => {
    const gradient = c.createRadialGradient(256, 256, 50, 256, 256, 256)
    gradient.addColorStop(0, '#c1641f')
    gradient.addColorStop(0.79, '#df7626')
    gradient.addColorStop(1, '#ffbc54')
    c.fillStyle = gradient
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = i % 2 ? '#ffefaa35' : '#57240635'
      c.fillRect(rng() * 512, rng() * 512, 2, 2)
    }
    c.textAlign = 'center'
    c.fillStyle = '#431509'
    c.font = '900 84px Arial'
    c.fillText('BUFFA', 256, 242)
    c.font = 'italic bold 106px Georgia'
    c.fillText('Louie’s', 256, 335)
    c.beginPath()
    c.moveTo(113, 337)
    c.bezierCurveTo(160, 391, 320, 322, 399, 351)
    c.strokeStyle = '#49160a'
    c.lineWidth = 8
    c.stroke()
  })
  const dome = new T.SphereGeometry(0.103, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2)
  const pos = dome.attributes.position
  for (let i = 0; i < pos.count; i++) {
    dome.attributes.uv.setXY(i, 0.5 + pos.getX(i) / 0.206, 0.5 - pos.getZ(i) / 0.206)
    pos.setY(i, 0.066 * Math.pow(Math.max(0, pos.getY(i) / 0.103), 0.52))
  }
  dome.computeVertexNormals()
  const bun = new T.Mesh(dome, new T.MeshStandardMaterial({ map: stamp, roughness: 0.42 }))
  burger.add(bun)
  const panel = document.createElement('div')
  panel.id = 'gablesMeal'
  panel.hidden = true
  document.body.append(panel)
  let stage = 'walk',
    name: string = menu[0],
    bites = 0,
    elapsed = 0,
    reduced = false
  const seated = () => ['sit', 'eat', 'bite', 'done'].includes(stage)
  function display(title: string, actions: Record<string, () => void>, detail = '') {
    panel.replaceChildren()
    const heading = document.createElement('strong')
    heading.textContent = title
    panel.append(heading)
    if (detail) {
      const p = document.createElement('p')
      p.textContent = detail
      panel.append(p)
    }
    for (const [label, action] of Object.entries(actions)) {
      const button = document.createElement('button')
      button.textContent = label
      button.onclick = action
      panel.append(button)
    }
  }
  function order(i: number) {
    name = menu[i]
    extra.forEach((m) => (m.visible = i === 0))
    bun.position.y = y - (i === 0 ? 0 : 0.054)
    bites = 0
    burger.scale.setScalar(1)
    burger.position.set(0, 0, 0)
    tray.visible = true
    tray.rotation.y = 0
    tray.position.set(1.2, 1.13, -5.65)
    stage = 'pickup'
    display(name, {
      'Pick up tray': () => {
        stage = 'carry'
        display(name, {
          'Sit at booth': () => {
            stage = 'sit'
            elapsed = 0
            panel.replaceChildren()
          },
        })
      },
    })
  }
  function showMenu() {
    stage = 'menu'
    display(
      'BuffaLouie’s  •  Order at the counter',
      {
        'Becker Double Decker · $15.95': () => order(0),
        'Mendoza Burger': () => order(1),
        Back: reset,
      },
      'Charlie Becker’s Double Decker pairs two smash burgers with a fried over-easy egg, crispy bacon, pepperjack and SouthernQ sauce.',
    )
  }
  function reset() {
    stage = 'walk'
    tray.visible = false
    display('The Gables  •  114 S Indiana Ave', { 'Go to counter': showMenu })
  }
  function eat() {
    stage = 'eat'
    display(
      name,
      {
        'Take a bite': () => {
          stage = 'bite'
          elapsed = 0
          panel.replaceChildren()
        },
      },
      bites + ' of 4 bites',
    )
  }
  reset()
  return {
    scene: k.scene,
    step(x: number, z: number, previous: number) {
      if (stage === 'walk' && k.clear(x, z)) return floorHeight(x, z, previous)
    },
    leave() {
      panel.hidden = true
      reset()
      people.leave()
    },
    update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
      panel.hidden = false
      people.update(dt, camera, still)
      reduced = still
      elapsed += dt
      if (stage === 'walk') return
      if (!seated()) {
        const x = stage === 'menu' ? 0 : 1.2
        camera.position.set(x, 1.65, stage === 'menu' ? -3.15 : -4.5)
        camera.lookAt(x, stage === 'menu' ? 2.18 : 1.12, stage === 'menu' ? -6.5 : -5.85)
        if (stage === 'carry') tray.position.set(x, 1.25, -5.22)
        return
      }
      const sit = stage === 'sit' && !reduced ? Math.min(1, elapsed / 0.65) : 1
      tray.rotation.y = -Math.PI / 2
      tray.position.set(2.55, 0.81, -3.2)
      camera.position.set(1.78, 1.65 - 0.25 * sit, -3.2)
      camera.lookAt(2.55, 0.94, -3.2)
      if (stage === 'sit' && sit === 1) eat()
      if (stage === 'bite') {
        const t = Math.min(1, elapsed / (reduced ? 0.15 : 0.9))
        const lift = reduced ? 0 : Math.sin(Math.PI * t)
        burger.position.set(0, 0.31 * lift, 0.55 * lift)
        if (t === 1) {
          bites++
          burger.scale.setScalar(1 - bites / 4)
          if (bites < 4) eat()
          else {
            stage = 'done'
            window.dispatchEvent(new Event('gables-meal'))
            display('Meal finished · Journal updated', { 'Stand up': reset })
          }
        }
      }
    },
  }
}
