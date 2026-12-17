import {
  AdditiveBlending,ConeGeometry,DoubleSide,Mesh,MeshBasicMaterial,RingGeometry
} from 'three'
import {Batch} from '../art.js'
import {retroSpecial} from '../modern/cars/retro.js'
import {clamp,distance,elevation,PI} from '../world.js'
import {createFigure} from '../people/rig.js'
import {damagePose} from '../action/body.js'
import {particleBatch} from '../action/batch.js'
import {rescueRig,helicopterRig,blockadeRig} from './models.js'

function helicopter(scene,fx){
  const {root,rotor,fin}=helicopterRig()
  const cone=new Mesh(new ConeGeometry(1,1,26,1,true).translate(0,-.5,0),
    new MeshBasicMaterial({color:0xffedb1,transparent:true,opacity:.1,depthWrite:false,side:DoubleSide,blending:AdditiveBlending}))
  cone.matrixAutoUpdate=false
  cone.frustumCulled=false
  const rim=new Mesh(new RingGeometry(.976,1,30).rotateX(-PI/2),
    new MeshBasicMaterial({color:0xffe491,transparent:true,opacity:.63,depthWrite:false}))
  root.visible=cone.visible=rim.visible=false
  retroSpecial(scene).add(root)
  retroSpecial(scene).add(cone,rim)
  return (h,time,dusk)=>{
    root.visible=!!h
    cone.visible=rim.visible=!!h?.light
    if(!h)return
    root.position.set(h.x,h.y,h.z)
    root.rotation.set(-.055,-h.yaw,Math.sin(time*1.24)*.08,'YXZ')
    rotor.rotation.y=time*43
    fin.rotation.x=time*51
    if(!h.light)return
    const x=h.x+Math.sin(h.yaw)*1.91,z=h.z-Math.cos(h.yaw)*1.91,y=h.y-1.1
    const bx=h.beam.x,bz=h.beam.z,floor=elevation(bx,bz)+.11
    cone.material.opacity=.055+.044*dusk
    cone.matrix.set(
      h.radius,x-bx,0,x,
      0,y-floor,0,y,
      0,z-bz,h.radius,z,
      0,0,0,1)
    cone.matrixWorldNeedsUpdate=true
    rim.scale.setScalar(h.radius)
    rim.position.set(bx,floor,bz)
    fx.light(bx,floor-.09,bz,h.locked?0xffe896:0xf1eca8,h.radius*2.16)
  }
}

function spray(fx,x,y,z,target,time){
  const dx=target.x-x+Math.sin(target.yaw)*1.14,dz=target.z-z-Math.cos(target.yaw)*1.14
  const dy=elevation(target.x,target.z)+1-y
  for(let i=0;i<31;i++){
    const t=(i/31+time*1.65)%1
    const hump=t*(1-t)*3.9
    const px=x+dx*t+.18*t*Math.sin(time*15+i*.66)
    const pz=z+dz*t+.12*t*Math.sin(i*12.2)
    const py=y+dy*t+hump+.1*t*Math.cos(i*11)
    fx.line(px,py,pz,px+.029*dx,py+.029*(dy+3.9-7.8*t),pz+.029*dz,i%2?0x8eecff:0xe1fffc,.067)
  }
  for(let i=0;i<17;i++){
    const t=(i/17+time*1.5)%1
    const s=.11*(1-t)
    fx.box(x+dx+t*Math.cos(i*2.41),y+dy+1.7*t-2*t*t,z+dz+t*Math.sin(i*2.41),0xbdfaff,s,s,s,i)
  }
}

