import * as T from 'three'
import {flightLevel} from '../century/axis.js'
import {clamp,elevation} from '../../world.js'
import {seaLevel} from '../../marine/chart.js'
import {marineMatrices} from './retro.js'
import {enamel,finish,signals} from './finish.js'
import {part,light,damage,stageOf} from './rig.js'

function lighting(mat,car,frame,active){
  const u=mat.userData.coach
  u.enamelColor.value.setHex(enamel(car))
  u.weather.value.set(frame.dusk,frame.rain)
  u.motor.value.set(frame.time,Math.abs(car.speed||0),car.steer||0)
  signals(u.signal.value,car,frame.time,active)
  u.scorch.value=stageOf(car)*.25
  u.nitro.value=Number(!!car.boost)
  return u.signal.value
}

function strobes(root,texture,x,y,z){
  const red=light(root,texture,0xff170a)
  const blue=light(root,texture,0x1257ff)
  red.position.set(-x,y,z)
  blue.position.set(x,y,z)
  red.scale.set(3.42,1.74,1)
  blue.scale.copy(red.scale)
  return (state,enabled)=>{
    red.visible=!!enabled&&state.y>.1
    blue.visible=!!enabled&&state.z>.1
  }
}

export function craft(group,model,bike,materials){
  const root=new T.Group()
  root.matrixAutoUpdate=false
  group.add(root)
  const metal=finish({full:true})
  const glass=finish({glass:true})
  part(root,model.shell,metal)
  const upgrade=bike?part(root,model.kit_rocket,metal):null
  const windows=part(root,model.glass,glass,false)
  const front=bike?part(root,model.frontWheel,materials.wheels):null
  const rear=bike?part(root,model.rearWheel,materials.wheels):null
  const police=bike?null:part(root,model.police,metal)
  const flag=bike?null:part(root,model.flag,metal)
  const flash=bike?null:strobes(root,materials.halo,.33,2.021,1.82)
  const tail=light(root,materials.halo,0xff2209)
  const head=light(root,materials.halo,0xfff1d1)
  const boost=light(root,materials.halo,0x39deff)
  const stern=bike?null:light(root,materials.halo,0xff2209)
  let roll=0,last=0
  function update(car,frame){
    root.visible=true
    root.name=(bike?'Mako 650 ':'Skipper ')+car.id
    const pose=marineMatrices.get(car)
    if(pose)root.matrix.copy(pose)
    else root.matrix.makeRotationY(-car.yaw).setPosition(car.x,bike?elevation(car.x,car.z):seaLevel,car.z)
    root.matrixWorldNeedsUpdate=true
    const active=!car.wreck&&(frame.p===car||car.sailor)
    const status=lighting(metal,car,frame,active)
    lighting(glass,car,frame,active)
    windows.visible=!car.wreck
    tail.visible=!car.wreck
    if(bike){
      const kit=model['kit_'+car.kit]
      upgrade.visible=!!kit&&!car.wreck
      if(kit)upgrade.geometry=kit
      roll=(roll-car.speed*clamp(frame.time-last,0,.11)/.335)%(Math.PI*2)
      last=frame.time
      front.position.set(0,.323,-.761)
      rear.position.set(0,.323,.749)
      front.rotation.set(roll,-car.steer*.362,0,'YXZ')
      rear.rotation.x=roll
      head.position.set(0,.856,-1.14)
      head.scale.set(.81,.53,1)
      head.visible=!car.wreck
      head.material.opacity=.43+.56*frame.dusk
      tail.position.set(0,.75,.916)
      tail.scale.set(car.brake?1.37:.63,car.brake?.63:.36,1)
      boost.position.set(.26,.58,.91)
      boost.scale.set(.79+.14*Math.cos(frame.time*36),.7,1)
      boost.visible=!!car.boost&&!car.wreck
    }else{
      head.visible=boost.visible=false
      police.visible=!!car.coastGuard
      flag.visible=!car.coastGuard
      flash(status,car.coastGuard&&!car.wreck)
      tail.position.set(-.814,.34,2.23)
      stern.position.set(.814,.34,2.23)
      tail.scale.set(.762,.503,1)
      stern.scale.copy(tail.scale)
      stern.visible=tail.visible
    }
  }
  return {root,update}
}

