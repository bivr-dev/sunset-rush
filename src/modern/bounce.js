import {releaseOnLoss} from '../graphics-recovery.js'
import * as T from 'three'
import {shopLighting} from '../night.js'
import pass from './local-light.glsl'
import search from './century/airwatch.glsl'
import {flightLevel} from './century/axis.js'
import {elevation} from '../world.js'

export function createBounce({renderer,camera,scene,legacy,capabilities,game},screen,hdr){
  const out=new T.WebGLRenderTarget(1,1,{type:capabilities.type,depthBuffer:false})
  releaseOnLoss(renderer,()=>out.dispose())
  const lamps=Array.from({length:10},()=>new T.Vector4())
  const signals=lamps.map(()=>new T.Vector4(-1,0,0,0))
  const dx=new T.Vector2(),lens=new T.Vector2(),axes=new T.Matrix3(),period=new T.Vector3()
  const sources=Array.from({length:6},()=>new T.Vector4())
  const colors=sources.map(()=>new T.Color())
  const head=new T.Vector4(),endpoint=new T.Vector4()
  const uniforms={
    searchHead:{value:head},searchEnd:{value:endpoint},
    sources:{value:sources},colors:{value:colors},
    depthMap:{value:hdr.depthTexture},shopGlow:{value:shopLighting(legacy)},
    eye:{value:camera.position},axes:{value:axes},dx:{value:dx},lens:{value:lens},
    nearFar:{value:new T.Vector2(camera.near,1-camera.near/camera.far)},
    cars:{value:lamps},cues:{value:signals},period:{value:period}
  }
  const quad=screen(pass.replace('#include <airwatch>',search),uniforms)
  const sorted=[]
  function update({p,time,cars,rain,dusk,low}){
    const q=low?.34:.5
    out.setSize(Math.max(1,hdr.width*q|0),Math.max(1,hdr.height*q|0))
    dx.set(1/hdr.width,1/hdr.height)
    period.set(time,dusk,rain)
    const h=game.life?.response?.helicopter
    if(h?.light){
      head.set(h.x+Math.sin(h.yaw)*1.91,flightLevel(h)-1.1,h.z-Math.cos(h.yaw)*1.91,h.radius)
      endpoint.set(h.beam.x,elevation(h.beam.x,h.beam.z)+.112,h.beam.z,Number(h.locked))
    }else head.w=0
    axes.setFromMatrix4(camera.matrixWorld)
    lens.set(camera.projectionMatrixInverse.elements[0],camera.projectionMatrixInverse.elements[5])
    sorted.length=0
    for(const car of cars){
      if(!car.active||car.wreck||car.kind==='boat')continue
      const d=(car.x-p.x)**2+(car.z-p.z)**2
      if(d<100*100)sorted.push({car,d})
    }
    sorted.sort((a,b)=>a.d-b.d)
    for(let i=0;i<lamps.length;i++){
      if(!sorted[i]){signals[i].x=-1;break}
      const {car}=sorted[i]
      lamps[i].set(car.x,car.z,Math.sin(car.yaw),-Math.cos(car.yaw))
      signals[i].set(1,+!!car.brake,+!!car.lights,car.kind==='bike'?1:0)
    }
    const lights=scene.userData.actionLights||[]
    const range=l=>(l.x-p.x)**2+(l.z-p.z)**2
    const closest=lights.length>6?lights.slice().sort((a,b)=>range(a)-range(b)):lights
    for(let i=0;i<sources.length;i++){
      const light=closest[i]
      if(!light){sources[i].w=0;break}
      const {x,y,z,radius,color,intensity}=light
      sources[i].set(x,y,z,radius)
      colors[i].setHex(color).multiplyScalar(intensity)
    }
    renderer.setRenderTarget(out)
    quad.render(renderer)
  }
  return {map:out.texture,update}
}
