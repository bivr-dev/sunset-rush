import * as T from 'three'
import {prepareTint} from '../instance-colors.js'
import {LIMITS,PI,clamp} from '../../world.js'

const {west,north,south}=LIMITS
export const edges=[
  {x:west,z:south,a:0,length:10-west},
  {x:west,z:north,a:-PI*.5,length:south-north},
  {x:10,z:north,a:PI,length:10-west}
]
export function along(edge,u,v=0){
  const {x,z,a}=edge,c=Math.cos(a),s=Math.sin(a)
  return {x:x+c*u+s*v,z:z-s*u+c*v,a}
}
export const distanceOut=(x,z)=>Math.max(west-x,north-z,z-south)
export function smooth(lo,hi,v){
  const k=clamp((v-lo)/(hi-lo))
  return k*k*(3-2*k)
}
const tmp=new T.Object3D()
function transform(p){
  tmp.position.set(p.x,p.y||0,p.z)
  tmp.rotation.set(0,p.a||0,0)
  const s=p.s??1
  tmp.scale.set(p.w??s,p.h??s,p.d??s)
  tmp.updateMatrix()
  return tmp.matrix.clone()
}

// Lists are shared between materials and LODs. Only upload new local instances
// after the player has moved, including when the previous frame was in 1996.
export function batches(parent){
  const layers=[]
  function add(name,form,material,sites,max,opts={}){
    if(!sites.length)return
    const geometry=form.isBufferGeometry?form:form.geo()
    const m=new T.InstancedMesh(geometry,material,sites.length)
    if(sites.some(p=>p.color))prepareTint(m)
    m.name='Boundary / '+name
    m.frustumCulled=false
    m.castShadow=opts.cast??true
    m.receiveShadow=opts.receive??true
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.visible=false
    m.count=0
    for(const p of sites)p.matrix??=transform(p)
    parent.add(m)
    const min=opts.min||0
    const radii=[[min*min,max*max],[(opts.lowMin??min)**2,(opts.lowMax??max*.66)**2]]
    const previous=new Int32Array(sites.length).fill(-1)
    layers.push({m,sites,radii,previous})
    return m
  }
  let oldX=Infinity,oldZ=Infinity,wasLow
  function update({p:{x,z},low}){
    if(low===wasLow&&(x-oldX)**2+(z-oldZ)**2<4)return
    oldX=x;oldZ=z;wasLow=low
    for(const {m,sites,radii,previous} of layers){
      const [min,max]=radii[+low]
      if(!max){m.visible=false;continue}
      let n=0,dirty=false
      for(let i=0;i<sites.length;i++){
        const p=sites[i],d=(x-p.x)**2+(z-p.z)**2
        if(d<min||d>=max)continue
        if(previous[n]!==i){
          m.setMatrixAt(n,p.matrix)
          if(p.color)m.setColorAt(n,p.color)
          previous[n]=i
          dirty=true
        }
        n++
      }
      m.visible=n>0
      m.count=n
      if(dirty){
        m.instanceMatrix.needsUpdate=true
        if(m.instanceColor)m.instanceColor.needsUpdate=true
      }
    }
  }
  return {add,update}
}

// A chase camera can legitimately swing beyond the physical map on a U-turn.
// Fade just the strip that would lie between the car and that camera; leave
// reflections and the rest of the perimeter intact.
export function clearView(...materials){
  for(const m of materials){
    const old=m.onBeforeCompile,key=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>key+'/boundary-clear'
    m.onBeforeCompile=(s,r)=>{
      old.call(m,s,r)
      s.vertexShader='varying vec3 atBoundary;\n'+s.vertexShader.replace('#include <project_vertex>',`
        atBoundary=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        #include <project_vertex>
      `)
      s.fragmentShader='varying vec3 atBoundary;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        float outside=max(-591.-cameraPosition.x,abs(cameraPosition.z)-399.);
        if(outside>-.33){
          float separation=distance(atBoundary,cameraPosition);
          float covered=smoothstep(-.33,.51,outside)*(1.-smoothstep(8.1,12.4,separation));
          float pattern=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          if(covered>pattern)discard;
        }
      `)
    }
  }
}
