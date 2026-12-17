import * as T from 'three'
import {Surface,art,painted,standard} from './mesh.js'

// The custom per-vertex mask preserves unpainted timber, trim and hardware.
export class Fabric extends Surface {
  constructor(){
    super()
    this.dye=false
    this.mask=[]
  }
  vert(p,col,u,v){
    this.mask.push(this.dye?1:0)
    return super.vert(p,col,u,v)
  }
  geo(){
    const g=super.geo()
    g.setAttribute('dyeMask',new T.Uint8BufferAttribute(this.mask,1))
    return g
  }
}

export function cloth(config={}){
  const m=standard({side:T.DoubleSide,roughness:.87,metalness:0,...config})
  m.userData.dye=true
  m.customProgramCacheKey=()=>'shore/fabric'
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float dyeMask;\n'+shader.vertexShader.replace('#include <color_vertex>',String.raw`
      #include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        vColor.rgb=mix(color,vColor.rgb,dyeMask);
      #endif
    `)
  }
  return m
}

export function softShadow(){
  const c=art(64)
  const gradient=c.createRadialGradient(32,32,0,32,32,32)
  gradient.addColorStop(0,'#fff')
  gradient.addColorStop(.47,'#ffffffae')
  gradient.addColorStop(.81,'#ffffff2a')
  gradient.addColorStop(1,'#ffffff00')
  c.fillStyle=gradient
  c.fillRect(0,0,64,64)
  return new T.MeshBasicMaterial({map:painted(c),color:0x281a19,opacity:.383,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
}

export function shade(b,x,z,w,d,y=0){
  b.quad([x-w*.5,y,z+d*.5],[x+w*.5,y,z+d*.5],[x+w*.5,y,z-d*.5],[x-w*.5,y,z-d*.5])
}
