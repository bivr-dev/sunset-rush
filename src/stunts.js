import {clamp,PI} from './world.js'

export const ramps=[
  {x:32,z:135,yaw:0},{x:32,z:-133,yaw:0},
  {x:-354,z:-48,yaw:PI/2},{x:-421,z:336,yaw:-PI/2}
]
export function rampAt(p) {
  for(const ramp of ramps){
    const dx=p.x-ramp.x,dz=p.z-ramp.z
    if(Math.abs(dx)>6||Math.abs(dz)>6)continue
    const c=Math.cos(ramp.yaw),s=Math.sin(ramp.yaw)
    const along=dx*s-dz*c
    if(Math.abs(dx*c+dz*s)>3.45||Math.abs(along)>4.6)continue
    return {ramp,along}
  }
}
export const rampSurface=along=>.05+(along+4.6)/9.2*1.68
export function walkRamp(p){
  const spot=rampAt(p)
  const ground=spot?rampSurface(spot.along):0
  const change=(p.rampHeight||0)-ground
  if(change>.1||p.height>0||p.vy)p.height=Math.max(0,p.height+change)
  p.rampHeight=ground
}
export function stunt(p){
  if(p.onFoot||p.vy||p.air>0)return
  const spot=rampAt(p)
  if(!spot){p.rampHeight=0;return}
  const {ramp,along}=spot
  const pace=p.speed*Math.cos(ramp.yaw-p.yaw)
  if(along>=3.6&&pace>=12.5){
    p.vy=clamp(pace*.37,8,13)
    p.height=1.6
    p.air=.001
    p.rampHeight=0
    return ramp
  }
  p.rampHeight=clamp((along+4.6)/9)*1.66
}
