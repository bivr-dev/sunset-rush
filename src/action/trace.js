import {clamp,elevation} from '../world.js'

export function floorAt(p){
  return elevation(p.x,p.z)+(p.rampHeight||0)+(p.height||0)
}
export function chest(p){
  if(p.rangeTarget)return {x:p.x,y:p.centerY,z:p.z}
  return {x:p.x,y:floorAt(p)+(p.kind&&!p.onFoot?.74:p.crouch?.83:1.15*(p.scale||1)),z:p.z}
}

function slab(x,y,z,vx,vy,vz,width,height,depth,range){
  let near=0,far=range
  if(Math.abs(vx)<1e-7){
    if(Math.abs(x)>width)return Infinity
  }else{
    const a=(-width-x)/vx,b=(width-x)/vx
    near=Math.max(near,Math.min(a,b))
    far=Math.min(far,Math.max(a,b))
    if(near>far)return Infinity
  }
  if(Math.abs(vz)<1e-7){
    if(Math.abs(z)>depth)return Infinity
  }else{
    const a=(-depth-z)/vz,b=(depth-z)/vz
    near=Math.max(near,Math.min(a,b))
    far=Math.min(far,Math.max(a,b))
    if(near>far)return Infinity
  }
  if(Math.abs(vy)<1e-7){
    if(y<0||y>height)return Infinity
  }else{
    const a=-y/vy,b=(height-y)/vy
    near=Math.max(near,Math.min(a,b))
    far=Math.min(far,Math.max(a,b))
  }
  return near<=far?near:Infinity
}

function wallDistance(game,origin,vx,vy,vz,len){
  if(!game.solids){
    const pt={}
    for(let i=.16;i<len;i+=.24){
      pt.x=origin.x+i*vx;pt.z=origin.z+i*vz
      if(game.field.collides(pt,.1))return i
    }
    return Infinity
  }
  const mx=origin.x+vx*len*.5,mz=origin.z+vz*len*.5
  const w=Math.abs(vx)*len*.5,d=Math.abs(vz)*len*.5
  let hit=Infinity
  for(const b of game.solids){
    if(Math.abs(b.x-mx)>w+b.w*.5||Math.abs(b.z-mz)>d+b.d*.5)continue
    const q=slab(origin.x-b.x,origin.y,origin.z-b.z,vx,vy,vz,b.w*.5,b.h??20,b.d*.5,len)
    if(q<hit)hit=q
  }
  return hit
}

function carDistance(car,origin,vx,vy,vz,len){
  const dx=origin.x-car.x,dz=origin.z-car.z
  if(Math.abs(dx)>len+3||Math.abs(dz)>len+3)return Infinity
  const s=Math.sin(car.yaw),c=Math.cos(car.yaw)
  const x=c*dx+s*dz,z=-s*dx+c*dz,y=origin.y-floorAt(car)
  const tx=vx*c+vz*s,tz=vz*c-vx*s
  if(car.kind==='bike')return slab(x,y,z,tx,vy,tz,.38,1.11,1.12,len)
  if(car.kind==='boat')return slab(x,y,z,tx,vy,tz,1.08,1.2,2.5,len)
  if(car.kind==='ambulance'||car.kind==='firetruck')return slab(x,y,z,tx,vy,tz,1.11,car.wreck?1.18:2.71,2.66,len)
  const base=slab(x,y,z,tx,vy,tz,1.05,.95,2.34,len)
  const h=car.wreck?1.05:car.kind==='van'?2.16:car.kind==='comet'?1.29:1.5
  const roof=slab(x,y,z-.16,tx,vy,tz,.93,h,car.kind==='van'?1.93:1.32,len)
  return Math.min(base,roof)
}

function personDistance(person,origin,vx,vy,vz,len){
  const dx=person.x-origin.x,dz=person.z-origin.z
  if(person.rangeTarget){
    const t=dz/vz
    if(!(t>=0&&t<=len))return Infinity
    return (dx-vx*t)**2+(person.centerY-origin.y-vy*t)**2<=person.radius**2?t:Infinity
  }
  const along=dx*vx+dz*vz
  if(along<0||along>len+.5)return Infinity
  const radius=.42*(person.scale||1)
  const side=dx*vz-dz*vx
  if(Math.abs(side)>radius)return Infinity
  const hit=Math.max(0,along-Math.sqrt(radius*radius-side*side))
  const y=origin.y+vy*hit-floorAt(person)
  if(y<.05||y>(person.crouch?1.33:1.94)*(person.scale||1))return Infinity
  return hit
}

