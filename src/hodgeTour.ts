// Guided walk through the Hodge Hall interior (hodge.ts). The stops and their
// order follow Kelley's accessible virtual tour:
// https://kelley.iu.edu/undergraduate/admissions/virtual-tour/accessible-virtual-tour.html
// Blurbs are short summaries in our own words, not the guides' transcripts.
// N walks to the next stop, B goes back. Any movement key hands control back
// to the player, who can pick the tour up again from wherever they are.
import type * as T from 'three/webgpu'
import './hodgeTour.css'

type P = [number, number, number]
const pi = Math.PI
export const TOUR_URL = 'https://kelley.iu.edu/undergraduate/admissions/virtual-tour/accessible-virtual-tour.html'

export const hodgeStops: { name: string; floor: string; at: P; heading: number; pitch: number; text: string }[] = [
  {
    name: 'Hodge Hall Commons',
    floor: 'Main entrance',
    at: [1, 0, -5],
    heading: 0.45,
    pitch: 0.2,
    text: 'The two-story Commons is where students study and wait between classes. Hodge reopened after its 2014 renovation as the home of the Kelley undergraduate program.',
  },
  {
    name: 'Interactive Video Board',
    floor: '1st floor',
    at: [-2, 1.2, -18.2],
    heading: 0,
    pitch: 0.05,
    text: 'The LED board shows Kelley news and highlights of students, faculty and organizations. It also carries weather and safety alerts when they are needed.',
  },
  {
    name: 'K-Cove',
    floor: '1st floor',
    at: [-17, 1.2, -18.6],
    heading: pi,
    pitch: 0,
    text: 'Peer tutors help with the two required technology courses here: Excel and Access in the first year, deeper Excel in the second.',
  },
  {
    name: 'Newsstand',
    floor: '1st floor',
    at: [17, 1.2, -22.3],
    heading: 0,
    pitch: -0.05,
    text: 'Free copies of papers such as The New York Times and The Wall Street Journal are set out for students.',
  },
  {
    name: 'Café',
    floor: '1st floor',
    at: [24.5, 1.2, -21.6],
    heading: pi,
    pitch: 0,
    text: 'Coffee and a quick snack between classes without leaving the building.',
  },
  {
    name: 'Balance Room',
    floor: '1st floor',
    at: [-29, 1.2, -18.6],
    heading: pi,
    pitch: -0.05,
    text: 'Opened in 2020 as a place to disconnect: hammocks, yoga mats, sound-canceling chairs and coloring sheets. Balance at Kelley runs wellness events during Balance Week before finals.',
  },
  {
    name: 'Business/SPEA Library',
    floor: '1st floor',
    at: [-23, 1.2, -25.2],
    heading: 0,
    pitch: -0.05,
    text: 'Loud, busy and social, with bookable group rooms, a quiet room, tutoring and research help. The guides call it the heart of the social scene at Kelley.',
  },
  {
    name: 'Prebys Career Services Center',
    floor: '2nd floor',
    at: [-23, 5.6, -18.8],
    heading: pi,
    pitch: 0,
    text: 'Everything career: internships, full-time searches, resume and cover letter reviews, with professional staff and student peer coaches. Thousands of postings, plus networking nights and career fairs.',
  },
  {
    name: 'Classroom 2075',
    floor: '2nd floor',
    at: [0, 5.6, -24.8],
    heading: 0,
    pitch: -0.08,
    text: 'One of the main lecture halls, used for core classes such as financial and managerial accounting, introduction to finance and business law, and for case competitions.',
  },
  {
    name: 'Fee Lane bridge',
    floor: '2nd floor',
    at: [-39.25, 5.6, -3],
    heading: pi,
    pitch: 0,
    text: 'The walkway over Fee Lane joins Hodge to the Godfrey Center and houses graduate program offices. Portraits of Kelley supporters line one wall; the windows look toward the Arboretum and the Metz Carillon.',
  },
  {
    name: 'Department of Marketing',
    floor: '2nd floor',
    at: [-18.5, 5.6, -25],
    heading: 0,
    pitch: 0,
    text: 'Faculty offices and office hours. The guides point to office hours as the way into assistant roles, scholarships and tutoring jobs.',
  },
  {
    name: 'Dan and Maureen Aron Investment Center',
    floor: '3rd floor',
    at: [-8, 10, -17.2],
    heading: pi / 2,
    pitch: 0,
    text: 'A trading room with Bloomberg terminals for real-time market data. Only Investment Management Workshop students can badge in. Placement in the game is estimated until we have photos.',
  },
  {
    name: 'Undergraduate Advising',
    floor: '3rd floor',
    at: [-22.5, 10, -25],
    heading: 0,
    pitch: 0,
    text: 'Every student is matched with an advisor who tracks degree progress, helps build schedules and plans for after graduation.',
  },
  {
    name: 'Study Abroad and Honors',
    floor: '3rd floor',
    at: [-23, 10, -18.8],
    heading: pi,
    pitch: 0,
    text: 'Both offices share one room. Kelley lists 59 programs in 29 countries, from two-week trips to full semesters, and a Business Honors program students can apply to in their first year.',
  },
]

