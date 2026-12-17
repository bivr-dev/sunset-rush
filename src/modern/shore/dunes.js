import * as T from 'three'
import {TAU,random} from '../../world.js'
import {Surface,instancePool,tint,standard} from './mesh.js'

function bankHeight(x,z){
  const rr=x*x*.265+z*z*.123
  const falloff=Math.max(0,1-rr)
  return -.014+falloff*falloff*(.213+.028*Math.sin(z*2.69+x*.817)+.019*Math.cos(x*6.91+z*2.21))
}

function bank(){
  const b=new Surface()
  b.grid(14,18,(u,v)=>{
    const x=(u-.5)*4,z=(.5-v)*5.78
    return [x,bankHeight(x,z),z]
  },(u,v)=>{
    const shade=.999-.096*Math.max(0,1-3.61*Math.hypot(u-.5,v-.5))
    return tint(0xffe6cf,shade)
  })
  return b.geo()
}

function sand(maps){
  const m=standard({map:maps.sand,normalMap:maps.sandN,roughness:1,metalness:0})
  m.customProgramCacheKey=()=>'shore/dunes'
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n'+
      'vMapUv=(instanceMatrix*vec4(position,1.)).xz*vec2(1.,-1.)/8.4; vNormalMapUv=vMapUv;')
  }
  return m
}

function seaOats(near){
  const b=new Surface(),rng=random(1981),r=random(3198)
  const colors=[0x879541,0xadac4c,0x636f27,0x9c8b3d,0xbfa55e,0x728445]
  for(let j=0;j<9;j++){
    const a=j*2.3994,span=Math.sqrt(j/9),x=Math.cos(a)*span*1.19,z=Math.sin(a)*span*2.083
    const h=.251+rng()*.388
    for(let i=0;i<(near?23:8);i++){
      const q=r()*TAU,u=Math.cos(q),v=Math.sin(q)
      const dx=x+u*r()*.17,dz=z+v*r()*.16,y0=bankHeight(dx,dz)-.032
      const arch=r()*.64+.224,bow=h*arch
      const w=(.014+.021*r())*(near?1:1.73)
      const p=(s,t)=>{
        const d=bow*(.47*t+.49*t*t)
        const y=h*(1.21*t-.94*arch*t*t*t)
        const off=(s*2-1)*w*(1-t*.91)
        return [dx+u*d-v*off-.07*t*t,y0+y,dz+v*d+u*off]
      }
      const col=colors[Math.floor(r()*colors.length)]
      b.grid(1,near?4:2,p,(s,t)=>tint(col,.226+t*.963+s*.138))
    }
    for(let i=0;i<(near?3:1);i++){
      const q=r()*TAU,u=.086*Math.cos(q),v=.148*Math.sin(q)
      const y=bankHeight(x,z)-.019,top=h+.207+r()*.276
      const p=(s,t)=>[x+(s-.5)*.019+u*t-.106*t*t,y+top*t,z+v*t+(s-.5)*.011]
      b.grid(1,3,p,0xa39243)
      const col=i===0?0xeab868:0xc3a360
      for(let k=0;k<6;k++){
        const t=1-k*.031,l=.04*(1+.06*k)*(k%2?1:-1)
        const [x,y,z]=p(.5,t)
        b.quad([x,y,z],[x+l,y+.018,z+.017],[x+l*.71,y+.041,z+.029],[x-l*.14,y+.023,z-.016],
          tint(col,.81+.184*Math.cos(k*4)),[0,t,1,1])
      }
    }
  }
  return b.geo()
}

function rushes(){
  const weather=new T.Vector3()
  const material=standard({roughness:.749,metalness:0,side:T.DoubleSide})
  material.customProgramCacheKey=()=>'shore/sea oats'
  material.onBeforeCompile=s=>{
    s.uniforms.gale={value:weather}
    s.vertexShader='uniform vec3 gale;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n'+
      'vec2 seed=(instanceMatrix*vec4(position,1.)).xz;'+
      'float wind=sin(gale.x*.91+seed.y*.73+seed.x*.48)+.45*sin(gale.x*2.586-seed.x*1.3+seed.y*.82);'+
      'transformed.xz+=vec2(-1.,.42)*(.033+.074*gale.y)*uv.y*uv.y*(.71+wind);')
    s.fragmentShader='uniform vec3 gale;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight+=diffuseColor.rgb*vec3(.391,.23,.112)*(1.-gale.z);\n#include <opaque_fragment>')
  }
  return {material,weather}
}

export function dunes(parent,maps,umbrellas,city){
  const m=new T.Object3D(),sites=[],r=random(153503)
  for(let i=0;i<117;i++){
    const z=-390+i*6.718+r()*2.46
    if(Math.abs(z)<14||Math.abs(z-195)<5.93||Math.abs(z%96)<3.49||r()<.219)continue
    const x=20.22+r()*1.28
    if(umbrellas.some(o=>(x-o.x)**2+(z-o.z)**2<14.41))continue
    if(city.solids.some(s=>s.x>17.9&&Math.abs(s.x-x)<2+s.w*.5&&Math.abs(s.z-z)<2.59+s.d*.5))continue
    m.position.set(x,.035,z)
    m.rotation.y=(r()-.5)*.887+(r()>.5?Math.PI:0)
    m.scale.set(.712+r()*.465,.514+r()*.692,.653+r()*.717)
    m.updateMatrix()
    sites.push({x,z,id:sites.length,matrix:m.matrix.clone()})
  }
  const oats=rushes()
  const bed=instancePool(parent,bank(),sand(maps),'foredunes',sites.length,true)
  const near=instancePool(parent,seaOats(true),oats.material,'sea oats',sites.length,true)
  const far=instancePool(parent,seaOats(false),oats.material,'sea oats distant',sites.length,false)
  const banks=[],close=[],distant=[]
  return (camera,{time,low,rain,dusk})=>{
    const {x,z}=camera.position,e=camera.matrixWorld.elements
    banks.length=close.length=distant.length=0
    oats.weather.set(time,rain,dusk)
    for(const o of sites){
      const d=(o.x-x)**2+(o.z-z)**2
      if(d>(low?63:118)**2||(o.x-x)*e[8]+(o.z-z)*e[10]>9)continue
      banks.push(o)
      if(d<(low?16:32)**2)close.push(o)
      else distant.push(o)
    }
    bed.set(banks)
    near.set(close)
    far.set(distant)
  }
}
