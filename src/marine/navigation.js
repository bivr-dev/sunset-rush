import {clamp,damp} from '../world.js'
import {jetties,promenade,wheel,islands,islandProps,yachts,seaLimits,onDeck} from './chart.js'
import {obstructions} from '../island/terrain.js'
import {mast} from '../island/state.js'

const barriers=[...jetties,promenade,wheel]
const anchored=yachts.map(({x,z,k})=>({x,z:z-.24*k,w:3.12*k,d:7.48*k}))
const tower=islandProps.find(o=>o.tower)
const hull=[-1.47,0,1.26]
const border=.022
const mini=-8.1

export function throttle(p,input,dt){
  const pull=clamp(input.gas||0,-1,1),speed=Math.abs(p.speed)
  const rate=(p.personal?1.11:1)*(1+.075*(p.tune||0))*(p.burning?.37:(p.hp??100)<28?.76:1)
  p.boost=!!(input.boost&&!input.hand&&pull>=0&&p.speed>=0&&p.fuel>.001&&!p.empty&&!p.burning)
  p.fuel=clamp(p.fuel+dt*(p.boost?-.262:.092))
  if(p.fuel<.005)p.empty=true
  if(p.fuel>.223||!input.boost)p.empty=false
  const limit=28*rate+(p.boost?10:0)
  p.steer=damp(p.steer,clamp(input.turn||0,-1,1),7.8,dt)
  p.brake=!!(input.hand||pull<0&&p.speed>0)
  if(input.hand)p.speed=damp(p.speed,0,2.36,dt)
  else if(p.boost)p.speed+=dt*15
  else if(pull)p.speed+=dt*pull*(p.speed*pull<0?15:pull<0?5.4:9.4*rate*(1-.46*clamp(speed/limit)))
  else p.speed=Math.sign(p.speed)*Math.max(0,speed-dt*(1.87+.102*speed))
  if(p.speed>limit)p.speed=speed>limit?damp(speed,limit,1.42,dt):limit
  if(p.speed<mini)p.speed=mini
  const rudder=.7+.65*clamp(speed*.115)-.523*clamp((speed-10)/22)
  const turn=p.steer*rudder*(p.speed<-.5?-1:1)
  p.yaw+=turn*dt
  p.slip=damp(p.slip,-turn*.298*clamp(speed/17),3.26,dt)
  p.heel=damp(p.heel||0,-turn*.284*clamp(speed/18),5,dt)
  p.x+=Math.sin(p.yaw+p.slip)*p.speed*dt
  p.z-=Math.cos(p.yaw+p.slip)*p.speed*dt
}

function circleMove(p,x,z,ox,oz,r,fx=0,fz=0){
  const dx=x-ox,dz=z-oz
  const d2=dx*dx+dz*dz
  if(d2>=r*r)return 0
  const d=Math.sqrt(d2),nx=d>0?dx/d:1,nz=d>0?dz/d:0
  p.x+=nx*(r-d+border)
  p.z+=nz*(r-d+border)
  return clamp(-nx*fx-nz*fz)
}

function boxMove(p,x,z,b,r,fx=0,fz=0){
  const w=b.w*.5,d=b.d*.5
  const dx=x-b.x,dz=z-b.z
  if(Math.abs(dx)>=w+r||Math.abs(dz)>=d+r)return 0
  if(Math.abs(dx)<w&&Math.abs(dz)<d){
    const ux=w-Math.abs(dx),uz=d-Math.abs(dz)
    if(ux<uz){
      const dir=Math.sign(dx)||1
      p.x+=dir*(ux+r+border)
      return clamp(-dir*fx)
    }
    const dir=Math.sign(dz)||1
    p.z+=dir*(uz+r+border)
    return clamp(-dir*fz)
  }
  return circleMove(p,x,z,b.x+clamp(dx,-w,w),b.z+clamp(dz,-d,d),r,fx,fz)
}

function coast(p,x,z,gap){
  p.x+=clamp(x,55+gap,seaLimits.east-gap)-x
  p.z+=clamp(z,seaLimits.north+gap,seaLimits.south-gap)-z
}

