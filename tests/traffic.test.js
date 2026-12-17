import test from 'node:test'
import assert from 'node:assert/strict'
import { createTraffic, signalPhase } from '../src/traffic.js'

const xs = [-576, -480, -384, -288, -192, -96, 0]
const zs = [-384, -288, -192, -96, 0, 96, 192, 288, 384]
const solids = xs.slice(1).flatMap(x => zs.slice(1).map(z => ({ x: x - 48, z: z - 48, w: 64, d: 64, h: 8 })))
const city = { xs, zs, solids, seed: 1996 }
const start = { x: 2.5, z: 244, yaw: 0, speed: 0, onFoot: false }
const gap = (a, b) => Math.hypot(b.x - a.x, b.z - a.z)
const tick = (traffic, player, seconds) => {
  for (let i = 0; i < seconds * 60; i++) traffic.step(1 / 60, player)
}

test('opening boulevard has moving cars in sight and a clear starting lane', () => {
  const traffic = createTraffic(city)
  const cars = traffic.cars.filter(c => c.active)
  assert.ok(cars.length >= 50)
  assert.ok(cars.every(c => gap(start, c) > 40))
  assert.ok(cars.filter(c => c.z < start.z && Math.abs(c.x) < 10 && gap(start, c) < 90).length >= 2)
  assert.equal(traffic.heat, 0)
  const phases = new Set(Array.from({ length: 120 }, (_, i) => signalPhase(i * .25, 0, 192)))
  assert.deepEqual(phases, new Set(['ns', 'ew', 'yellowNS', 'yellowEW']))
})

test('traffic follows the roads, turns, and leaves a claimed car alone', () => {
  const traffic = createTraffic(city)
  const claimed = traffic.cars.find(c => c.active)
  claimed.active = false
  const initial = traffic.cars.map(c => ({ ...c }))
  const turns = new Set()
  const distance = new Float32Array(initial.length)
  const previous = initial.map(c => ({ ...c }))
  for (let i = 0; i < 90; i++) {
    tick(traffic, start, 1)
    traffic.cars.forEach((c, k) => {
      if (!c.active) return
      const dx = Math.min(...xs.map(x => Math.abs(x - c.x)))
      const dz = Math.min(...zs.map(z => Math.abs(z - c.z)))
      assert.ok(Math.min(dx, dz) <= 10 && Number.isFinite(c.yaw), `off road at ${c.x}, ${c.z}`)
      if (Math.abs(Math.sin(c.yaw - initial[k].yaw)) > .9) turns.add(c.id)
      distance[k] += gap(previous[k], c)
      previous[k] = { ...c }
    })
  }
  assert.ok(turns.size >= 35)
  assert.ok(distance.filter(m => m > 180).length >= 48)
  assert.deepEqual(claimed, initial[0])
})

test('a patrol catches a stopped player and the arrest latches until reset', () => {
  const traffic = createTraffic(city)
  traffic.provoke(1)
  tick(traffic, start, 1)
  assert.equal(traffic.heat, 1)
  assert.equal(traffic.busted, 0)
  assert.ok(traffic.cars.some(c => c.active && c.kind === 'patrol' && c.lights))
  tick(traffic, start, 7)
  assert.equal(traffic.busted, 1)
  assert.ok(traffic.cars.some(c => c.active && c.kind === 'patrol' && gap(start, c) < 5))
  tick(traffic, { ...start, x: -370 }, 2)
  assert.equal(traffic.busted, 1)
  traffic.clear()
  assert.equal(traffic.busted, 0)
  assert.equal(traffic.heat, 0)
  assert.ok(!traffic.cars.some(c => c.lights))
})

test('a clean sprint outpaces the first patrol, with visible escape progress', () => {
  const player = { ...start }
  const traffic = createTraffic(city)
  traffic.provoke(1)
  let progress = 0
  for (let i = 0; i < 15 * 60 && player.z > -375; i++) {
    player.speed = Math.min(43, player.speed + 9 / 60)
    player.z -= player.speed / 60
    traffic.step(1 / 60, player)
    progress = Math.max(progress, traffic.escape)
    if (!traffic.heat) break
  }
  assert.ok(progress > .9)
  assert.equal(traffic.heat, 0)
  assert.equal(traffic.busted, 0)
  assert.equal(traffic.escape, 0)
})

test('escalation brings reinforcements and replaying the same input matches', () => {
  function play() {
    const traffic = createTraffic(city)
    const player = { ...start, speed: 22 }
    traffic.provoke(4)
    for (let n = 0; n < 420; n++) {
      player.z -= player.speed / 60
      traffic.step(1 / 60, player)
    }
    assert.equal(traffic.heat, 4)
    assert.ok(traffic.cars.filter(c => c.active && c.lights).length >= 3)
    return traffic.cars
  }
  assert.deepEqual(play(), play())
})

test('a parked player does not cause a permanent queue at the first intersection', () => {
  for (const seed of [1996, 1, 100, 75783, 55, 87]) {
    const traffic = createTraffic({ ...city, seed })
    const waits = new Map()
    let longest = 0
    let most = 0
    for (let i = 0; i < 1800; i++) {
      tick(traffic, start, .15)
      let queue = 0
      for (const car of traffic.cars) {
        if (!car.active) continue
        const stopped = car.speed < .1
        const wait = stopped ? (waits.get(car) || 0) + .15 : 0
        waits.set(car, wait)
        longest = Math.max(longest, wait)
        if (stopped && Math.abs(car.x - start.x) < 1.2 && car.z > start.z && car.z < 288) queue++
      }
      most = Math.max(most, queue)
    }
    assert.ok(most <= 1 && longest < 90, `seed ${seed} had ${most} queued and a longest wait of ${longest.toFixed(1)}s`)
  }
})

function body(car) {
  return [-1.22, 0, 1.22].map(k => ({ x: car.x + Math.sin(car.yaw) * k, z: car.z - Math.cos(car.yaw) * k }))
}

test('level five units keep distinct positions through a north to west pursuit', () => {
  let samples = 0
  let overlap = 0
  for (let seed = 0; seed < 20; seed++) {
    const traffic = createTraffic({ ...city, seed })
    const p = { ...start }
    traffic.provoke(5)
    for (let i = 0; i < 20 * 60; i++) {
      p.speed = Math.min(25, p.speed + 9 / 60)
      if (p.z > -2.5) p.z -= p.speed / 60
      else {
        p.x -= p.speed / 60
        p.yaw = -Math.PI / 2
      }
      traffic.step(1 / 60, p)
      if (i % 5) continue
      const units = traffic.cars.filter(c => c.active && c.kind === 'patrol').map(body)
      units.forEach((points, j) => {
        const contact = units.slice(0, j).some(other => points.some(a => other.some(b => gap(a, b) < 2.17)))
        if (contact) overlap++
        samples++
      })
    }
  }
  assert.ok(samples > 18000, 'five patrols should stay in pursuit for most of this route')
  assert.equal(overlap, 0, `${overlap} of ${samples} sampled patrols overlapped another unit`)
})
