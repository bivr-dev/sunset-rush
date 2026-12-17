import * as T from 'three'
import {clamp,elevation,streetDistance} from '../../world.js'
import {enamel,finish,signals} from './finish.js'
import {thermalWake} from './boost.js'

// Contact is solved separately at all four wheels. A car parked across a
// kerb keeps the simulation's transform while its suspension extends downhill.
function ground(x,z){
  if(x>10||x<-586||Math.abs(z)>394)return elevation(x,z)
  return .12*T.MathUtils.smoothstep(streetDistance(x,z),9.796,10.016)
}

const crushed=new WeakMap()
export function damage(source,stage){
  if(!stage)return source
  let cache=crushed.get(source)
  if(!cache)crushed.set(source,cache=[])
  if(cache[stage])return cache[stage]
  const g=source.clone()
  const a=g.getAttribute('position')
  const k=[0,.26,.51,.81,1][stage]
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    const front=clamp((-z-1.04)*.73),rear=clamp((z-1.48)*.82)
    const fold=Math.sin(7.65*x-1.4*z+2.7*y)
    const buckle=Math.cos(14*x+3*z-8*y)
    const pinch=front*(.55+.21*x+.09*fold)
    const dent=clamp(1.04-Math.abs(z+.3))*clamp(1.25-Math.abs(y-.75))*(x<0?.08:.245)
    const roof=Math.max(0,y-.795)
    a.setXYZ(i,x*(1-k*dent)+k*(front*.12-rear*.11),
      Math.max(.11,y+k*(front*(.18*fold-.055+.052*buckle)+rear*.091*fold)-roof*(stage===4?.81:.245*k*k)),
      z+k*(pinch-.311*rear))
  }
  // The source uses snorm8. Accumulate area-weighted face normals at full precision.
  g.deleteAttribute('normal')
  g.computeVertexNormals()
  g.computeBoundingSphere()
  cache[stage]=g
  return g
}

export function stageOf(car){
  const hp=car.hp??100
  return car.wreck?4:car.burning||hp<27?3:hp<55?2:hp<85?1:0
}

export function occupied(car,p){
  return !car.wreck&&!car.burning&&(p===car||Math.abs(car.speed)>.4||String(car.id).startsWith('street-')||String(car.id).startsWith('unit-'))
}

export function pose(root,c){
  const height=(c.height||0)+(c.rampHeight||0)
  root.position.set(c.x,elevation(c.x,c.z)+height,c.z)
  const pitch=c.rampHeight?.165:(c.vy||0)*.016
  root.rotation.set(pitch,-c.yaw,0,'YXZ')
}

export function part(group,g,material,cast=true){
  const obj=new T.Mesh(g,material)
  obj.castShadow=cast
  obj.receiveShadow=true
  group.add(obj)
  return obj
}

export function light(parent,texture,hex){
  const mat=new T.SpriteMaterial({color:hex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:texture,toneMapped:false})
  const sprite=new T.Sprite(mat)
  parent.add(sprite)
  return sprite
}

