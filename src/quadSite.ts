// Metres from the campus origin. Track follows the ridge in height.bin.
// The eastern approach bends south through the low strip at Eagleson.
export const railZ = (x: number) => -818 + 0.17 * (x - 540) + Math.max(0, x - 790) * 0.072
export const railStart = 154,
  railEnd = 1138
export const crossings = [657, 952]
export const railY = (x: number) =>
  x < 260
    ? 19.88 + (x - 260) * 0.011
    : x < 340
      ? 19.88 + (x - 260) * 0.06
      : x < 510
        ? 24.68 - (x - 340) * 0.03
        : x < 780
          ? 19.58 + (x - 510) * 0.004
          : x < 980
            ? 20.66 + (x - 780) * 0.055
            : 31.66 + (x - 980) * 0.006
export function trackGrade(x: number, z: number, ground: number) {
  const offset = Math.abs(z - railZ(x))
  if (x < railStart || x > railEnd || offset > 10) return ground
  const margin = Math.min(...crossings.map((u) => Math.abs(x - u)))
  const weight = Math.max(
    0,
    Math.min(1, (10 - offset) / 7, (margin - 10) / 6, (x - railStart) / 14, (railEnd - x) / 14),
  )
  return ground + (railY(x) - 0.2 - ground) * weight
}
export const bridgeLength = 124 * 0.3048
export const trainSpacing = 14.8
export const carCount = 9
export function trainState(seconds: number) {
  const x = railStart - 15 + ((seconds * 11.5 + 560) % 1400)
  const tail = x - trainSpacing * (carCount - 1)
  return { x, tail, warning: x > 195 && tail < 277, flash: Math.floor(seconds * 2) % 2 }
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
