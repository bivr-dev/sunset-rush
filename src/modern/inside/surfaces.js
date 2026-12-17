import * as T from 'three'
import {hangingJacket} from './collection.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {studio,ink,night,metal,chalk,ice,peach,sun,pink,bark} from '../../places/studio.js'
import oak from './oak.webp'
import grain from './oak-normal.webp'
import marble from './marble.webp'
import vein from './marble-normal.webp'
import terrazzo from './terrazzo.webp'
import chip from './terrazzo-normal.webp'
import leather from './leather-normal.webp'
import plaster from '../facades/plaster.webp'
import stucco from '../facades/plaster-normal.webp'
import panel from '../facades/plating.webp'
import weave from '../facades/linen-normal.webp'

const earth=new T.Vector3(0,1,0)
const halfPi=Math.PI*.5
const physicalUV=/* glsl */`
  vec3 roomP=(instanceMatrix*vec4(position,1.)).xyz;
  vec3 roomN=normalize(mat3(instanceMatrix)*normal);
  vec2 laid=abs(roomN.y)>.64?vec2(roomP.x,-roomP.z):vec2(abs(roomN.z)>.62?roomP.x:roomP.z,roomP.y);
  #ifdef USE_MAP
    vMapUv=laid*meters;
  #endif
  #ifdef USE_NORMALMAP
    vNormalMapUv=laid*meters;
  #endif
`

