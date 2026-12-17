import {kitFor} from './tuning.js'
import { clamp, damp, isRoad, SPAWN, LIMITS } from './world.js'

export const fleet = {
  bike: { name:'Mako 650', vmax:47, pull:16, agility:1.24 },
  boat: { name:'Skipper', vmax:28, pull:8, agility:.62 },
  solar: { name:'Solar 96', vmax:45, pull:14.7, agility:1.09 },
  comet: { name:'Comet GT', vmax:43, pull:12, agility:1 },
  classic: { name:'Malibu 72', vmax:39, pull:10, agility:.96 },
  sedan: { name:'Paloma', vmax:34, pull:9, agility:1.05 },
  taxi: { name:'Cabbie', vmax:37, pull:11, agility:1.12 },
  van: { name:'Surf Van', vmax:31, pull:8, agility:.87 },
  patrol: { name:'Interceptor', vmax:42, pull:11, agility:1 }
}
export function carState(car={...SPAWN,kind:'comet',paint:0xff343f}) {
  return { ...car, onFoot:false, speed:0, steer:0, slip:0, brake:false, boost:false, drifting:false, fuel:1, height:0, vy:0, air:0 }
}
export function drive(p,i,dt) {
  const tune=fleet[p.kind],kit=kitFor(p)
  const road=isRoad(p.x,p.z)
  const loose=p.x>18 && Math.abs(p.z)>12
  const v=Math.abs(p.speed)
  p.steer=damp(p.steer,i.turn,i.turn===0?13:8,dt)
  p.brake=i.gas<0&&p.speed>0 || i.hand
  p.drifting=!!(i.hand && v>7 && (Math.abs(p.steer)>.2||Math.abs(p.slip)>.2) && p.height<=.01)
  p.boost=!!(i.boost && !i.hand && i.gas>=0 && p.speed>=0 && p.fuel>.002 && !p.empty)
  if (p.boost) p.fuel=clamp(p.fuel-dt*.31*kit.fuel)
  else p.fuel=clamp(p.fuel+dt*(p.drifting?.24:.069))
  if (p.fuel<.003) p.empty=true
  if (p.fuel>.22 || !i.boost) p.empty=false
  const engine=(1+(p.tune||0)*.086)*(p.burning?.44:(p.hp??100)<32?.8:1)
  const limit=tune.vmax*engine*kit.vmax*(loose?.55:road||p.height>0?1:.8)+(p.boost?12*kit.boost:0)
  if (p.height<=.01) {
    if(i.hand) p.speed=damp(p.speed,0,p.drifting?.62*kit.hold:3.3*kit.brake,dt)
    else if(p.boost)p.speed+=dt*23*kit.boost
    else if(i.gas)
      p.speed+=dt*i.gas*(p.speed*i.gas<0?24*kit.brake:tune.pull*engine*kit.pull*(i.gas<0?.72:1-.54*clamp(v/limit)))
    else p.speed=Math.sign(p.speed)*Math.max(0,v-dt*(2.9+.075*v))
    // Easing out of boost must never undo active braking.
    if(p.speed>limit){
      const cap=v>limit?damp(v,limit,2.7,dt):limit
      p.speed=i.gas<0||i.hand?Math.min(p.speed,cap):cap
    }
    p.speed=Math.max(p.speed,-14)
    const grip=clamp(1.98-v*.026,.97,1.7)*Math.min(1,v/5)*tune.agility*kit.turn
    p.yaw+=p.steer*grip*dt*Math.sign(p.speed)*(p.drifting?1.67:1)
    const slide=-p.steer*Math.sign(p.speed)*(p.drifting?.68*kit.slide:clamp(v*.004,0,.14)*kit.slip)
    p.slip=damp(p.slip,slide,p.drifting?5:7.2,dt)
  }
  p.x+=Math.sin(p.yaw+p.slip)*p.speed*dt
  p.z-=Math.cos(p.yaw+p.slip)*p.speed*dt
  if(p.vy || p.height>0) {
    p.vy-=19*dt
    p.height+=p.vy*dt
    p.air+=dt
    if(p.height<=0){ p.height=0; p.vy=0 }
  }
}
export function keepInTown(p) {
  const gap=p.onFoot?.5:1.45
  const pier=p.x>52 && Math.abs(p.z)<=10.5
  const x=clamp(p.x,LIMITS.west+gap,(pier?LIMITS.pier:LIMITS.east)-gap)
  const z=clamp(p.z,(pier?-10.5:LIMITS.north)+gap,(pier?10.5:LIMITS.south)-gap)
  if(x!==p.x || z!==p.z) {
    const v=Math.abs(p.speed)
    p.x=x; p.z=z
    if(!p.onFoot)p.speed*=-.25
    return v
  }
  return 0
}