function rescue(group,model,materials){
  const root=new T.Group()
  const body=new T.Group()
  root.add(body)
  group.add(root)
  const paint=finish({full:true})
  const shell=part(body,model.shell,paint)
  const wheels=Array.from({length:4},()=>part(root,model.wheel,materials.wheels))
  const flash=strobes(body,materials.halo,.529,2.598,-1.934)
  let roll=0,last=0
  function update(car,frame){
    root.visible=true
    root.name='AZ '+car.id
    root.position.set(car.x,elevation(car.x,car.z),car.z)
    root.rotation.y=-car.yaw
    const stage=stageOf(car)
    const status=lighting(paint,car,frame,!car.wreck)
    flash(status,!car.wreck)
    shell.geometry=damage(model.shell,stage)
    const t=clamp((frame.time-(car.wreckAt??-1))/.72)
    const jump=car.wreck?4*t*(1-t):0
    body.position.y=jump*1.56-(car.wreck?.074:0)
    body.rotation.set(jump*.18,0,-jump*.28)
    const {x,width,axles,radius}=model.axle
    roll=(roll-car.speed*clamp(frame.time-last,0,.08)/radius)%(Math.PI*2)
    last=frame.time
    for(let i=0;i<4;i++){
      const s=i<2?-1:1,z=axles[i&1],wheel=wheels[i]
      wheel.position.set(s*x,radius-.011+jump*(1.5-.28*s*x-.18*z),z)
      wheel.scale.set(s*width/.32,radius/.345,radius/.345)
      wheel.rotation.set(roll,z<0?-car.steer*.38:0,(i%2===0?.06:-.034)*stage*-s-jump*.28,'YXZ')
    }
  }
  return {root,update}
}

function airframe(group,model){
  const root=new T.Group()
  root.name='Port Azure Air Unit'
  group.add(root)
  const paint=finish()
  part(root,model.shell,paint)
  const rotor=part(root,model.rotor,paint)
  const fin=part(root,model.fin,paint)
  rotor.position.set(0,1.58,-.21)
  fin.position.set(.28,1.07,5.32)
  function update(h,frame){
    root.visible=!!h
    if(!h)return
    root.position.set(h.x,flightLevel(h),h.z)
    root.rotation.set(-.055,-h.yaw,Math.sin(frame.time*1.24)*.08,'YXZ')
    rotor.rotation.y=frame.time*43
    fin.rotation.x=frame.time*51
    const u=paint.userData.coach
    u.signal.value.set(0,Number(Math.sin(frame.time*13)>0),Number(Math.sin(frame.time*13)<=0),h.light?1:0)
    u.weather.value.set(frame.dusk,frame.rain)
    u.motor.value.set(frame.time,0,0)
  }
  return update
}

export function serviceFleet(group,models,materials,game){
  const air=airframe(group,models.helicopter)
  const pool={boat:[],bike:[],firetruck:[],ambulance:[]}
  const index={boat:0,bike:0,firetruck:0,ambulance:0}
  return function update(frame,cars){
    const {p}=frame
    for(const kind of Object.keys(pool)){
      index[kind]=0
      for(const rig of pool[kind])rig.root.visible=false
    }
    for(const car of cars){
      const k=car.kind
      if(!car.active||!Object.hasOwn(pool,k))continue
      const marine=k==='boat'||k==='bike'
      if(Math.hypot(p.x-car.x,p.z-car.z)>(marine?197:126))continue
      const i=index[k]++
      const rig=pool[k][i]??=(marine?craft(group,models[k],k==='bike',materials):rescue(group,models[k],materials))
      rig.update(car,frame)
      if(p===car)group.userData.focusCar=rig.root
    }
    air(game?.life?.response?.helicopter,frame)
  }
}
