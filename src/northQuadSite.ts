// Solid footprints for the north quad props built in northQuad.ts:
// [x0, x1, z0, z1].
export const northQuadBlocks: number[][] = [
  [671.3,671.7,-726.7,-726.3], [671.3,671.7,-737.5,-737.1],
  [668.9, 670.1, -751, -742.5], // CONRAD PREBYS CENTER wall
  [645.2, 646.6, -745.3, -744.1], // garage monument sign
  [650.5, 651.9, -803.8, -799.5], // Fee Lane rail bridge piers
  [667.9, 669.3, -800, -795.7],
  [263.4, 263.9, -886.2, -885.6], // Woodlawn crossing masts
  [250.7, 251.2, -896.6, -896],
]

export const line: [number, number, number][] = [
  [215, -900, 19.35],
  [257.3, -891.1, 19.6],
  [359.16, -866.59, 20.7],
  [480, -839.7, 20.05],
  [600, -813, 20],
  [642.53, -803.55, 19.95],
  [677.6, -795.9, 20.15],
  [760, -777.6, 20.45],
  [820, -764.4, 21.3],
  [880, -751, 22.3],
  [935, -738.8, 23.15],
]

export function nearTrack(x: number, z: number) {
  if (x < line[0][0]) return false
  for (let i = 1; i < line.length; i++) {
    const [u,v] = line[i]
    if (x > u) continue
    const [a,b] = line[i-1]
    return Math.abs(z - b - (v-b)*(x-a)/(u-a)) < 6
  }
  return false
}

export function quadTrees() {
  const points: number[][] = []
  for (const [x0, x1, z0, z1, pitch] of [
    [786, 941, -709, -593, 8],
    [538, 589, -690, -646, 7],
    [582, 718, -550, -456, 8],
    [645, 646, -735, -590, 10],
    [664, 665, -707, -585, 11],
    [726, 741, -706, -670, 7],
  ]) {
    for (let x = x0; x < x1; x += pitch)
      for (let z = z0; z < z1; z += pitch) {
        points.push([x + 1.7 * Math.sin(x * 2 + z), z + 1.9 * Math.cos(z * 3 - x)])
      }
  }
  return points
}