export function repel(p,boats,simulated=false){
  const yaw=p.yaw+(p.slip||0)
  const fx=Math.sin(yaw)*Math.sign(p.speed),fz=-Math.cos(yaw)*Math.sign(p.speed)
  const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
  let contact=0,other=null
  for(const k of hull){
    const r=k<0?.846:1.047
    const x=k*dx,z=k*dz
    let nx=p.x+x,nz=p.z+z
    coast(p,nx,nz,r)
    if(p.x+x!==nx||p.z+z!==nz){
      contact=Math.max(contact,p.x+x!==nx?Math.abs(fx):Math.abs(fz))
    }
    for(const b of barriers)contact=Math.max(contact,boxMove(p,p.x+x,p.z+z,b,r,fx,fz))
    for(const b of anchored)contact=Math.max(contact,boxMove(p,p.x+x,p.z+z,b,r,fx,fz))
    for(const isle of islands)contact=Math.max(contact,circleMove(p,p.x+x,p.z+z,isle.x,isle.z,isle.r+r,fx,fz))
    for(const boat of boats){
      if(boat===p||!boat.active||Math.abs(p.x-boat.x)>6||Math.abs(p.z-boat.z)>6)continue
      const u=Math.sin(boat.yaw),v=-Math.cos(boat.yaw)
      for(const n of hull){
        const hit=circleMove(p,p.x+x,p.z+z,boat.x+u*n,boat.z+v*n,r+1,fx,fz)
        if(hit>contact){contact=hit;other=boat}
      }
    }
  }
  const force=Math.abs(p.speed)*contact
  if(contact>0){
    p.speed*=1-contact*(simulated?.82:1.16)
    p.slip*=.53
  }
  return {force,other}
}

// Pedestrian shoreline handling is separate from the driving world's curb clamp.
export function walkWater(p,boats){
  p.z=clamp(p.z,seaLimits.north,seaLimits.south)
  p.x=Math.min(seaLimits.east,p.x)
  let ground
  if(Math.abs(p.z)<2.06&&p.x>115.88&&p.x<118.38)ground=promenade.y
  if(onDeck(p,promenade)&&!p.swim&&p.x<117.12&&Math.abs(p.z)<10.38){
    if(p.x<116.21)return false
    if(Math.abs(p.z)>=2.06)p.x=Math.min(p.x,117.02)
    ground=promenade.y
  }
  if(ground==null){
    if(p.x>52.1){
      boxMove(p,p.x,p.z,wheel,.34)
      if(Math.abs(p.z)>=2.06)boxMove(p,p.x,p.z,promenade,.34)
    }
    const pier=jetties.find(d=>onDeck(p,d,.11))
    if(pier)ground=pier.y
    else if(p.x<55.9){
      if(p.x<53.33)return false
      ground=.035
    }
  }
  if(ground==null){
    const isle=islands.find(o=>Math.hypot(o.x-p.x,o.z-p.z)<o.r-.19)
    if(isle){
      ground=.234
      for(const o of islandProps)circleMove(p,p.x,p.z,o.x,o.z,o.r+.37)
    }
  }
  if(ground!=null&&p.x>146&&p.z>314){
    for(const o of obstructions){
      if(o.r)circleMove(p,p.x,p.z,o.x,o.z,o.r+.31)
      else boxMove(p,p.x,p.z,o,.31)
    }
  }
  if(ground==null){
    for(const b of anchored)boxMove(p,p.x,p.z,b,.46)
    for(const boat of boats)if(boat.active&&Math.abs(boat.x-p.x)<5&&Math.abs(boat.z-p.z)<5){
      for(const k of hull)circleMove(p,p.x,p.z,boat.x+Math.sin(boat.yaw)*k,boat.z-Math.cos(boat.yaw)*k,1.317)
    }
  }
  p.groundY=ground
  p.swim=ground==null
  if(p.swim){p.height=p.vy=p.rampHeight=0;p.crouch=false}
  return true
}

const near=(unit,target,o,extent)=>{
  const dx=target.x-unit.x,dz=target.z-unit.z,d2=dx*dx+dz*dz
  const k=clamp(((o.x-unit.x)*dx+(o.z-unit.z)*dz)/(d2||1))
  return Math.hypot(unit.x+k*dx-o.x,unit.z+k*dz-o.z)<extent
}
export function occluded(unit,target){
  return near(unit,target,tower,tower.r)||near(unit,target,mast,1.44)||yachts.some(o=>near(unit,target,o,o.k*1.42))||
    Math.min(unit.z,target.z)<-7&&Math.max(unit.z,target.z)>-7&&Math.min(unit.x,target.x)<104&&
      Math.max(unit.x,target.x)>54&&[60,70,80,90,100].some(x=>near(unit,target,{x,z:-8},4.45))
}
export function clear(x,z,r=3.55){
  if(x<55+r||x>seaLimits.east-r||Math.abs(z)>398-r)return false
  const test=b=>Math.abs(x-b.x)<b.w*.5+r&&Math.abs(z-b.z)<b.d*.5+r
  return !barriers.some(test)&&!anchored.some(test)&&!islands.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+r)
}
