import {Group} from 'three'
import {Batch} from '../art.js'
import {elevation} from '../world.js'
import {particleBatch} from '../action/batch.js'

function caseModel(){
  const b=new Batch()
  b.box(0,0,0,.47,.37,.17,0x19142f)
  b.box(0,0,.095,.41,.286,.037,0x45627c)
  b.box(0,.235,0,.158,.045,.051,0xffd474)
  for(const k of [-1,1]){
    b.box(k*.174,0,0,.051,.376,.233,0xd19955)
    b.box(k*.089,.21,0,.034,.08,.05,0xffd474)
    b.box(k*.11,.147,.112,.064,.046,.036,0xffda88)
  }
  b.box(0,.02,.12,.21,.1,.031,0x171b42)
  b.box(0,.025,.14,.116,.05,.017,0x54ffe1)
  return b.mesh()
}

export function createVaultFX(scene,game){
  const root=new Group(),parcel=caseModel()
  root.add(parcel)
  root.visible=false
  scene.add(root)
  let fx
  return t=>{
    const {p,life}=game,c=life.vault?.current
    root.visible=!!c?.contact&&!life.room&&!life.clean
    if(!root.visible)return
    if(!fx)fx=particleBatch(root)
    fx.begin()
    parcel.visible=!!p.onFoot&&!p.swim&&!p.rollTime
    if(parcel.visible){
      const yaw=p.faceYaw??p.yaw,lift=(p.height||0)+(p.rampHeight||0)
      const offset=p.crouch?.324:.201
      parcel.position.set(p.x-Math.sin(yaw)*offset,elevation(p.x,p.z)+lift+(p.crouch?.793:1.035)+.022*Math.sin(t*8),p.z+Math.cos(yaw)*offset)
      parcel.rotation.set(p.crouch?.27:0,-yaw,0,'YXZ')
    }
    const {x,z}=c.contact,y=elevation(x,z)
    const color=c.phase==='chase'?0xff5682:0x47fdd7
    fx.light(x,y,z,color,3.3+.4*Math.sin(t*4))
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3+t
      fx.box(x+Math.cos(a)*1.06,y+.079,z+Math.sin(a)*1.06,color,.09,.08,.09,t)
    }
    for(const car of c.blocks){
      if(!car.active||!car.lights||car.burning||car.wreck)continue
      for(const side of [-1,1]){
        const px=car.x+Math.cos(car.yaw)*1.42*side
        const pz=car.z+Math.sin(car.yaw)*1.42*side
        fx.box(px,.145,pz,0xf86a48,.41,.13,.41)
        for(let i=0;i<3;i++)fx.box(px,.24+i*.115,pz,i===1?0xfff4c7:0xf88137,.31-.069*i,.122,.31-.069*i)
        if((Math.cos(t*9)*side)>0)fx.light(px,.02,pz,0xff8a49,2.15)
      }
    }
    fx.flush()
  }
}
