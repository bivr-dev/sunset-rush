import {clamp,angleDelta,damp,PI,elevation} from './world.js'

import {places} from './places/index.js'

// The shared masonry collision ends behind the door frame. Keep the lens on
// the pavement side of the frame and ease it under the marquees and flags.
// The player's collision shape, speed and yaw are unaffected in either era.
const ease=t=>{const x=clamp(t);return x*x*(3-2*x)}
function entrance(camera){
  let low=0
  for(const place of places){
    const {wall,side,z}=place
    const cross=Math.abs(camera.z-z)
    if(cross>6.86)continue
    const distance=(camera.x-wall)*side
    if(distance<-.1||distance>4.45)continue
    const flag=1-ease((cross-5.41)/1.45)
    const ceiling=flag*(1-ease((distance-3.12)/1.33))
    low=Math.max(low,ceiling)
    const front=.41+.46*flag
    if(distance<front)camera.x+=(front-distance)*side
  }
  return low
}

export function followCamera(camera,field){
  const baseFov=()=>54+Math.min(24,Math.max(0,1.18-camera.aspect)*32)
  let heading=0,roll=0,lift=0,pan=0,range=7.4,above=2.55,fov=baseFov(),offset=0,pitch=0
  let zoom=0,focus=0,shake=0,clock=0,roof=0
  function footAim(p){return p.onFoot&&p.combatPose?.aim&&p.combatPose.weapon!=='fists'}
  function step(dt,p,cars,view){
    const speed=Math.abs(p.speed)
    focus=damp(focus,p.onFoot&&p.combatPose?.scope?1:0,13,dt)
    zoom=damp(zoom,footAim(p)?1:0,14,dt)
    const high=view.style===1 && !p.onFoot
    const rear=view.rear
    const foot=p.onFoot
    const aim=p.yaw+(p.slip||0)*.88
    if(view.snap){
      heading=aim
      shake=0
    }else heading+=angleDelta(heading,aim)*(1-Math.exp(-dt*(foot?18:7.8)))
    clock+=dt
    shake=Math.max(shake-dt*1.75,view.shake||0)
    roll=damp(roll,foot?0:p.steer*clamp(speed/30)*(.019+(p.drifting?.026:0)),6,dt)
    if(!view.looking&&!view.padLook&&!footAim(p) && clock>(view.hold||0) && (speed>1||foot)){
      view.orbit=damp(view.orbit,0,4.3,dt)
      view.tilt=damp(view.tilt,0,4.3,dt)
    }
    if(view.looking||view.padLook)view.hold=clock+.85
    pan=view.snap?0:damp(pan,view.orbit||0,18,dt)
    pitch=view.snap?0:damp(pitch,view.tilt||0,18,dt)
    let near=0,block=0
    const sin=Math.sin(heading),cos=Math.cos(heading)
    for(const car of cars){
      if(!car.active || car.id===p.id)continue
      const dx=car.x-p.x,dz=car.z-p.z
      const tail=-dx*sin+dz*cos
      if(tail<=.4||tail>13)continue
      const side=dx*cos+dz*sin
      if(foot&&tail<7.6&&car.kind!=='bike'){
        const turn=car.yaw-heading,ac=Math.abs(Math.cos(turn)),as=Math.abs(Math.sin(turn))
        const truck=car.kind==='ambulance'||car.kind==='firetruck'||car.kind==='van'
        const width=1.06*ac+2.28*as
        const reach=1.06*as+2.28*ac
        const across=clamp((width+.46-Math.abs(side-offset*.6))*1.65)
        const behind=clamp((range+.49+reach-tail)*1.42)*clamp(tail-.3)
        block=Math.max(block,across*behind*(truck?1.77:1))
      }
      if(tail<=1.2)continue
      near=Math.max(near,clamp((13-tail)/5)*clamp((4-Math.abs(side))*.5))
    }
    roof=view.snap?block:damp(roof,block,block>roof?18:6,dt)
    lift=damp(lift,near,near>lift?9:3.5,dt)
    const rate=view.snap?500:6.5
    const v=clamp(speed/44)
    const push=high?0:lift
    const wantRange=foot?4.45-zoom*1.62-focus*.96:high?11:7.4+v*.46+push*1.64
    range=damp(range,wantRange,rate,dt)
    above=damp(above,foot?2.1-zoom*.24-(p.crouch?.32:0):high?8.4:2.55+v*.96+push*3.19,rate,dt)
    offset=damp(offset,foot?.36+zoom*.39-focus*.27:0,rate,dt)
    fov=damp(fov,baseFov()+(foot?2-zoom*12-focus*19:high?4:v*6+(p.boost?6:0)+push*6),rate,dt)
  }
  function apply(p,view) {
    const headingNow=heading+pan+(view.rear?PI:0)
    const bumper=view.style===2&&!p.onFoot
    const sin=Math.sin(headingNow),cos=Math.cos(headingNow)
    const dist=bumper?-2.38:field.cameraRoom(p,headingNow,range)
    const y0=elevation(p.x,p.z)+(p.height||0)*(p.onFoot?.56:.59)+(p.onFoot?p.rampHeight||0:0)
    const shortage=Math.max(0,range-dist)
    const close=clamp((dist-.42)/1.4)
    const y=bumper?1:p.onFoot?Math.min(2.12,above)+roof*(1.22-.43*zoom):2.28+(above+Math.min(1.3,shortage*.35)-2.28)*close
    const side=offset*clamp(dist/1.2)
    const yShake=Math.cos(clock*81)*shake*.07
    const xShake=Math.sin(clock*65)*shake*.078
    const target=p.onFoot?1.05+.28*zoom+.18*focus-(p.crouch?.32:0):.96
    camera.position.set(p.x-dist*sin+cos*side+xShake,y0+y+yShake,p.z+dist*cos+sin*side)
    const pos=camera.position
    const anchorX=pos.x
    const shade=entrance(pos)
    const drawBack=dist+(anchorX-pos.x)*sin
    const allowed=Math.min(y,2.16)
    const height=y+(allowed-y)*shade
    pos.y+=height-y
    const lean=bumper?.019:Math.atan2(height-target,Math.max(p.onFoot?1.5:2.54,drawBack))-(p.onFoot?.14:.108)
    const clearance=p.onFoot?Math.min(1.6,roof)*zoom*.105:0
    camera.rotation.set(-lean+pitch+clearance,-headingNow,(view.rear?-1:1)*roll,'YXZ')
    if(Math.abs(camera.fov-fov)>.001){
      camera.fov=fov
      camera.updateProjectionMatrix()
    }
    return headingNow
  }
  return {step,apply}
}
