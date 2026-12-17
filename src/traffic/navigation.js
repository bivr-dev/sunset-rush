import { LIMITS } from '../world.js'

const cell = 3

export function streetGuide(xs, zs, solids) {
  const west = xs[0] - 12
  const east = LIMITS.pier - 2
  const north = zs[0] - 12
  const south = zs.at(-1) + 12
  const width = Math.ceil((east - west) / cell) + 3
  const height = Math.ceil((south - north) / cell) + 3
  const size = width * height
  const blocked = new Uint8Array(size)
  const next = new Int32Array(size)
  const queue = new Int32Array(size)
  const neighbors = [1, -1, width, -width]
  const index = (x, z) => (Math.round((z - north) / cell) + 1) * width + Math.round((x - west) / cell) + 1
  const xAt = i => west + (i % width - 1) * cell
  const zAt = i => north + (Math.floor(i / width) - 1) * cell
  let goal = -1
  let refresh = 0

  for (let i = 0; i < size; i++) {
    if (!i || i < width || i >= size - width || i % width === 0 || i % width === width - 1) blocked[i] = 1
  }
  for (const { x, z, w, d } of solids) {
    const dx = w / 2 + 2.5
    const dz = d / 2 + 2.5
    const left = Math.max(0, Math.ceil((x - dx - west) / cell))
    const right = Math.min(width - 3, Math.floor((x + dx - west) / cell))
    const top = Math.max(0, Math.ceil((z - dz - north) / cell))
    const bottom = Math.min(height - 3, Math.floor((z + dz - north) / cell))
    for (let j = top; j <= bottom; j++) {
      for (let i = left; i <= right; i++) blocked[(j + 1) * width + i + 1] = 1
    }
  }

  for(let i=0;i<size;i++) if(xAt(i)>LIMITS.east-2&&Math.abs(zAt(i))>8)blocked[i]=1
  // A segment and box can separate along X, Z or the normal of the segment.
  function clear(a, x, z, pad = 0) {
    const rx = (x - a.x) / 2
    const rz = (z - a.z) / 2
    const midX = a.x + rx
    const midZ = a.z + rz
    const dx = Math.abs(rx)
    const dz = Math.abs(rz)
    for (const b of solids) {
      const u = midX - b.x
      const halfW = b.w / 2 + pad
      if (Math.abs(u) > halfW + dx) continue
      const v = midZ - b.z
      const halfD = b.d / 2 + pad
      if (Math.abs(v) > halfD + dz) continue
      if (Math.abs(u * rz - v * rx) <= halfW * dz + halfD * dx) return false
    }
    return true
  }

  function nearest(p) {
    const base = index(Math.max(west, Math.min(east, p.x)), Math.max(north, Math.min(south, p.z)))
    if (!blocked[base]) return base
    let best = -1
    let distance = Infinity
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        const k = base + j * width + i
        if (blocked[k] !== 0) continue
        const d = (xAt(k) - p.x) ** 2 + (zAt(k) - p.z) ** 2
        if (d < distance) {
          distance = d
          best = k
        }
      }
    }
    return best
  }

  // All units share a reverse breadth-first search from the most recent sighting.
  function flood(target, time) {
    goal = target
    refresh = time + .24
    next.fill(-1)
    next[goal] = goal
    queue[0] = goal
    let tail = 1
    for (let head = 0; head < tail; head++) {
      const i = queue[head]
      for (const offset of neighbors) {
        const j = i + offset
        if (blocked[j] || next[j] !== -1) continue
        next[j] = i
        queue[tail++] = j
      }
    }
  }

  function via(car, player, time) {
    const to = nearest(player)
    if (to < 0) return car
    if (to !== goal && time >= refresh) flood(to, time)
    let k = nearest(car)
    let best = -1
    for (let n = 0; n < 16 && k !== -1; n++) {
      if (!clear(car, xAt(k), zAt(k), 2.15)) break
      best = k
      if (k === goal) break
      k = next[k]
    }
    return best < 0 ? car : { x: xAt(best), z: zAt(best) }
  }

  return { clear, via, inside: (x, z) => x >= west && x <= east && (x<=LIMITS.east-2 || Math.abs(z)<=8) && z >= north && z <= south }
}
