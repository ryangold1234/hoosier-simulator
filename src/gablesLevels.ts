// Use the counter floor as the datum. Dimensions inferred from Bloomington
// gallery 9, which shows the framed divider and stairs on the right.
export const stairs = { left: 0.05, right: 1.93, count: 6, run: 0.3, rise: 0.17 }
export const entryY = -stairs.count * stairs.rise

export function floorHeight(x: number, z: number, previous: number) {
  if (Math.abs(x) >= 4.52 || z <= -5 || z >= 5.32) return
  const inLane = x > stairs.left + 0.19 && x < stairs.right - 0.19
  if (!inLane && Math.abs(z) < 0.26) return
  if (z <= 0) return 0
  if (z >= stairs.count * stairs.run + 0.15) return entryY
  if (!inLane) {
    if (x > stairs.left - 0.22 && x < stairs.right + 0.22) return
    return entryY
  }
  const height = -Math.min(stairs.count, Math.floor(z / stairs.run)) * stairs.rise
  if (Math.abs(height - previous) <= stairs.rise + 0.001) return height
}