function rescuer(scene,fire,fx){
  const figure=createFigure(scene,fire?18:19)
  figure.mesh.visible=false
  if(fire){
    const b=new Batch()
    b.box(0,31,0,39,12,41,0xffb02e)
    b.box(0,26,-3,44,4,47,0xffcf45)
    b.box(0,31,-21,11,8,2,0xfff8cd)
    figure.body.head.add(b.mesh())
  }
  const bag=new Batch()
  bag.box(0,.22,0,.53,.41,.28,0xc22e48)
  bag.box(0,.23,.16,.21,.06,.033,0xfff6de)
  bag.box(0,.23,.16,.06,.21,.033,0xfff6de)
  bag.box(0,.46,0,.18,.064,.056,0x241a37)
  const kit=bag.mesh()
  kit.visible=false
  scene.add(kit)
  let destination=null
  return (unit,time)=>{
    const visible=!!unit?.crew&&unit.crew>0&&!unit.wreck
    figure.mesh.visible=visible
    kit.visible=visible&&!fire&&unit.working
    if(!visible)return
    const target=unit.job?.pt
    const s=Math.sin(unit.yaw),c=Math.cos(unit.yaw)
    if(target){
      const dx=target.x-unit.x,dz=target.z-unit.z
      const len=Math.max(.1,Math.hypot(dx,dz))
      const stop=fire?Math.min(len*.52,4.1):.88
      const side=dx*c+dz*s<0?-1:1
      destination={x:target.x-stop*dx/len,z:target.z-stop*dz/len,side,yaw:Math.atan2(dx,-dz)}
    }
    if(!destination){figure.mesh.visible=kit.visible=false;return}
    const startX=unit.x+1.75*destination.side*c+2.68*s
    const startZ=unit.z+1.75*destination.side*s-2.68*c
    const x=startX+(destination.x-startX)*unit.crew,z=startZ+(destination.z-startZ)*unit.crew
    const y=elevation(x,z)
    const yaw=unit.working?destination.yaw:Math.atan2(destination.x-startX,startZ-destination.z)
    const actor=figure.update({x,y,z,yaw,speed:unit.working?0:2.64,crouch:unit.working&&!fire},time)
    if(!unit.working)return
    const sin=Math.sin(yaw),cos=Math.cos(yaw)
    for(const arm of [3,5]){
      actor.bones[arm].rotation.x=fire?1.16:.86+.13*Math.cos(time*11)
      actor.bones[arm+1].rotation.x=fire?.63:.18
    }
    if(fire){
      const px=x+sin*.61,pz=z-cos*.61
      const anchorX=unit.x+1.22*destination.side*c+.45*s
      const anchorZ=unit.z+1.22*destination.side*s-.45*c
      const bendX=unit.x+1.71*destination.side*c+.58*s
      const bendZ=unit.z+1.71*destination.side*s-.58*c
      fx.line(anchorX,y+.76,anchorZ,bendX,y+.11,bendZ,0xf3972e,.078)
      fx.line(bendX,y+.11,bendZ,startX,y+.15,startZ,0xf3972e,.076)
      fx.line(startX,y+.15,startZ,x,y+.08,z,0xf3972e,.074)
      fx.line(x,y+.08,z,px,y+1.27,pz,0xf3972e,.079)
      fx.line(px,y+1.27,pz,px+sin*.32,y+1.41,pz-cos*.32,0x625064,.132)
      spray(fx,px+sin*.32,y+1.41,pz-cos*.32,target,time)
    }else{
      kit.position.set(x-.56*cos,y,z-.56*sin)
      kit.rotation.y=-yaw
      const lift=y+1.76+.078*Math.sin(time*3.6)
      fx.box(x,lift,z,0x54ffc5,.37,.111,.116)
      fx.box(x,lift,z,0x54ffc5,.115,.38,.111)
    }
  }
}

export function createResponseFX(scene,game){
  const fx=particleBatch(scene),spot=particleBatch(retroSpecial(scene))
  const air=helicopter(scene,spot),barrier=blockadeRig()
  barrier.visible=false
  retroSpecial(scene).add(barrier)
  const rigs=new Map()
  function unitRig(unit){
    if(!rigs.has(unit)){
      const fire=unit.kind==='firetruck'
      const rig=rescueRig(fire)
      retroSpecial(scene).add(rig.root)
      rig.rescuer=rescuer(scene,fire,fx)
      rigs.set(unit,rig)
    }
    return rigs.get(unit)
  }
  return (time,dusk=0)=>{
    const response=game.life?.room?null:game.life?.response
    const block=response?.roadblock
    fx.begin()
    spot.begin()
    air(response?.helicopter,time,dusk)
    spot.flush()
    barrier.visible=!!block&&distance(game.p,block)<130
    if(barrier.visible){
      barrier.position.set(block.x,elevation(block.x,block.z),block.z)
      barrier.rotation.y=-block.yaw
    }
    for(const unit of response?.units||[])if(unit.active)unitRig(unit)
    for(const [unit,rig] of rigs){
      rig.root.visible=!!response&&unit.active&&distance(game.p,unit)<126
      rig.rescuer(rig.root.visible?unit:null,time)
      if(!rig.root.visible)continue
      const y=elevation(unit.x,unit.z)
      rig.root.position.set(unit.x,y,unit.z)
      rig.root.rotation.y=-unit.yaw
      rig.pose(unit,time)
      damagePose(rig,unit,time)
      if(unit.lights&&!unit.wreck){
        const color=(time*3.41)%1<.5?0xff263e:0x366dff
        const k=clamp(dusk*.61+.67)
        fx.light(unit.x,y,unit.z,color,k*9.3)
      }
    }
    fx.flush()
  }
}