// Walking graph. Each list is a polyline of connected points.
const lines: P[][] = [
  [[0, 0, -1], [1, 0, -5], [-8.1, 0, -12.4], [-8.1, 1.2, -15.8], [-8.1, 1.2, -22]],
  [[-8.1, 1.2, -15.8], [-2, 1.2, -18.2], [-2, 1.2, -22]],
  [[-29, 1.2, -22], [-23, 1.2, -22], [-17, 1.2, -22], [-8.1, 1.2, -22], [-2, 1.2, -22], [13.55, 1.2, -22], [17, 1.2, -22], [24.5, 1.2, -22]],
  [[-17, 1.2, -22], [-17, 1.2, -18.6]],
  [[-29, 1.2, -22], [-29, 1.2, -18.6]],
  [[-23, 1.2, -22], [-23, 1.2, -25.2]],
  [[17, 1.2, -22], [17, 1.2, -22.3]],
  [[24.5, 1.2, -22], [24.5, 1.2, -21.6]],
  ...[1, 2].map((f): P[] => {
    const b = [0, 1.2, 5.6, 10][f],
      n = [0, 1.2, 5.6, 10][f + 1],
      m = (b + n) / 2
    return [
      [13.55, b, -22], [13.55, b, -20], [13.55, m, -16.4], [13.55, m, -14.4],
      [16.45, m, -14.4], [16.45, m, -16.4], [16.45, n, -20], [16.45, n, -22],
    ]
  }),
  [[-39.25, 5.6, -22], [-23, 5.6, -22], [-18.5, 5.6, -22], [-7, 5.6, -22], [13.55, 5.6, -22], [16.45, 5.6, -22]],
  [[-23, 5.6, -22], [-23, 5.6, -18.8]],
  [[-18.5, 5.6, -22], [-18.5, 5.6, -25]],
  [[-7, 5.6, -22], [-7, 5.6, -24.8], [0, 5.6, -24.8]],
  [[-39.25, 5.6, -22], [-39.25, 5.6, -3]],
  [[-23, 10, -22], [-22.5, 10, -22], [0, 10, -22], [13.55, 10, -22], [16.45, 10, -22]],
  [[0, 10, -22], [0, 10, -17.2], [-8, 10, -17.2]],
  [[-22.5, 10, -22], [-22.5, 10, -25]],
  [[-23, 10, -22], [-23, 10, -18.8]],
]

const key = (p: P) => p.join(',')
const nodes = new Map<string, P>()
const links = new Map<string, Set<string>>()
for (const line of lines)
  for (let i = 0; i < line.length; i++) {
    const a = key(line[i])
    nodes.set(a, line[i])
    if (!links.has(a)) links.set(a, new Set())
    if (i) {
      const b = key(line[i - 1])
      links.get(a)!.add(b)
      links.get(b)!.add(a)
    }
  }
const far = (a: P, b: P) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * 2, a[2] - b[2])

export function route(from: P, to: P): P[] {
  // Join at the nearest node on the same level, then shortest path.
  let start = ''
  let best = Infinity
  for (const [id, p] of nodes) {
    if (Math.abs(p[1] - from[1]) > 1.1) continue
    const d = Math.hypot(p[0] - from[0], p[2] - from[2])
    if (d < best) {
      best = d
      start = id
    }
  }
  const goal = key(to)
  if (!start || !nodes.has(goal)) return [from, to]
  const dist = new Map<string, number>([[start, 0]])
  const prev = new Map<string, string>()
  const open = new Set([start])
  while (open.size) {
    let u = ''
    for (const id of open) if (!u || dist.get(id)! < dist.get(u)!) u = id
    open.delete(u)
    if (u === goal) break
    for (const v of links.get(u)!) {
      const d = dist.get(u)! + far(nodes.get(u)!, nodes.get(v)!)
      if (d < (dist.get(v) ?? Infinity)) {
        dist.set(v, d)
        prev.set(v, u)
        open.add(v)
      }
    }
  }
  const path: P[] = []
  for (let id: string | undefined = goal; id; id = prev.get(id)) path.unshift(nodes.get(id)!)
  if (path[0] !== nodes.get(start)) return [from, to]
  return [from, ...path]
}

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

