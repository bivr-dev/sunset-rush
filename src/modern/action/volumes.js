import * as T from 'three'
import {random} from '../../world.js'
import {pool} from './pool.js'
import gas from './gas.glsl'

// Periodic density, curl detail, and a directional derivative for self-shading.
// A private seed avoids consuming any gameplay random numbers.
function turbulence(){
  const n=48,size=n*n*n,rng=random(273642)
  const field=new Float32Array(size),detail=new Float32Array(size)
  for(const [s,w] of [[4,.56],[8,.27],[16,.123],[24,.047]]){
    const grid=Float32Array.from({length:s*s*s},()=>rng()*2-1)
    const read=(x,y,z)=>grid[x%s+(y%s+z%s*s)*s]
    const smooth=t=>t*t*(3-2*t)
    const lerp=(a,b,t)=>a+(b-a)*t
    let m=0
    for(let z=0;z<n;z++){
      const a=z*s/n,k=a|0,f=smooth(a-k)
      for(let y=0;y<n;y++){
        const b=y*s/n,j=b|0,g=smooth(b-j)
        for(let x=0;x<n;x++,m++){
          const c=x*s/n,i=c|0,h=smooth(c-i)
          const row=(y,z)=>lerp(read(i,y,z),read(i+1,y,z),h)
          const value=lerp(lerp(row(j,k),row(j+1,k),g),lerp(row(j,k+1),row(j+1,k+1),g),f)
          field[m]+=w*value
          if(s>=16)detail[m]+=w*value
        }
      }
    }
  }
  const out=new Uint8ClampedArray(size*4)
  for(let i=0;i<size;i++){
    const x=i%n,y=Math.floor(i/n)%n,z=Math.floor(i/n/n)
    const sun=field[(x+1)%n+n*((y+3)%n+n*((z+n-2)%n))]
    out[i*4]=127.5+field[i]*176
    out[i*4+1]=127.5+detail[i]*730
    out[i*4+2]=127.5+(field[i]-sun)*385
    out[i*4+3]=255
  }
  const map=new T.Data3DTexture(new Uint8Array(out.buffer),n,n,n)
  map.wrapS=map.wrapT=map.wrapR=T.RepeatWrapping
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}

const vertex=`
  attribute vec4 particle;
  varying vec4 cloud;
  varying vec3 start,ray;
  varying float range;
  varying float level,height;
  void main(){
    vec3 invScale=vec3(1.)/vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);
    vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);
    cloud=particle;
    start=position;
    ray=(wp.xyz-cameraPosition)*invScale;
    range=length(wp.xyz-cameraPosition);
    level=instanceMatrix[3].y;
    height=instanceMatrix[1].y;
    gl_Position=projectionMatrix*viewMatrix*wp;
  }`

export const SOOT=0,STEAM=1,DUST=2,SMOKE=3,FIRE=4,BLAST=5,ASH=6

export function volumes(parent,camera){
  const conditions=new T.Vector3()
  const material=new T.ShaderMaterial({
    uniforms:{turbulence:{value:turbulence()},conditions:{value:conditions}},
    vertexShader:vertex,fragmentShader:gas,depthWrite:false,transparent:true,premultipliedAlpha:true
  })
  const clouds=pool(parent,'Car fires and atmospheric smoke',new T.IcosahedronGeometry(1,2),material,220,true)
  clouds.mesh.renderOrder=8
  const cache=Array.from({length:220},()=>({}))
  const list=[]
  function add(x,y,z,w,h,d,kind,seed,heat=0,density=1){
    if(list.length===cache.length||Math.min(w,h,d)<.008)return
    const v=cache[list.length]
    v.x=x;v.y=y;v.z=z
    v.w=w;v.h=h;v.d=d
    v.kind=kind;v.seed=seed;v.heat=heat;v.density=density
    list.push(v)
  }
  function begin(){list.length=0}
  function draw({time,dusk,low}){
    const view=camera.matrixWorldInverse.elements
    for(const v of list)v.zEye=v.x*view[2]+v.y*view[6]+v.z*view[10]+view[14]
    list.sort((a,b)=>a.zEye-b.zEye)
    clouds.mesh.count=0
    for(const v of list){
      if(v.zEye>Math.max(v.w,v.h,v.d))continue
      clouds.pose.position.set(v.x,v.y,v.z)
      clouds.pose.scale.set(v.w,v.h,v.d)
      clouds.put(v.kind,v.seed,v.heat,v.density)
    }
    conditions.set(time,dusk,low?5:9)
    clouds.publish()
  }
  return {add,begin,draw}
}
