import { streetGuide } from './navigation.js'
import { angleDelta, clamp } from '../world.js'
import { createSearch } from './search.js'

const flank = [0, -1.3, 1.3, -2.45, 2.45]

function dispatch(unit, index, player, xs, zs, cars, map, parked) {
  let best = Infinity
  let spawn
  function consider(x, z, yaw, score) {
    if (score >= best || Math.hypot(x - player.x, z - player.z) < 26) return
    if (cars.some(c => c.active && Math.hypot(x - c.x, z - c.z) < 6)) return
    if (parked?.some(c=>c.active&&Math.hypot(x-c.x,z-c.z)<6))return
    if (!map.clear({ x, z }, x, z, 2.5)) return
    best = score
    spawn = { x, z, yaw }
  }
  for (const offset of [0, Math.PI / 2, -Math.PI / 2, Math.PI]) {
    const angle = player.yaw + flank[index] + offset
    const radius = index ? 60 + index * 6 : 34
    const gx = player.x - Math.sin(angle) * radius
    const gz = player.z + Math.cos(angle) * radius
    const bias = Math.abs(offset) * 18
    const vx = clamp(gx, xs[0], xs.at(-1))
    const vz = clamp(gz, zs[0], zs.at(-1))
    for (const lane of [2.5, 7.5]) {
      const north = vz > player.z
      for (const road of xs) {
        const x = road + (north ? lane : -lane)
        consider(x, vz, north ? 0 : Math.PI, bias + Math.hypot(x - gx, vz - gz))
      }
      const east = vx < player.x
      for (const road of zs) {
        const z = road + (east ? lane : -lane)
        consider(vx, z, east ? Math.PI / 2 : -Math.PI / 2, bias + Math.hypot(vx - gx, z - gz))
      }
    }
  }
  if (!spawn) return false
  Object.assign(unit, spawn, { active: true, lights: true, brake: false, speed: clamp(Math.abs(player.speed), 10, 23), steer: 0 })
  return true
}

function passTraffic(car, cars, turn, side) {
  const fx = Math.sin(car.yaw)
  const fz = -Math.cos(car.yaw)
  let nearest = 7 + car.speed * .45
  for (const other of cars) {
    if (!other.active || other === car) continue
    const x = other.x - car.x
    const z = other.z - car.z
    const ahead = x * fx + z * fz
    const across = z * fx - x * fz
    if (ahead < 1 || ahead > nearest || Math.abs(across) > 2.75) continue
    if (Math.abs(turn) > .8 && ahead > 5) continue
    const steer = Math.abs(across) < .3 ? side : -Math.sign(across)
    const dodge = Math.atan2(3.9 - Math.abs(across), ahead)
    if (Math.abs(turn) < dodge || turn * steer < 0) turn = steer * dodge
    nearest = ahead
  }
  return turn
}

function advance(car, cars, map, ds) {
  const fx = Math.sin(car.yaw)
  const fz = -Math.cos(car.yaw)
  let nx = car.x + fx * ds
  let nz = car.z + fz * ds
  for (const other of cars) {
    if (!other.active || other === car) continue
    const x = nx - other.x
    const z = nz - other.z
    if (Math.abs(x) > 5 || Math.abs(z) > 5) continue
    const dist = Math.hypot(x, z)
    if (dist < .001) continue
    const self = Math.abs(x * fx + z * fz) / dist
    const body = Math.abs(x * Math.sin(other.yaw) - z * Math.cos(other.yaw)) / dist
    const gap = 2.2 + 1.25 * (self + body)
    if (dist >= gap) continue
    nx += x * (gap / dist - 1)
    nz += z * (gap / dist - 1)
    car.speed = Math.min(car.speed, other.speed + 4)
  }
  if (map.inside(nx, nz) && map.clear(car, nx, nz, 2.15)) {
    car.x = nx
    car.z = nz
  } else car.speed = 0
}

