import {clamp} from './world.js'
import {keepInTown} from './driving.js'

const feet=[0],chassis=[1.25,-1.25,0]
const bin=(x,z)=>Math.floor(x/32)*1024+Math.floor(z/32)
export function collisionField(solids) {
  const nearby=new Map()
  for(const s of solids) {
    const x0=Math.floor((s.x-s.w/2-14)/32), x1=Math.floor((s.x+s.w/2+14)/32)
    const z0=Math.floor((s.z-s.d/2-14)/32), z1=Math.floor((s.z+s.d/2+14)/32)
    for(let i=x0;i<=x1;i++) for(let j=z0;j<=z1;j++) {
      const k=i*1024+j
      if(!nearby.has(k))nearby.set(k,[])
      nearby.get(k).push(s)
    }
  }
  const at=p=>nearby.get(bin(p.x,p.z))||[]
  function collides(p,r=.5) {
    for(const b of at(p)){
      if(Math.abs(p.x-b.x)<b.w/2+r && Math.abs(p.z-b.z)<b.d/2+r)return true
    }
    return false
  }
  function cameraRoom(p,heading,range){
    const dx=-Math.sin(heading),dz=Math.cos(heading)
    for(const b of at(p)){
      if(b.h<1.45 || b.thin)continue
      // A shop canopy is well above the walking camera but in the driving
      // camera's orbit. Keep this clearance separate from pavement collision.
      const gap=Math.max(Math.abs(p.x-b.x)-b.w/2,Math.abs(p.z-b.z)-b.d/2)
      const margin=p.onFoot?.32:Math.min(b.cameraMargin||.32,Math.max(.32,gap-.25))
      const halfW=b.w/2+margin,halfD=b.d/2+margin
      const x0=(b.x-halfW-p.x)/(dx||.00001),x1=(b.x+halfW-p.x)/(dx||.00001)
      const z0=(b.z-halfD-p.z)/(dz||.00001),z1=(b.z+halfD-p.z)/(dz||.00001)
      const near=Math.max(Math.min(x0,x1),Math.min(z0,z1))
      if(near>=0 && near<Math.min(range,Math.max(x0,x1),Math.max(z0,z1)))range=near
    }
    return range
  }
  function resolve(p,cars) {
    const bodies=p.onFoot?feet:chassis
    const r=p.onFoot?.36:1
    let normal=0, hit=null
    const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw)
    function separate(dx,dz,size,other) {
      const d2=dx*dx+dz*dz
      if(d2>=size*size)return
      const d=Math.sqrt(d2)
      const nx=d<1e-6?1:dx/d,nz=d<1e-6?0:dz/d
      p.x+=nx*(size-d+.0001)
      p.z+=nz*(size-d+.0001)
      const dot=-(nx*fx+nz*fz)*Math.sign(p.speed)
      if(dot>normal){normal=dot;hit=other}
    }
    if(!(p.height>1.4))for(const car of cars){
      if(!car.active||p===car||Math.abs(car.x-p.x)>5||Math.abs(car.z-p.z)>5)continue
      const sx=Math.sin(car.yaw),sz=-Math.cos(car.yaw)
      for(const k of bodies)for(const j of chassis)
        separate(p.x+k*fx-car.x-j*sx,p.z+k*fz-car.z-j*sz,r+.97,car)
    }
    for(const b of at(p)) {
      if(Math.abs(p.x-b.x)>b.w/2+2.5 || Math.abs(p.z-b.z)>b.d/2+2.5 || p.height>b.h)continue
      for(const k of bodies){
        const x=p.x+k*fx-b.x,z=p.z+k*fz-b.z
        const dx=x-clamp(x,-b.w/2,b.w/2),dz=z-clamp(z,-b.d/2,b.d/2)
        if(!dx&&!dz) {
          const vx=b.w/2-Math.abs(x),vz=b.d/2-Math.abs(z)
          if(vx<vz)separate(Math.sign(x||1)*.1,0,r+vx+.1,b)
          else separate(0,Math.sign(z||1)*.1,r+vz+.1,b)
        } else separate(dx,dz,r,b)
      }
    }
    const speed=keepInTown(p)
    if(!hit || p.onFoot) return {force:speed,other:null}
    const along=hit.speed?hit.speed*Math.cos(hit.yaw-p.yaw):0
    const relative=Math.max(0,Math.abs(p.speed)-Math.sign(p.speed)*along)
    const force=relative*normal
    if(normal>.78){
      const rebound=hit.kind?Math.min(5,relative*.12):relative*.23
      const result=Math.max(0,Math.sign(p.speed)*along)-rebound
      p.speed=Math.sign(p.speed)*Math.min(Math.abs(p.speed),result)
    } else p.speed*=1-normal*normal*.56
    return {force:Math.max(speed,force),other:hit}
  }
  return { resolve, cameraRoom, collides }
}