export function clearBlast(game,origin,target){
  const end=chest(target)
  const dx=end.x-origin.x,dz=end.z-origin.z
  const len=Math.hypot(dx,dz)
  return len<.12||wallDistance(game,origin,dx/len,(end.y-origin.y)/len,dz/len,len)===Infinity
}

export function visiblePastCars(observer,target,cars){
  const eye=chest(observer),end=chest(target)
  eye.y+=observer.kind?.62:.36
  const dx=end.x-eye.x,dz=end.z-eye.z
  const len=Math.hypot(dx,dz)
  if(len<.12)return true
  for(const car of cars){
    if(!car.active||car===observer||car===target)continue
    if(carDistance(car,eye,dx/len,(end.y-eye.y)/len,dz/len,len)<len)return false
  }
  return true
}

export function alive(npc){
  return npc.active!==false&&npc.hp>0&&!npc.dead
}

export function trace(game,origin,yaw,slope,range,enemy=false){
  const vx=Math.sin(yaw),vz=-Math.cos(yaw)
  let dist=wallDistance(game,origin,vx,slope,vz,range)
  let kind=dist<=range?'wall':'miss',entity=null
  if(slope<0&&-origin.y/slope<Math.min(dist,range)){dist=-origin.y/slope;kind='wall'}
  dist=Math.min(dist,range)
  for(const car of game.cars){
    if(!car.active)continue
    const d=carDistance(car,origin,vx,slope,vz,dist)
    if(d>=dist)continue
    dist=d
    kind='car'
    entity=car
  }
  if(!enemy){
    for(const npc of game.life.people){
      if(npc.protected||!alive(npc))continue
      const d=personDistance(npc,origin,vx,slope,vz,dist)
      if(d>=dist)continue
      dist=d;kind='person';entity=npc
    }
  }else if(game.p.onFoot){
    const d=personDistance(game.p,origin,vx,slope,vz,dist)
    if(d<dist){dist=d;kind='player';entity=game.p}
  }
  return {kind,entity,dist,x:origin.x+dist*vx,y:origin.y+dist*slope,z:origin.z+dist*vz}
}

export function fireSlope(game){return Math.tan(game.view?.tilt||0)-.009}

export function aimAt(game,origin,w,aim,preferred){
  const player=game.p
  const melee=!w.capacity
  const assist=game.life.settings?.assist??2
  if(!melee&&!assist)return null
  const fx=Math.sin(player.yaw),fz=-Math.cos(player.yaw)
  let best=null
  let score=Infinity
  function tryTarget(target,isCar){
    if(isCar?!target.active||target.wreck:target.protected||!alive(target))return
    const dx=target.x-origin.x,dz=target.z-origin.z
    const length=Math.hypot(dx,dz)
    const range=w.range+(isCar?2.6:0)
    if(length>range||length<.001)return
    const hostile=!isCar&&(target.role==='gang'||target.alerted||((target.role==='swat'||target.role==='cop')&&game.traffic.heat))
    const counter=melee&&hostile&&target.alerted&&length<=w.range
    const along=dx*fx+dz*fz
    if(along<=0&&!counter)return
    const angle=Math.abs(Math.atan2(dx*fz-dz*fx,along))
    const width=isCar?1.15:target.rangeTarget?target.radius:.38
    const angularAssist=target.rangeTarget?(aim?.042:.019):isCar?.05:aim&&w.id==='silver'?.114:aim?.27:.18
    const cone=counter?Math.PI:melee?1.32:(assist===1?.32:1)*angularAssist
    if(angle>cone+Math.atan2(width,length))return
    const centered=angle/Math.max(.001,cone+Math.atan2(width,length))
    const weight=centered*.78+clamp(length/range)*.55+(isCar?.21:0)-(hostile?.34:0)-(preferred===target?.095:0)
    if(weight>=score)return
    const yaw=Math.atan2(dx,-dz)
    const slope=(chest(target).y-origin.y)/length
    const vertical=target.rangeTarget?(assist===1?.014:.04)+target.radius/length:(assist===1?.054:.165)+.65/length
    if(!melee&&Math.abs(fireSlope(game)-slope)>vertical)return
    const hit=trace(game,origin,yaw,slope,Math.min(w.range,length+.12))
    if(hit.entity!==target)return
    score=weight
    best={target,yaw,slope,dist:hit.dist}
  }
  for(const npc of game.life.people)tryTarget(npc,false)
  for(const car of game.cars)tryTarget(car,true)
  return best
}