export function createPursuit({ xs, zs, solids, patrols, cars }) {
  const map = streetGuide(xs, zs, solids)
  const search=createSearch(map,cars)
  let heat = 0, escape = 0, busted = 0, time = 0, reinforcement = 0
  let lastIncident=-Infinity

  function provoke(level,source) {
    if(level>=3&&source!==undefined){
      const elapsed=time-lastIncident
      if(heat>=3&&elapsed>=1.5&&elapsed<22)level=Math.max(level,heat+1)
      if(elapsed>=1.5)lastIncident=time
    }
    heat = Math.max(heat, clamp(Math.round(level), 1, patrols.length))
    escape = 0
    search.report(source)
  }

  function clear() {
    heat = escape = busted = reinforcement = 0
    lastIncident=-Infinity
    search.clear()
    for (const car of patrols) {
      car.lights=false
      if(!car.wreck&&!car.burning)car.active=false
    }
  }

  function chase(car, player, i, dt) {
    const x = player.x - car.x
    const z = player.z - car.z
    const distance = Math.hypot(x, z)
    const direct = map.clear(car, player.x, player.z, 2.15)
    const pace = Math.abs(player.speed)
    let target = player
    let formation = Infinity
    if (!direct) {
      target = map.via(car, player, time)
    } else if (i && player.speed > 7) {
      const fx = Math.sin(player.yaw)
      const fz = -Math.cos(player.yaw)
      const trail = i > 2 ? 9 : 0
      const ahead = Math.max(8, player.speed * .55) - trail
      const side = Math.sign(flank[i]) * (i > 2 ? 5.8 : 4.2)
      const tx = player.x + fx * ahead - fz * side
      const tz = player.z + fz * ahead + fx * side
      const behind = x * fx + z * fz - trail
      if (behind >= -6 && map.inside(tx, tz) && map.clear(car, tx, tz, 2.15)) {
        target = { x: tx, z: tz }
        formation = Math.max(0, player.speed + behind * .95)
      }
    }
    let turn = angleDelta(car.yaw, Math.atan2(target.x - car.x, car.z - target.z))
    if (distance > 6) turn = passTraffic(car, cars, turn, Math.sign(flank[i]) || -1)
    const steering = (3.65 - car.speed * .059) * dt
    const near = player.onFoot ? 2.85 : 4.62
    const approach = Math.sqrt(28 * Math.max(0, distance - near))
    const corner = 42 / (1 + Math.abs(turn) * 3.3)
    let desired = Math.min(pace + approach, corner, 24 + heat * 3.3, formation)
    if (!direct) desired = Math.min(desired, Math.sqrt(24 * Math.hypot(target.x - car.x, target.z - car.z)))
    if (distance <= near && pace < 2) desired = 0
    car.steer = clamp(turn * 2, -1, 1)
    car.brake = desired < car.speed - .2 || desired < .1
    car.yaw += clamp(turn, -steering, steering)
    car.speed += clamp(desired - car.speed, -19 * dt, 10.6 * dt)
    advance(car, cars, map, Math.min(car.speed * dt, Math.max(0, distance - near)))
    return distance
  }

  function step(dt, player, life, parked) {
    if (!heat || busted >= 1) return
    time += dt
    reinforcement -= dt
    const sight=life?search.update(dt,player,life,heat,parked):null
    let close = sight?.close||false
    let seen = sight?.visible||false
    for (let i = 0; i < heat; i++) {
      const car = patrols[i]
      if (car.burning||car.wreck||car.hold>0)continue
      if (!car.active && reinforcement <= 0 && dispatch(car, i, sight?.lead??player, xs, zs, cars, map, life?parked:null)) reinforcement = 1.25
      if (!car.active) continue
      const target=sight&&!seen?search.sector(car,i):player
      const distance = chase(car, target, i, dt)
      if(life)continue
      if (distance > 54 + heat * 5) continue
      if (!map.clear(car, player.x, player.z)) continue
      seen = true
      if (distance < (player.onFoot ? 3.7 : 5.05) && Math.abs(player.speed) < 5.5) close = true
    }
    busted = clamp(busted + dt * (close ? 1 / (2.3 - .12 * heat) : -.95), 0, 1)
    const duration=life?5.4+heat*.94:4.8+heat*.45
    escape = clamp(escape + dt * (seen ? -.58 : (sight?.escapeSpeed??1)/duration), 0, 1)
    if (escape >= 1) clear()
  }

  return {step,provoke,clear,get heat(){return heat},get escape(){return escape},get busted(){return busted},
    get searching(){return search.searching},get lastSeen(){return search.last}}
}
