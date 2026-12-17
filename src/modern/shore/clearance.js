import * as T from 'three'
import {instancePool} from './mesh.js'

// The club has no collision body in the simulation. Fade only individual
// pieces occupied by a vehicle, including one left behind after dismounting.
// Each probe is a disc in the local coordinate system of the instanced part.
export function clearance(){
  const objects=[],boxes=[]
  let count=0
  function register(o,...groups){
    o.cover=new Uint8Array(4).fill(255)
    const e=o.matrix.elements,scale=Math.hypot(e[0],e[2])
    const parts=groups.map(group=>group.map(([x,z,r])=>({
      x:e[12]+e[0]*x+e[8]*z,z:e[14]+e[2]*x+e[10]*z,r:r*scale
    })))
    objects.push({x:e[12],z:e[14],parts,cover:o.cover})
    return o
  }
  function add(v,foot=false){
    if(v.x<13||v.x>57||!foot&&v.kind==='boat'||(v.height||0)+(v.rampHeight||0)>2.86)return
    const b=boxes[count]??(boxes[count]={})
    count++
    b.x=v.x;b.z=v.z
    b.u=Math.sin(v.yaw);b.v=-Math.cos(v.yaw)
    const bike=v.kind==='bike',rescue=v.kind==='ambulance'||v.kind==='firetruck'
    b.length=foot?.192:bike?1.21:rescue?3.23:2.46
    b.width=foot?.164:bike?.449:rescue?1.283:1.134
    b.fade=foot?.311:.812
  }
  function update({cars,p}){
    count=0
    add(p,p.onFoot)
    for(const car of cars)if(car!==p&&car.active)add(car)
    for(const o of objects){
      const {parts,cover}=o
      cover.fill(255)
      for(let i=0;i<count;i++){
        const b=boxes[i]
        if(Math.abs(b.x-o.x)>7||Math.abs(b.z-o.z)>7)continue
        for(let k=0;k<parts.length;k++){
          if(!cover[k])continue
          for(const point of parts[k]){
            const x=point.x-b.x,z=point.z-b.z
            const along=Math.max(0,Math.abs(b.u*x+b.v*z)-b.length)
            const side=Math.max(0,Math.abs(b.v*x-b.u*z)-b.width)
            const t=(Math.sqrt(along*along+side*side)-point.r)/b.fade
            if(t>=1)continue
            if(t<=0){cover[k]=0;break}
            cover[k]=Math.min(cover[k],Math.round(255*t*t*(3-2*t)))
          }
        }
      }
    }
  }
  return {register,update}
}

const mask=`
  if(beachAlpha<.999){
    float pixel=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.067111,.005837))));
    if(pixel>=beachAlpha)discard;
  }`

function masked(material){
  const key=material.customProgramCacheKey(),compile=material.onBeforeCompile
  material.customProgramCacheKey=()=>key+'/shore-clearance'
  material.onBeforeCompile=function(s,renderer){
    compile.call(this,s,renderer)
    const vary='varying float beachAlpha;\n'
    s.vertexShader=vary+'attribute float beachPart; attribute vec4 beachCover;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      beachAlpha=beachCover[int(beachPart)];
    `)
    s.fragmentShader=vary+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+mask)
  }
  return material
}

// Four normalized bytes per umbrella cover its mast, two seats, and cooler.
// Share a single depth material so the directional shadow follows the dither.
export function beachPool(){
  const depth=masked(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}))
  const materials=new Set()
  return (parent,g,material,name,max,cast)=>{
    if(!material.isShaderMaterial&&!materials.has(material)){
      masked(material)
      materials.add(material)
    }
    const values=new T.InstancedBufferAttribute(new Uint8Array(max*4).fill(255),4,true)
    values.setUsage(T.DynamicDrawUsage)
    g.setAttribute('beachCover',values)
    if(!g.hasAttribute('beachPart'))g.setAttribute('beachPart',new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count),1))
    const pool=instancePool(parent,g,material,name,max,cast)
    if(cast)pool.mesh.customDepthMaterial=depth
    return {set(list){
      pool.set(list)
      let changed=false
      for(let i=0;i<list.length;i++){
        const c=list[i].cover
        for(let k=0;k<4;k++){
          if(values.array[4*i+k]===c[k])continue
          values.array[4*i+k]=c[k]
          changed=true
        }
      }
      if(changed)values.needsUpdate=true
    }}
  }
}

export function fadeGuest(mesh,base,alpha){
  if(alpha===255){
    mesh.material=base
    return
  }
  if(mesh.material===base){
    const fade=mesh.userData.beachFade??(mesh.userData.beachFade=base.clone())
    fade.customProgramCacheKey=()=>'shore/guest'
    fade.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n float beachAlpha=opacity;\n'+mask)
    }
    mesh.material=fade
  }
  mesh.material.opacity=alpha/255
}
