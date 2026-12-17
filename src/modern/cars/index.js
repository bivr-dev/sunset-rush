import * as T from 'three'
import {elevation,streetDistance} from '../../world.js'
import {readModels,kinds} from './decode.js'
import {enamel,finish,haloMap,signals} from './finish.js'
import {createRig,pose,stageOf,occupied} from './rig.js'
import {serviceFleet,craft} from './service.js'

function shadowMaterial(){
  // The road pass already shades the head and brake lamps. This atlas adds
  // only the two energy cells, side rails and tyre contact, in one draw.
  const n=128
  const bytes=new Uint8Array(4*n*n*2)
  for(let j=0;j<2*n;j++)for(let i=0;i<n;i++){
    const x=Math.abs((i+.5)/n*5.4-2.7),z=4.94-(j+.5)/n*4.94
    const fade=Math.exp(-((x*.865)**4+(z*.422)**6))
    const contact=Math.exp(-((x*1.02)**6+(z*.483)**10))
    const wheel=Math.exp(-(((x-.892)*3.31)**4+(Math.abs(z)-1.57)**2*5.8))
    const a=Math.min(.99,.768*fade+.51*contact+1.19*wheel)
    const rail=Math.exp(-(((x-.983)*1.875)**2+(z*.739)**4))
    const drive=Math.exp(-(((x-.697)*3.56)**2+((z-2.404)*1.938)**2))
    bytes.set([drive,rail,Math.min(1,wheel*1.49),a].map(k=>Math.round(k*255)),(j*n+i)*4)
  }
  const tex=new T.DataTexture(bytes,n,n*2)
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  const material=new T.MeshBasicMaterial({map:tex,color:0x090506,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false})
  material.onBeforeCompile=shader=>{
    const varying='varying float contact; varying vec2 spill; varying vec3 roadPoint;\n'
    shader.vertexShader='attribute float contactOpacity; attribute vec2 contactLights;\n'+varying+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n contact=contactOpacity; spill=contactLights; roadPoint=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;')
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <map_fragment>',`
      // A single horizontal quad otherwise floats over the downhill tyres.
      vec2 at=roadPoint.xz;
      vec2 lane=abs(at-96.*floor(at/96.+.5));
      bool street=at.x>=-586.&&at.x<=10.&&abs(at.y)<=394.&&min(lane.x,lane.y)<9.989;
      float pavement=street?0.:at.x>18.&&abs(at.y)>11.?.035:.12;
      if(abs(roadPoint.y-pavement-.009)>.014)discard;
      vec4 atlas=texture2D(map,vMapUv);
      vec2 w=atlas.rg*spill*(1.-atlas.b);
      vec3 pool=vec3(.047,.345,1.152)*w.r+vec3(.015,.487,.969)*w.g;
      float light=max(w.r,w.g);
      diffuseColor.a=clamp(atlas.a+.176*light,0.,1.)*contact;
      diffuseColor.rgb+=pool/max(.037,diffuseColor.a)*(.226-.183*atlas.a)*contact;
    `)
  }
  return material
}

function trafficGroup(model,parent,material,max,id){
  const geometry=model.traffic.clone()
  const electric=new T.InstancedBufferAttribute(new Float32Array(max*4),4)
  const wear=new T.InstancedBufferAttribute(new Float32Array(max),1)
  geometry.setAttribute('carState',electric)
  geometry.setAttribute('carWear',wear)
  const mesh=new T.InstancedMesh(geometry,material,max)
  mesh.setColorAt(0,new T.Color())
  mesh.count=0
  mesh.castShadow=mesh.receiveShadow=true
  mesh.frustumCulled=false
  mesh.name='Road traffic'
  mesh.userData.model=id
  parent.add(mesh)
  const dummy=new T.Object3D()
  const values=new T.Vector4(),color=new T.Color()
  function set(car,time,p){
    if(mesh.count>=max)return
    const i=mesh.count++
    pose(dummy,car)
    if(car.wreck){
      dummy.scale.set(1,.66,.89)
      dummy.position.y-=.028
    }else dummy.scale.setScalar(1)
    dummy.updateMatrix()
    mesh.setMatrixAt(i,dummy.matrix)
    mesh.setColorAt(i,color.setHex(enamel(car)))
    signals(values,car,time,occupied(car,p))
    electric.setXYZW(i,values.x,values.y,values.z,values.w)
    wear.setX(i,stageOf(car)*.25)
  }
  function end(){
    mesh.visible=mesh.count>0
    if(!mesh.visible)return
    mesh.instanceMatrix.needsUpdate=true
    mesh.instanceColor.needsUpdate=true
    electric.needsUpdate=wear.needsUpdate=true
  }
  return {mesh,set,end}
}

const capacity=160
const roadKinds=new Set(kinds)
export async function createCars({scene,camera,game}){
  const models=await readModels()
  const group=new T.Group()
  group.name='Modern road vehicles'
  scene.add(group)
  const materials={wheels:finish({wheels:true}),driver:finish(),halo:haloMap()}
  group.userData.createDisplayCar=(kind,paint,options={})=>{
    const marine=kind==='bike'||kind==='boat'
    if(!marine&&!roadKinds.has(kind))throw new Error('Unsupported showroom car '+kind)
    const display=marine?craft(group,models[kind],kind==='bike',materials):createRig(group,materials)
    const parked={...options,kind,paint,id:'showroom',x:0,z:0,yaw:0,speed:0,steer:0}
    const frame={time:0,p:null,dusk:0,rain:0,camera}
    if(marine)display.update(parked,frame)
    else display.update(parked,models[kind],frame)
    display.root.matrixAutoUpdate=true
    display.root.removeFromParent()
    display.root.position.set(0,0,0)
    display.root.traverse(part=>{
      if(part.isSprite)part.visible=false
      part.castShadow=false
    })
    const own=new Set()
    display.root.traverse(part=>{
      const m=part.material
      if(m&&m!==materials.wheels&&m!==materials.driver)own.add(m)
    })
    display.root.userData.dispose=()=>{
      display.root.removeFromParent()
      for(const material of own)material.dispose()
      own.clear()
    }
    return display.root
  }
  const rigs=Array.from({length:3},()=>createRig(group,materials))
  const service=serviceFleet(group,models,materials,game)
  const trafficMat=finish({fleet:true})
  const batches=new Map(kinds.map(id=>[id,trafficGroup(models[id],group,trafficMat,capacity,id)]))
  const levels=capacity*3
  const shadow=new T.InstancedMesh(new T.PlaneGeometry(5.4,9.88).rotateX(-Math.PI/2),shadowMaterial(),levels)
  const contact=new T.InstancedBufferAttribute(new Float32Array(levels),1).setUsage(T.DynamicDrawUsage)
  shadow.geometry.setAttribute('contactOpacity',contact)
  const glow=new T.InstancedBufferAttribute(new Float32Array(levels*2),2).setUsage(T.DynamicDrawUsage)
  shadow.geometry.setAttribute('contactLights',glow)
  shadow.frustumCulled=false
  shadow.name='Vehicle contact shadows'
  group.add(shadow)
  const temp=new T.Object3D()
  const ranked=[]
  return function update({time,p,cars,dusk=0,rain=0,low=false}){
    for(const batch of batches.values())batch.mesh.count=0
    for(const rig of rigs)rig.root.visible=false
    shadow.count=0
    for(const mat of [trafficMat,materials.wheels,materials.driver]){
      const u=mat.userData.coach
      u.weather.value.set(dusk,rain)
      u.motor.value.set(time,0,0)
    }
    group.userData.focusCar=null
    ranked.length=0
    for(const car of cars){
      const rescue=car.kind==='firetruck'||car.kind==='ambulance'
      if(!car.active||(!rescue&&!roadKinds.has(car.kind)))continue
      const dx=car.x-p.x,dz=car.z-p.z
      const d=dx*dx+dz*dz
      if(d>220*220)continue
      if(!rescue)ranked.push({car,d})
      if(d<(rescue?126*126:144*144)&&shadow.count<=levels-3){
        // Only the contact patch fades when airborne. The sun keeps casting a real moving shadow.
        const dh=Math.max(0,(car.height||0)+(car.rampHeight||0))
        if(dh>=2.5)continue
        const lamp=car.wreck||car.burning?0:(.25+.764*dusk+.134*rain)*(car===p?1.17:occupied(car,p)?.67:.139)
        const rails=car.kind==='comet'?1:car.kind==='solar'?.624:car.kind==='patrol'?.43:.152
        temp.rotation.y=-car.yaw
        temp.scale.set((rescue?1.169:1)+dh*.05,1,(rescue?1.212:1)+dh*.04)
        const base=elevation(car.x,car.z)
        const edge=Math.abs(streetDistance(car.x,car.z)-10)<6.8||car.x>3.2
        const beach=car.x>11.2
        for(let i=0;i<3;i++){
          const height=i===0?base:i===1?(base===.12?0:.12):base===.035?0:.035
          if((i===1&&!edge)||(i===2&&!beach))continue
          contact.setX(shadow.count,1/(1+9*dh*dh))
          glow.setXY(shadow.count,lamp*rails*(car.boost?1.062:car.brake?.127:.388),lamp*rails*(car.boost?1.317:.91))
          temp.position.set(car.x,height+.009,car.z)
          temp.updateMatrix()
          shadow.setMatrixAt(shadow.count++,temp.matrix)
        }
      }
    }
    shadow.visible=shadow.count>0
    shadow.instanceMatrix.needsUpdate=shadow.visible
    contact.needsUpdate=glow.needsUpdate=shadow.visible
    ranked.sort((a,b)=>a.d-b.d)
    let current=0
    const frame={time,p,dusk,rain,camera}
    for(const {car,d} of ranked){
      const kind=car.kind
      if(current<(low?1:rigs.length)&&d<(low?10*10:22*22)){
        const rig=rigs[current++]
        rig.update(car,models[kind],frame)
        if(current===1)group.userData.focusCar=rig.root
      }else batches.get(kind).set(car,time,p)
    }
    for(const batch of batches.values())batch.end()
    service(frame,cars)
  }
}
