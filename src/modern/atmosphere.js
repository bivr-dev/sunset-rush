import {releaseOnLoss} from '../graphics-recovery.js'
import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import coast from './assets/coast.hdr'
import skyA from './assets/qwantani.webp'
import skyB from './assets/cirro.webp'
import day from './assets/daylight.webp'
import clouds from './clouds.glsl'
import celestial from './century/celestial.glsl'
import stratus from './century/stratus.glsl'
import {vaporField} from './vapor.js'
import skyGLSL from './sky.glsl'
import {clamp} from '../world.js'

const skyVertex=/*glsl*/`
varying vec3 vRay;
void main(){
  vRay=position;
  vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=clip.xyww;
}`

function uniformsOf(params){
  return Object.fromEntries(Object.entries(params).map(([k,v])=>[k,{value:v}]))
}

export async function createAtmosphere({scene,renderer,settings,capabilities}){
  const skyTypes=await Promise.all([skyA,skyB,day].map(async url=>{
    const tx=await new T.TextureLoader().loadAsync(url)
    tx.wrapS=T.RepeatWrapping
    tx.minFilter=T.LinearMipMapLinearFilter
    return tx
  }))
  const hd=new HDRLoader().parse(coast.buffer.slice(coast.byteOffset,coast.byteOffset+coast.byteLength))
  // The disk is already modeled as a directional light. Retain broad sky
  // radiance for diffuse bounce while avoiding a second sun in the specular lobe.
  for(let i=0;i<hd.data.length;i+=4){
    const a=T.DataUtils.fromHalfFloat(hd.data[i])
    const b=T.DataUtils.fromHalfFloat(hd.data[i+1])
    const c=T.DataUtils.fromHalfFloat(hd.data[i+2])
    const f=Math.min(1,4.8/Math.max(a,b,c,.001))
    hd.data[i]=T.DataUtils.toHalfFloat((a*.56+c*.11)*f)
    hd.data[i+1]=T.DataUtils.toHalfFloat(b*f*.95)
    hd.data[i+2]=T.DataUtils.toHalfFloat((c*1.28+a*.23)*f)
  }
  const tx=new T.DataTexture(hd.data,hd.width,hd.height,T.RGBAFormat,hd.type)
  tx.mapping=T.EquirectangularReflectionMapping
  tx.minFilter=tx.magFilter=T.LinearFilter
  tx.flipY=true
  let env=null
  function restore(){
    const generator=new T.PMREMGenerator(renderer)
    tx.needsUpdate=true
    // A fresh PMREM generator must allocate its own convolution chain
    // after WebGL recovery. The previous context's target has no mip data.
    env=generator.fromEquirectangular(tx)
    scene.environment=env.texture
    generator.dispose()
    tx.dispose()
  }
  restore()
  const dir=new T.Vector3(.248,.218,-1).normalize()
  const uniforms=uniformsOf({sunDir:dir,vapor:vaporField(),skyA:skyTypes[0],skyB:skyTypes[1],dayMap:skyTypes[2],uTime:0,uNight:0,uDay:0,uRain:0})
  const sky=new T.Mesh(new T.BoxGeometry(4,4,4),new T.ShaderMaterial({
    side:T.BackSide,vertexShader:skyVertex,fragmentShader:skyGLSL.replace('#include <vapor_chunks>',clouds+'\n'+celestial+'\n'+stratus),depthWrite:false,uniforms
  }))
  sky.frustumCulled=false
  sky.renderOrder=1000
  scene.add(sky)
  scene.fog=new T.FogExp2(0xffb497,.00365)
  const hemisphere=new T.HemisphereLight(0xd6dfff,0x9762ad,1)
  const direct=new T.DirectionalLight(0xffaf60,5.2)
  direct.castShadow=true
  releaseOnLoss(renderer,()=>{direct.shadow.dispose();env?.dispose()})
  const ortho=direct.shadow.camera
  const sizes=[1024,2048,4096]
  direct.shadow.normalBias=.032
  direct.shadow.bias=-.000081
  direct.shadow.radius=1.5
  direct.shadow.intensity=.96
  ortho.near=.4
  ortho.far=218
  scene.add(hemisphere,direct,direct.target)
  const view=new T.Vector3(),aim=new T.Vector3()
  const c=hex=>new T.Color(hex)
  const daySun=c(0xfff1d6),nightSun=c(0x8dbeff),evening=c(0xff9c6f),overcast=c(0x849dd6)
  const sunHaze=c(0x384e81),dayHaze=c(0x76bcdb),nightHaze=c(0x17224d),rainHaze=c(0x485682)
  const sunBounce=c(0x537edf),dayBounce=c(0xa4d8ff),nightBounce=c(0x6289d9)
  return {dir,sky,direct,restore,update({time,midnight:dusk,sunny,rain},camera){
    uniforms.uTime.value=time
    uniforms.uNight.value=dusk
    uniforms.uDay.value=sunny
    uniforms.uRain.value=rain
    dir.set( .256+sunny*.21-.048*dusk,.233+sunny*1.55+dusk*.029,-1).normalize()
    direct.color.copy(evening).lerp(daySun,sunny).lerp(nightSun,dusk).lerp(overcast,rain*.66)
    direct.intensity=(2.249+sunny*2.08-1.379*dusk)*(1-.79*rain)
    hemisphere.color.copy(sunBounce).lerp(dayBounce,sunny).lerp(nightBounce,dusk)
    hemisphere.intensity=(.392+.392*sunny-.085*dusk)*(1+.13*rain)
    scene.environmentIntensity=(.106+.186*sunny-.052*dusk)*(1-.28*rain)
    scene.environmentRotation.y=-2.443
    scene.fog.color.copy(sunHaze).lerp(dayHaze,sunny).lerp(rainHaze,rain).lerp(nightHaze,dusk)
    scene.fog.density=.00445-.00152*sunny+.00027*dusk+.0038*rain
    camera.getWorldDirection(view)
    view.y=0
    view.normalize()
    const dim=Math.min(sizes[capabilities.quality],renderer.capabilities.maxTextureSize)
    if(direct.shadow.mapSize.x!==dim){
      direct.shadow.mapSize.set(dim,dim)
      direct.shadow.map?.setSize(dim,dim)
    }
    const extent=capabilities.quality<1?29:43
    const texel=extent*2/dim
    aim.copy(camera.position).addScaledVector(view,extent*.45)
    const a=Math.round((aim.x*dir.z-aim.z*dir.x)/texel)*texel
    const b=Math.round((aim.x*dir.x+aim.z*dir.z)*dir.y/texel)*texel/dir.y
    const s=1/Math.max(.01,dir.x**2+dir.z**2)
    direct.target.position.set((a*dir.z+b*dir.x)*s,clamp(aim.y-1.5,0,12),(b*dir.z-a*dir.x)*s)
    direct.position.copy(direct.target.position).addScaledVector(dir,122)
    if(ortho.right!==extent){
      ortho.right=ortho.top=extent
      ortho.left=ortho.bottom=-extent
      ortho.updateProjectionMatrix()
    }
  }}
}