export async function surfaces(renderer){
  const loader=new T.TextureLoader()
  const anisotropy=Math.min(6,renderer.capabilities.getMaxAnisotropy())
  const textures=await Promise.all([oak,grain,marble,vein,terrazzo,chip,leather,plaster,stucco,weave,panel].map(async(url,i)=>{
    const tx=await loader.loadAsync(url)
    tx.wrapS=tx.wrapT=T.RepeatWrapping
    tx.anisotropy=anisotropy
    if([0,2,4,7].includes(i))tx.colorSpace=T.SRGBColorSpace
    return tx
  }))
  const materials={}
  function create(name,roughness,metalness,mapID=-1,normalID=-1,meters=.5,gain=1,bump=.63){
    const m=new T.MeshStandardMaterial({roughness,metalness})
    m.color.setScalar(gain)
    if(mapID>=0)m.map=textures[mapID]
    if(normalID>=0){
      m.normalMap=textures[normalID]
      m.normalScale.setScalar(bump)
    }
    if(m.normalMap||m.map){
      m.customProgramCacheKey=()=>('hotel-'+name)
      m.onBeforeCompile=shader=>{
        shader.uniforms.meters={value:meters}
        shader.vertexShader='uniform float meters;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n'+physicalUV)
      }
    }
    m.name='Interior '+name
    return materials[name]=m
  }
  create('satin',.56,.047)
  create('rubber',.884,.036,-1,9,1.12,1,.21)
  create('gloss',.241,.31)
  create('metal',.295,.771)
  create('polish',.149,.882)
  create('fabric',.873,.006,-1,9,1.39,1,.41)
  create('leather',.428,.072,-1,6,1.042,1,.68)
  create('stone',.397,.043,4,5,.453,2.61,.823)
  create('marble',.218,.146,2,3,.32,2.96,.615)
  create('plaster',.918,.016,7,8,.282,3.754,2.36)
  create('concrete',.72,.053,7,3,.293,3.48,.454)
  create('oak',.329,.073,0,1,.381,1.891,1.247)
  // The industrial panels share the same physical scale and packed coating
  // information as the shop chassis outside. Decorations keep their own dyes.
  const plate=create('plate',.408,.591,-1,10,.3125,1.193,.92)
  const bind=plate.onBeforeCompile
  plate.onBeforeCompile=shader=>{
    bind(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      float relief=texture2D(normalMap,vNormalMapUv).b;
      float wear=smoothstep(.606,.831,relief);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.51,.571,.62),wear*.391)*clamp(relief*1.766,.077,1.192);
      roughnessFactor=clamp(.763-.693*relief,.199,.768);
    `).replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;',`
      mapN.xy *= normalScale;
      mapN.z=sqrt(max(.06,1.-dot(mapN.xy,mapN.xy)));
    `))
  }
  materials.led=new T.MeshBasicMaterial({color:new T.Color().setScalar(2.46)})
  materials.lamp=new T.MeshBasicMaterial({color:new T.Color().setScalar(1.135)})
  materials.glass=new T.MeshStandardMaterial({metalness:.416,roughness:.116,transparent:true,depthWrite:false,opacity:.151})
  const geometry=new Map()
  function shape(name){
    if(!geometry.has(name)){
      let g
      if(name==='hard')g=new T.BoxGeometry()
      else if(name==='round')g=new RoundedBoxGeometry(1,1,1,1,.041)
      else if(name==='plush')g=new RoundedBoxGeometry(1,1,1,2,.157)
      else if(name==='jacket')g=hangingJacket()
      else if(name==='orb')g=new T.SphereGeometry(1,14,9)
      else if(name==='loop')g=new T.TorusGeometry(1,.056,6,32)
      else{
        const [ratio,edges]=name.split('/').map(Number)
        g=new T.CylinderGeometry(Math.max(.001,ratio),1,1,edges)
      }
      geometry.set(name,g)
    }
    return geometry.get(name)
  }
  return {materials,shape}
}

const tones=new Map([
  [0xe74665,0xb12427],[0xff786e,0xc94133],[0xd73960,0x841923],[0xfc5271,0xb22929],
  [ink,0x101528],[night,0x1c2238],[metal,0x99abc7],[chalk,0xe4ebff],
  [bark,0x694147],[peach,0xeab787],[sun,0xffb140],[pink,0xff1f68],[ice,0x18efff],
  [0x3b465f,0x2f3654],[0x565877,0x394564],[0x22223b,0x191c32],[0x37364b,0x384563]
])
const leatherRooms=['flat','house','villa','diner','clinic']
function defaultFinish(col,w,h,d,living){
  if(col===metal)return 'metal'
  if(col===bark)return 'oak'
  const min=Math.min(w,h,d),span=Math.max(w,h,d)
  if(living&&span>.92&&min>.131)return 'leather'
  if(min<.087&&[pink,ice,sun].includes(col))return 'lamp'
  if(min<.082&&col===chalk)return 'gloss'
  return 'satin'
}

export function atelier(ctx,room){
  const root=new T.Group()
  root.name='Interior '+room.place.id
  const s=studio(root,88001+room.place.id.charCodeAt(0)*473)
  const pools=new Map()
  const temp=new T.Object3D()
  const v=new T.Vector3()
  const {shape,materials}=ctx.surfaces
  const living=leatherRooms.includes(room.place.id)
  function insert(form,tint,finish){
    temp.updateMatrix()
    const key=form+' '+finish
    let row=pools.get(key)
    if(!row){row={mat:materials[finish],form,items:[]};pools.set(key,row)}
    row.items.push([temp.matrix.clone(),tones.get(tint)??tint])
  }
  function box(x,y,z,w,h,d,tint,yaw=0,finish,profile){
    if(!(Math.min(w,h,d)>0))return
    const mat=finish||defaultFinish(tint,w,h,d,living)
    const soft=mat==='leather'||mat==='fabric'
    const model=profile||(soft?'plush':Math.min(w,h,d)<.055||Math.max(w,h,d)>3.415?'hard':'round')
    temp.position.set(x,y+h*.5,z)
    temp.rotation.set(0,-yaw,0)
    temp.scale.set(w,h,d)
    insert(model,tint,mat)
  }
  const slab=(x,y,z,w,h,d,color,finish,yaw=0)=>box(x,y,z,w,h,d,color,yaw,finish,'hard')
  function beam(a,b,r1,r2,col,n=10,kind){
    if(!r1)return
    temp.position.fromArray(a)
    v.fromArray(b).sub(temp.position)
    const l=v.length()
    if(!l)return
    temp.position.addScaledVector(v,.5)
    temp.scale.set(r1,l,r1)
    temp.quaternion.setFromUnitVectors(earth,v.normalize())
    const sides=n>=16?n:r1>.1?16:10
    const ratio=Math.round((r2/r1)*8)/8
    insert(ratio+'/'+sides,col,kind||(col===metal?'metal':'gloss'))
  }
  const post=(x,y,z,r,h,col,r2=r,n=10,finish)=>beam([x,y,z],[x,y+h,z],r,r2,col,n,finish)
  function orb(x,y,z,rx,ry,rz,color,finish='gloss',angle=0){
    temp.position.set(x,y,z);temp.scale.set(rx,ry,rz);temp.rotation.set(0,0,angle)
    insert('orb',color,finish)
  }
  function loop(x,y,z,r,color,finish='metal',horiz=false){
    temp.position.set(x,y,z);temp.scale.setScalar(r);temp.rotation.set(horiz?halfPi:0,0,0)
    insert('loop',color,finish)
  }
  const canvas=(w,h,paint)=>{
    const scale=w>590?1:w>280?2:3
    const sheet=document.createElement('canvas')
    sheet.width=Math.round(w*scale);sheet.height=Math.round(h*scale)
    const c=sheet.getContext('2d')
    c.scale(scale,scale)
    paint(c,w,h)
    const map=s.own(new T.CanvasTexture(sheet))
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    return map
  }
  const glow=s.glow
  s.glow=(x,y,z,tint,size,stretch)=>{
    const sprite=glow(x,y,z,tint,size*.663,stretch)
    sprite.material=s.own(sprite.material.clone())
    sprite.material.opacity=.366
    return sprite
  }
  const flush=s.flush
  const color=new T.Color()
  function finish(){
    flush()
    for(const [key,{mat,form,items}] of pools){
      const mesh=s.own(new T.InstancedMesh(shape(form),mat,items.length))
      for(let i=0;i<items.length;i++){
        const [matrix,tint]=items[i]
        mesh.setMatrixAt(i,matrix)
        mesh.setColorAt(i,color.set(tint))
      }
      mesh.name=key
      mesh.castShadow=!['glass','lamp','led'].includes(mat.name)&&!mat.isMeshBasicMaterial&&!mat.transparent
      mesh.receiveShadow=true
      mesh.computeBoundingSphere()
      root.add(mesh)
    }
    pools.clear()
  }
  return Object.assign(s,{canvas,box,slab,beam,post,orb,loop,finish,root})
}
