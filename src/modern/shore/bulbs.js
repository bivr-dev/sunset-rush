import * as T from 'three'
import {art,painted,rgb} from './mesh.js'

export function bulbs(parent,places,diameter,pulse){
  const ctx=art(64)
  const halo=ctx.createRadialGradient(32,32,0,32,32,32)
  for(const [x,c] of [[0,'#fff'],[.166,'#ffffffdb'],[.391,'#ffffff51'],[.719,'#ffffff18'],[1,'#ffffff00']])halo.addColorStop(x,c)
  ctx.fillStyle=halo;ctx.fillRect(0,0,64,64)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(places.flatMap(p=>p[0]),3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(places.flatMap(p=>rgb(p[1])),3))
  const material=new T.PointsMaterial({size:diameter,vertexColors:true,map:painted(ctx),transparent:true,blending:T.AdditiveBlending,depthWrite:false})
  const phase={value:0}
  if(pulse){
    material.customProgramCacheKey=()=>'shore/bulbs'
    material.onBeforeCompile=shader=>{
      shader.uniforms.coastPulse=phase
      shader.vertexShader='uniform float coastPulse;\n'+shader.vertexShader.replace('#include <color_vertex>',String.raw`
        #include <color_vertex>
        vColor.rgb*=.66+.34*sin(atan(position.y,position.x)*24.-coastPulse*4.31);
      `)
    }
  }
  const lights=new T.Points(geometry,material)
  lights.name='shore/filaments'
  parent.add(lights)
  return (time,dusk)=>{
    phase.value=time
    material.color.setScalar(.93+dusk*3.77)
  }
}
