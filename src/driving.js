import { clamp, damp, isRoad, SPAWN, LIMITS } from './world.js'

export const fleet = {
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
  const tune=fleet[p.kind]
  const road=isRoad(p.x,p.z)
  const loose=p.x>18 && Math.abs(p.z)>12
  const v=Math.abs(p.speed)
  p.steer=damp(p.steer,i.turn,i.turn===0?13:8,dt)
  p.brake=i.gas<0&&p.speed>0 || i.hand
  p.drifting=!!(i.hand && v>7 && (Math.abs(p.steer)>.2||Math.abs(p.slip)>.2) && p.height<=.01)
  p.boost=!!(i.boost && !i.hand && i.gas>=0 && p.speed>=0 && p.fuel>.002 && !p.empty)
  if (p.boost) p.fuel=clamp(p.fuel-dt*.31)
  else p.fuel=clamp(p.fuel+dt*(p.drifting?.24:.069))
  if (p.fuel<.003) p.empty=true
  if (p.fuel>.22 || !i.boost) p.empty=false
  const limit=tune.vmax*(loose?.55:road||p.height>0?1:.8)+(p.boost?12:0)
  if (p.height<=.01) {
    if(i.hand) p.speed=damp(p.speed,0,p.drifting?.62:3.3,dt)
    else if(p.boost)p.speed+=dt*23
    else if(i.gas)
      p.speed+=dt*i.gas*(p.speed*i.gas<0?24:tune.pull*(i.gas<0?.72:1-.54*clamp(v/limit)))
    else p.speed=Math.sign(p.speed)*Math.max(0,v-dt*(2.9+.075*v))
    if(p.speed>limit) p.speed=v>limit?damp(v,limit,2.7,dt):limit
    p.speed=Math.max(p.speed,-14)
    const grip=clamp(1.98-v*.026,.97,1.7)*Math.min(1,v/5)*tune.agility
    p.yaw+=p.steer*grip*dt*Math.sign(p.speed)*(p.drifting?1.67:1)
    const slide=-p.steer*Math.sign(p.speed)*(p.drifting?.68:clamp(v*.004,0,.14))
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
