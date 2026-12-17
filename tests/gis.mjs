import { createServer } from 'vite'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const original = globalThis.fetch
try {
  globalThis.fetch = async (path) => new Response(await fs.readFile('public' + path))
  const { loadWorld, cell, unit, districts, districtName } = await vite.ssrLoadModule('/src/world.ts')
  const { walkable } = await vite.ssrLoadModule('/src/site.ts')
  const { paved } = await vite.ssrLoadModule('/src/surfaces.ts')
  const { gardenTrees, gatePiers, gateX, gateZ, carillonView, towerPiers } =
    await vite.ssrLoadModule('/src/arboretumSite.ts')
  const { buildings, surfaces, roads } = await loadWorld()
  const sources = Object.fromEntries(
    ['iu', 'city', 'osm'].map((s) => [s, buildings.filter((b) => b.source === s).length]),
  )
  const levels = buildings.filter((b) => b.floors).length,
    lidar = buildings.filter((b) => b.lidar).length
  assert(sources.iu > 1000 && sources.city > 3300 && levels > 400 && lidar > 2500)
  assert(buildings.every((b) => !b.lidar || (b.h >= 2.5 && b.h < 77)))
  const rows = [...districts.values()].flatMap((d) => d.blocks)
  for (const [code, name] of [
    ['BL448', 'Fee Lane'],
    ['BL445', 'Heating Plant'],
    ['BL411', 'Chilled Water Plant'],
    ['BL451', 'Hodge Hall'],
    ['BL452', 'SPEA'],
  ]) {
    const b = buildings.find((b) => b.code === code)
    assert(b?.name.includes(name))
    assert(!rows.includes(b))
  }
  const { level } = await vite.ssrLoadModule('/src/site.ts')
  const { line, nearTrack, quadTrees } = await vite.ssrLoadModule('/src/northQuadSite.ts')
  const [a,b] = line.filter(([x]) => x > 640 && x < 680)
  const railHeight = (a[2]+b[2])/2
  assert(railHeight - 1 - level(660,-800) > 5 && walkable(660,-800))
  assert(nearTrack(660,-800))
  // The surveyed segment stops west of Eagleson. Check lateral clearance
  // against the road centreline, not a fictitious second bridge.
  const [endX,endZ] = line.at(-1)
  const segment = roads.filter(r => r.name?.includes('Eagleson')).flatMap(r =>
    r.p.slice(1).map((p,i)=>[r.p[i],p])).find(([[,z],[,v]])=>(z-endZ)*(v-endZ)<0)
  const [[u,v],[r,s]] = segment
  const roadX = u + (r-u)*(endZ-v)/(s-v)
  assert(roadX-endX > 10 && walkable(roadX,endZ))
  for (let x=657;x<=684;x+=.1) assert(walkable(x,-724),'double doors at '+x)
  for (let z=-724;z>=-730;z-=.1) assert(walkable(684,z),'Prebys left turn at '+z)
  for (const [x,z] of [[677,-722],[679,-725],[682,-726],[688,-726],[684,-731],[671.5,-726.5]])
    assert(!walkable(x,z),'Prebys wall at '+[x,z])
  assert(quadTrees().length > 200)
  for(const [x,z] of [[701,-730],[545,-790],[588,-720],[300,-934],[725,-689],[730,-680]]) assert(!walkable(x,z))
  for(let z=-701;z<=-673;z++) assert(walkable(728,z),'courtyard at '+z)
  for(const [x,z,label] of [[654,-755,'Prebys'],[643,-741,'Garage'],[614,-762,'Heating'],[300,-962,'Chilled']])
    assert(districtName(x,z).includes(label))
  assert(!walkable(678, -603) && !walkable(775, -598))
  for (const [x, z] of [
    [644.5, -557.4],
    [773.75, -559.85],
    [653.8, -606],
    [692.6, -561.8],
  ])
    assert(walkable(x, z))
  assert(districtName(644.5, -557.4).includes('Kelley'))
  assert(districtName(773.75, -559.85).includes('SPEA'))
  const hard = (x, z) =>
    paved(surfaces.get(cell(x, z)), x - unit * Math.floor(x / unit), z - unit * Math.floor(z / unit))
  assert(!rows.some((b) => ['BL161C', 'BL200C'].includes(b.code)), 'generic arboretum building')
  for (const x of [649.5, 653]) {
    for (let z = -575; z < -535; z += 0.1) assert.ok(walkable(x, z), 'blocked arboretum entrance at ' + [x, z])
  }
  for (const [a, b] of gatePiers) assert(!walkable(gateX + a, gateZ + b))
  assert(!walkable(gateX, -545.18))
  for (const [x, z] of towerPiers) assert(!walkable(x, z))
  assert(walkable(...carillonView) && hard(...carillonView))
  for (const [x, z] of gardenTrees) {
    for (const [a, b] of [
      [0, 0],
      [0.52, 0],
      [-0.52, 0],
      [0, 0.52],
      [0, -0.52],
    ]) {
      assert(!hard(x + a, z + b), 'tree overlaps paving at ' + [x, z])
    }
  }
  const walks = [...districts.values()].filter((d) => d.walks)
  assert(walks.length > 800)
  for (const d of walks)
    for (const layer of d.walks)
      for (const shape of layer)
        for (const ring of shape) assert(ring.length >= 6 && ring.every((n) => n >= 0 && n <= 11200))
  for (let z = -590; z >= -704; z -= 0.3) {
    assert(walkable(654, z), 'Fee Lane blocked at ' + z)
    assert(hard(654, z), 'Fee Lane pavement missing at ' + z)
  }
  for (let x = 641; x < 801; x += 0.3) {
    assert(walkable(x, -571.4), '10th Street blocked at ' + x)
    assert(hard(x, -571.4), '10th Street gap at ' + x)
  }
  for (const s of surfaces.values())
    for (const layer of s)
      for (const rings of layer)
        for (const ring of rings) {
          assert(ring.length >= 4 && ring.length % 2 === 0)
          assert(ring.every((p) => p >= -24 && p <= 11224))
        }
  // The island at the crosswalk on 10th remains planted between traffic lanes.
  assert(!hard(748, -567.8))
  assert(hard(749, -562.38))
  const report = {
    sources,
    levels,
    lidar,
    courtyards: buildings.reduce((n, b) => n + (b.holes?.length ?? 0), 0),
    surfaceTiles: surfaces.size,
    sidewalkTiles: walks.length,
    osmCenterlines: roads.length,
  }
  console.log(report)
  await fs.writeFile('reports/gis.json', JSON.stringify(report, null, 2))
} finally {
  globalThis.fetch = original
  await vite.close()
}