export function createRig(group,materials){
  const root=new T.Group()
  group.add(root)
  const body=new T.Group()
  root.add(body)
  const metal=finish({full:true})
  const pane=finish({glass:true})
  const shell=part(body,nullGeometry,metal)
  const kit=part(body,nullGeometry,metal)
  const flap=part(body,nullGeometry,metal)
  flap.name='Comet active aero'
  const glass=part(body,nullGeometry,pane,false)
  const driver=part(body,nullGeometry,materials.driver,false)
  const wheels=Array.from({length:4},()=>part(root,nullGeometry,materials.wheels))
  const lamps=[-1,1].map(side=>({
    side,tail:light(body,materials.halo,0xff0822),head:light(body,materials.halo,0xbdeaff),
    core:light(body,materials.halo,0x049aff),
    siren:light(body,materials.halo,side<0?0xff1406:0x285aff)
  }))
  const wake=thermalWake(body)
  const roadHeights=new Float32Array(4)
  const clock={car:null,elapsed:0,roll:0,speed:0,turbine:0}
  const uniform=metal.userData.coach
  function update(car,model,frame){
    const {time,p,dusk,rain,camera}=frame
    const {radius,x,width,axles}=model.axle
    const stage=stageOf(car)
    const broken=!!car.wreck
    const k=car.kind
    const inside=occupied(car,p)
    root.visible=true
    root.name='Car '+car.id
    pose(root,car)
    if(k==='comet')root.scale.set(.987,1,.963)
    else root.scale.setScalar(1)
    const dt=car===clock.car?clamp(time-clock.elapsed,0,.11):0
    const changed=car!==clock.car
    if(changed)body.rotation.set(0,0,0)
    const acceleration=dt>0?(car.speed-clock.speed)/dt:0
    const speed=Math.abs(car.speed)
    clock.roll=(clock.roll-(car.speed||0)*dt/radius)%(2*Math.PI)
    clock.turbine=(changed?0:clock.turbine+(inside?dt*(2.38+.352*speed):0))%(2*Math.PI)
    uniform.spindle.value=clock.turbine
    wake(car,time,stage)
    clock.elapsed=time
    clock.speed=car.speed
    clock.car=car
    const bounce=clamp((time-(car.wreckAt??-1))/.72)
    const jump=broken?4*bounce*(1-bounce):0
    const lean=1-Math.exp(-dt*9)
    body.rotation.x+=(clamp(acceleration*.00135,-.028,.018)-body.rotation.x)*lean
    body.rotation.z+=((car.steer||0)*Math.min(.041,speed*.0023)-body.rotation.z)*lean
    if(broken)body.rotation.set(jump*.18,0,-jump*.28)
    const cy=Math.cos(car.yaw),sy=Math.sin(car.yaw)
    const center=elevation(car.x,car.z)
    let total=0,top=0
    for(let i=0;i<4;i++){
      const px=(i<2?-x:x)*root.scale.x,pz=axles[i&1]*root.scale.z
      const h=(car.height||car.rampHeight)?center:ground(car.x+px*cy-pz*sy,car.z+px*sy+pz*cy)
      total+=h
      top=Math.max(h,top)
      roadHeights[i]=h
    }
    body.position.y=jump*1.56-(broken?.074:0)+.61*top+.0975*total-center
    shell.geometry=damage(model.shell,stage)
    const upgrade=model['kit_'+car.kit]
    kit.visible=!!upgrade&&!broken
    if(kit.visible)kit.geometry=damage(upgrade,stage)
    flap.visible=!!model.flap&&stage<3
    if(flap.visible){
      const hinge=model.axle.flap
      const open=k==='comet'&&car.kit!=='slide'&&car.kit!=='rocket'
      const angle=open?-T.MathUtils.smoothstep(speed,2,19)*(car.brake?.672:.196):0
      flap.geometry=model.flap
      flap.position.set(hinge[0]-.064*stage,hinge[1]-.006*stage,hinge[2]-.063*stage)
      flap.rotation.x=changed?angle:T.MathUtils.damp(flap.rotation.x,angle,10,dt)
      flap.position.y-=flap.rotation.x*.104
    }
    glass.geometry=damage(model.glass,stage)
    glass.visible=!broken
    driver.geometry=model.driver
    driver.visible=inside
    const paint=enamel(car)
    for(const u of [uniform,pane.userData.coach]){
      u.enamelColor.value.setHex(paint)
      signals(u.signal.value,car,time,inside)
      u.weather.value.set(dusk,rain)
      u.motor.value.set(time,speed,car.steer||0)
      u.scorch.value=stage*.25
      u.nitro.value=Number(!!car.boost)
    }
    for(let i=0;i<4;i++){
      const s=i<2?-1:1,z=axles[i&1]
      const mesh=wheels[i]
      mesh.geometry=model.wheel
      mesh.scale.set(s*width/.32,radius/.345,radius/.345)
      mesh.position.set(s*x,radius-.013+roadHeights[i]-center+jump*(1.5-.28*s*x-.18*z),z)
      mesh.rotation.set(clock.roll,z<0?-(car.steer||0)*.445:0,(i%2===0?.06:-.034)*stage*-s-jump*.28,'YXZ')
    }
    const toCamera=camera.position
    const dx=toCamera.x-root.position.x,dz=toCamera.z-root.position.z
    const view=(-Math.sin(car.yaw)*dx+Math.cos(car.yaw)*dz)/Math.max(.01,Math.hypot(dx,dz))
    const sporty=k==='comet'||k==='solar'
    const tailX=sporty?.612:k==='van'?.853:.685
    const rear= k==='comet'?2.394:k==='solar'?2.432:k==='classic'?2.493:k==='van'?2.342:2.355
    const front= k==='classic'?-2.536:k==='van'?-2.372:-2.43
    for(const {side,tail,head,siren,core} of lamps){
      core.visible=k==='comet'&&stage<3&&view>.1&&inside
      if(core.visible){
        core.position.set(side*.708,.462,2.411)
        const boost=car.boost?1:0
        const energy=.055+.124*dusk+.401*boost+.017*Math.cos(19*time)+Math.min(.136,speed*.0048)
        core.scale.set(.628+boost*.311,.502+boost*.187,1)
        core.material.opacity=energy*Math.min(1,view*1.5)
      }
      tail.visible=!broken&&view>0
      tail.position.set(side*tailX,k==='comet'?.802:sporty?.723:.71,rear)
      tail.scale.set(1.07,.338,1)
      tail.material.opacity=Math.min(1,.055+dusk*.21+(car.brake?.48:0))*Math.min(1,view*2)
      head.visible=!broken&&inside&&view<0
      head.position.set(side*.659,k==='comet'?.61:sporty?.565:.71,front)
      head.scale.set(1.46,.66,1)
      head.material.opacity=(.14+dusk*.58)*Math.min(1,-view*2)
      siren.visible=!!car.lights&&!broken
      siren.position.set(side*.441,1.684,.138)
      siren.scale.set(3.4,1.64,1)
      siren.material.opacity=side<0?uniform.signal.value.y:uniform.signal.value.z
    }
  }
  return {root,update,metal,pane}
}

const nullGeometry=new T.BufferGeometry()