export function hodgeGuide(step: (x: number, z: number, y: number) => number | undefined) {
  void step
  const panel = document.createElement('aside')
  panel.id = 'hodgeTour'
  panel.hidden = true
  panel.setAttribute('aria-label', 'Hodge Hall tour')
  panel.innerHTML = `
    <div class="hodgeHead"><span id="hodgeCount"></span><a href="${TOUR_URL}" target="_blank" rel="noopener">Kelley’s tour ↗</a></div>
    <strong id="hodgeTitle"></strong>
    <p id="hodgeText"></p>
    <div class="hodgeButtons"><button id="hodgeBack">Back · B</button><button id="hodgeNext"></button><button id="hodgeFold" aria-label="Hide tour panel">Hide</button></div>`
  const pill = document.createElement('button')
  pill.id = 'hodgePill'
  pill.hidden = true
  pill.textContent = 'Hodge tour · N'
  document.body.append(panel, pill)
  const $ = (id: string) => panel.querySelector('#' + id) as HTMLElement
  let index = -1,
    folded = false,
    shown = false
  let path: P[] | undefined,
    leg = 0,
    along = 0,
    settle = 0
  let pose = { x: 0, y: 0, z: 0, heading: 0, pitch: 0 }
  function render() {
    const s = hodgeStops[index]
    $('hodgeCount').textContent = s ? `Stop ${index + 1} of ${hodgeStops.length} · ${s.floor}` : `${hodgeStops.length} stops · 3 floors`
    $('hodgeTitle').textContent = s ? s.name : 'Kelley’s Hodge Hall tour'
    $('hodgeText').textContent = s
      ? s.text
      : 'Walk the stops of Kelley’s accessible virtual tour in order. Press N or Start and the guide leads the way. Walk anywhere to take over.'
    $('hodgeNext').textContent = index < 0 ? 'Start · N' : index === hodgeStops.length - 1 ? 'Finish' : 'Next · N'
    ;($('hodgeBack') as HTMLButtonElement).disabled = index <= 0
    panel.hidden = !shown || folded
    pill.hidden = !shown || !folded
  }
  function go(to: number) {
    if (to >= hodgeStops.length) {
      index = -1
      path = undefined
      render()
      return
    }
    index = Math.max(0, to)
    const s = hodgeStops[index]
    path = route([pose.x, pose.y, pose.z], s.at)
    leg = 0
    along = 0
    settle = 0
    folded = false
    render()
  }
  $('hodgeNext').onclick = () => go(index + 1)
  $('hodgeBack').onclick = () => go(index - 1)
  $('hodgeFold').onclick = () => {
    folded = true
    render()
  }
  pill.onclick = () => {
    folded = false
    render()
  }
  render()
  return {
    get active() {
      return !!path
    },
    get stop() {
      return index
    },
    stops: hodgeStops,
    route,
    go,
    show(on: boolean) {
      if (on === shown) return
      shown = on
      if (!on) {
        path = undefined
        index = -1
      }
      render()
    },
    watch(camera: T.PerspectiveCamera) {
      void camera
    },
    // Keep the guide in step with where the player stands.
    sync(x: number, y: number, z: number, heading: number, pitch: number) {
      if (!path) pose = { x, y, z, heading, pitch }
    },
    key(e: KeyboardEvent) {
      if (e.repeat) return false
      if (e.code === 'KeyN') {
        go(index + 1)
        return true
      }
      if (e.code === 'KeyB' && index > 0) {
        go(index - 1)
        return true
      }
      return false
    },
    cancel() {
      path = undefined
    },
    // Advance the walk. Returns the pose to show, or undefined when the
    // player is in control.
    update(dt: number, moving: boolean) {
      if (!path) return
      if (moving) {
        path = undefined
        return
      }
      const s = hodgeStops[index]
      if (leg < path.length - 1) {
        let travel = dt * 2.6
        while (travel > 0 && leg < path.length - 1) {
          const a = path[leg],
            b = path[leg + 1]
          const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
          const left = len - along
          if (travel < left) {
            along += travel
            travel = 0
          } else {
            travel -= left
            leg++
            along = 0
          }
        }
        const a = path[Math.min(leg, path.length - 1)],
          b = path[Math.min(leg + 1, path.length - 1)]
        const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1
        const t = Math.min(1, along / len)
        pose.x = a[0] + (b[0] - a[0]) * t
        pose.y = a[1] + (b[1] - a[1]) * t
        pose.z = a[2] + (b[2] - a[2]) * t
        const flatLen = Math.hypot(b[0] - a[0], b[2] - a[2])
        if (flatLen > 0.2) {
          const want = Math.atan2(b[0] - a[0], -(b[2] - a[2]))
          pose.heading += wrap(want - pose.heading) * Math.min(1, dt * 5)
        }
        pose.pitch += (0 - pose.pitch) * Math.min(1, dt * 3)
        return { ...pose }
      }
      settle += dt
      pose.heading += wrap(s.heading - pose.heading) * Math.min(1, dt * 4)
      pose.pitch += (s.pitch - pose.pitch) * Math.min(1, dt * 4)
      if (settle > 1.2) {
        pose.heading = s.heading
        pose.pitch = s.pitch
        path = undefined
      }
      return { ...pose }
    },
  }
}
