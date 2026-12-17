import { createPursuit } from './traffic/pursuit.js'
import { random, SPAWN } from './world.js'

const dx = [0, 1, 0, -1]
const dz = [-1, 0, 1, 0]
const quarter = Math.PI / 2
const bend = 13
const paint = [0x0d97ba, 0xffb950, 0xe1e6e6, 0x477cb6, 0xa690ce, 0xc74552, 0x355270, 0x42beaa, 0xf19474, 0xf5e7bd]
const models = ['sedan', 'classic', 'taxi', 'van', 'sedan', 'comet', 'sedan', 'classic']

export function signalPhase(t, x, z) {
  const phase = (t + Math.abs((x + z) / 32) + 10) % 16
  return phase < 6.6 ? 'ns' : phase < 8 ? 'yellowNS' : phase < 14.6 ? 'ew' : 'yellowEW'
}

function vehicle(id, kind, paint) {
  return { id, kind, paint, x: 0, z: 0, yaw: 0, speed: 0, steer: 0, active: false, brake: false, lights: false }
}

function position(driver) {
  const { car, node, d, turn, lane, s, change } = driver
  const x = node.x - bend * dx[d]
  const z = node.z - bend * dz[d]
  car.yaw = quarter * d
  car.steer = 0
  if (s > 0 && turn) {
    const r = bend - lane * turn
    car.steer = turn
    car.yaw += turn * s / r
    car.x = x - turn * (bend * dz[d] + r * Math.cos(car.yaw))
    car.z = z + turn * (bend * dx[d] - r * Math.sin(car.yaw))
  } else {
    let offset = lane
    if (change) {
      const t = (s - change.start) / change.length
      offset += change.delta * t * t * (3 - 2 * t)
      car.yaw += Math.atan(6 * t * (1 - t) * change.delta / change.length)
      car.steer = Math.sign(change.delta) * (1 - 2 * t)
    }
    car.x = x + s * dx[d] - offset * dz[d]
    car.z = z + s * dz[d] + offset * dx[d]
  }
}

function passPlayer(driver, player, cars) {
  const { d, s, lane, car } = driver
  const x = player.x - car.x
  const z = player.z - car.z
  const gap = x * dx[d] + z * dz[d]
  if (s > -17 || gap < 9 || gap > 34 || Math.abs(x * dz[d] - z * dx[d]) > 2.35) return
  const delta = 10 - 2 * lane
  const tx = car.x - dz[d] * delta
  const tz = car.z + dx[d] * delta
  for (const other of cars) {
    if (other !== car && other.active && Math.hypot(tx - other.x, tz - other.z) < 19) return
  }
  driver.change = { start: s, length: Math.min(16, gap * .86), delta }
}

function maxFollowingSpeed(car, other, fx, fz, cap, buffer = 6.3) {
  const x = other.x - car.x
  const z = other.z - car.z
  if (Math.abs(x) > 30 || Math.abs(z) > 30) return cap
  const ahead = x * fx + z * fz
  if (ahead < 0 || Math.abs(x * fz - z * fx) > 2.35) return cap
  const lead = Math.max(0, other.speed * Math.cos(car.yaw - other.yaw))
  const gap = ahead - buffer
  return Math.min(cap, Math.sqrt(Math.max(0, lead * lead + 12 * gap)))
}

export function createTraffic({ xs, zs, solids = [], seed = 1996 }) {
  const rng = random(seed)
  const choose = a => a[Math.floor(rng() * a.length)]
  const grid = xs.map(x => zs.map(z => ({ x, z, lock: null })))
  const roads = []
  grid.forEach((column, i) => column.forEach((node, j) => {
    node.exit = dx.map((v, d) => grid[i + v]?.[j + dz[d]])
    node.exit.forEach((next, d) => {
      if (!next) return
      const length = Math.hypot(node.x - next.x, node.z - next.z)
      roads.push({ from: node, node: next, d, length })
    })
  }))

  function plan(driver, node, d, s) {
    const { lane } = driver
    let turn = lane === 7.5 ? 1 : -1
    if (node.exit[d] && (rng() < .64 || !node.exit[(d + turn + 4) % 4])) turn = 0
    else if (!node.exit[(d + turn + 4) % 4]) turn *= -1
    const length = turn ? quarter * (bend - turn * lane) : bend * 2
    Object.assign(driver, { node, d, s, turn, length })
  }

  const cars = []
  const drivers = []
  function place(driver, road, lane, distance) {
    const { car } = driver
    driver.lane = lane
    plan(driver, road.node, road.d, bend - distance)
    position(driver)
    car.speed = driver.cruise * .85
    car.active = true
  }

  const coast = roads.filter(r => r.node.x === xs.at(-1) && r.from.z === zs.findLast(z => z < SPAWN.z))
  for (let i = 0; i < 62; i++) {
    const kind = i === 0 ? 'taxi' : i === 1 ? 'classic' : choose(models)
    const car = vehicle('street-' + i, kind, kind === 'taxi' ? 0xffbe27 : i === 1 ? 0x20caba : choose(paint))
    const driver = { car, cruise: 10 + rng() * 5, blocked: 0, change: null }
    const opening = i < 2 && coast.find(r => r.d === (i === 0 ? 2 : 0))
    if (opening) {
      place(driver, opening, 7.5, i === 0 ? 85 : 70)
    } else {
      for (let attempt = 0; attempt < 70; attempt++) {
        const road = choose(roads)
        place(driver, road, rng() < .48 ? 7.5 : 2.5, 22 + rng() * (road.length - 44))
        if (Math.hypot(car.x - SPAWN.x, car.z - SPAWN.z) > 48 &&
            !cars.some(c => Math.hypot(c.x - car.x, c.z - car.z) < 16)) break
        car.active = false
      }
      if (!car.active) continue
    }
    drivers.push(driver)
    cars.push(car)
  }
  const patrols = Array.from({ length: 5 }, (_, i) => vehicle('unit-' + i, 'patrol', 0xf8f5ec))
  cars.push(...patrols)
  const pursuit = createPursuit({ xs, zs, solids, patrols, cars })
  let time = 0

  function stopped(car,dt,player,driver,parked){
    if(car.hold>0)car.hold=Math.max(0,car.hold-dt)
    if(!car.active)return true
    if(!car.wreck&&!car.burning&&!(car.hold>0))return false
    car.speed=0
    car.brake=true
    if(car.burning||car.wreck)car.lights=false
    if(!car.wreck)return true
    car.wreckAge=(car.wreckAge||0)+dt
    if(car.wreckAge<12||Math.hypot(player.x-car.x,player.z-car.z)<72)return true
    if(driver){
      const road=choose(roads)
      const gx=(road.node.x+road.from.x)/2,gz=(road.node.z+road.from.z)/2
      if(Math.hypot(player.x-gx,player.z-gz)<112)return true
      const near=o=>o.active&&Math.hypot(o.x-gx,o.z-gz)<19
      if(cars.some(near)||parked.some(near))return true
      driver.change=null
      driver.blocked=0
      place(driver,road,2.5,road.length/2)
    }else car.active=false
    Object.assign(car,{wreck:false,burning:0,hp:100,brake:false,wreckAge:0})
    delete car.wreckAt
    return true
  }

  function drive(driver, dt, player, parked, life) {
    const { car, node, d, s, turn } = driver
    if (!car.active || life&&stopped(car,dt,player,driver,parked)) {
      if (node.lock === car) node.lock = null
      return
    }
    const untilBend = Math.max(0, -s)
    const corner = turn ? Math.sqrt((bend - turn * driver.lane) * 5.6 + 11 * untilBend) : driver.cruise
    let desired = Math.min(driver.cruise, corner)
    if (s < 0 && s > -30 && node.lock !== car) {
      const phase = signalPhase(time, node.x, node.z)
      if (!node.lock && phase === (d % 2 ? 'ew' : 'ns')) {
        if (s > -11) node.lock = car
      } else {
        desired = Math.min(desired, Math.sqrt(11 * Math.max(0, untilBend - 2.8)))
      }
    }
    const fx = Math.sin(car.yaw)
    const fz = -Math.cos(car.yaw)
    if (!driver.change && Math.abs(player.speed) < 5) passPlayer(driver, player, cars)
    if (!driver.change) desired = maxFollowingSpeed(car, player, fx, fz, desired, player.onFoot ? 5.5 : 11.5)
    for (const carAhead of parked) {
      if (carAhead===player || !carAhead.active || Math.abs(car.x-carAhead.x)>36 || Math.abs(car.z-carAhead.z)>36)continue
      if (!driver.change) passPlayer(driver,carAhead,cars)
      if (!driver.change) desired=maxFollowingSpeed(car,carAhead,fx,fz,desired)
    }
    for (const other of cars) {
      if (other.active && other !== car) desired = maxFollowingSpeed(car, other, fx, fz, desired)
    }
    car.brake = desired < car.speed - .15 || desired < .1
    car.speed += Math.min(3.5 * dt, Math.max(-8.2 * dt, desired - car.speed))
    driver.blocked = car.speed < .15 ? driver.blocked + dt : 0
    if (driver.blocked > 4 && node.lock === car) node.lock = null
    driver.s += car.speed * dt
    if (driver.change && driver.s - driver.change.start >= driver.change.length) {
      driver.lane += driver.change.delta
      driver.change = null
      plan(driver, node, d, driver.s)
    } else if (driver.s >= driver.length) {
      if (node.lock === car) node.lock = null
      const direction = (d + turn + 4) % 4
      const next = node.exit[direction]
      const span = Math.abs(next.x - node.x) + Math.abs(next.z - node.z)
      plan(driver, next, direction, driver.s - driver.length - span + bend * 2)
    }
    position(driver)
  }

  return {
    cars,
    step(dt, player, parked = [], life) {
      time += dt
      if(life)for(const car of patrols)stopped(car,dt,player,null,parked)
      for (const driver of drivers) drive(driver, dt, player, parked, life)
      pursuit.step(dt, player, life, parked)
    },
    provoke: pursuit.provoke,
    clear: pursuit.clear,
    get heat() { return pursuit.heat },
    get escape() { return pursuit.escape },
    get busted() { return pursuit.busted },
    get searching() { return pursuit.searching },
    get lastSeen() { return pursuit.lastSeen },
  }
}
