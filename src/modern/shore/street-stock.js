import * as T from 'three'
import {XS,ZS,district,random} from '../../world.js'
import {plating} from './metal.js'
import {softShadow,shade} from './fabric.js'
import {instancePool,Surface} from './mesh.js'
import {streetSightline} from '../street-kit.js'

// Unwrap at fabrication scale. Each hard edge already splits its vertices.
export function stock(shell){
  const g=shell.geo(),{normal,position,uv}=g.attributes
  for(let i=shell.unwrapped||0;i<position.count;i++){
    const x=Math.abs(normal.getX(i)),y=Math.abs(normal.getY(i)),z=Math.abs(normal.getZ(i))
    const flat=y>Math.max(x,z)
    const u=flat||z>x?position.getX(i):position.getZ(i)
    const v=flat?-position.getZ(i):position.getY(i)
    uv.setXY(i,.687*u+.163,.687*v+.246)
  }
  return g
}

// Preserve the shared camera and vehicle clearance logic when adding the
// ceramic finish, printed graphics and the hydrant's PBR material.
export function clearRoad(materials,camera){
  const recipes=materials.map(m=>[m.onBeforeCompile,m.customProgramCacheKey()])
  const sightline=streetSightline(materials,camera)
  materials.forEach((m,i)=>{
    const visibility=m.onBeforeCompile,[stock,key]=recipes[i]
    m.customProgramCacheKey=()=>key+'/street-clearance'
    m.onBeforeCompile=(s,r)=>{
      stock.call(m,s,r)
      visibility.call(m,s,r)
    }
  })
  return sightline
}

// District runs share one draw. The heritage sea wall keeps its turquoise
// enamel and the storefront side has pink glass to echo the arcade lights.
const colours={beach:0x36c3cf,ocean:0xb15e92,harbor:0xf58227,market:0x3da184,
  downtown:0x4659db,heights:0xd3bc87,midtown:0x7b63e7}
const samples=new Map(Object.entries(colours).map(([key,colour])=>[key,new T.Color(colour)]))

export function streetscape(probe){
  const m=plating(),compile=m.onBeforeCompile
  m.userData.dye=true
  m.envMapIntensity=1.34
  m.name='Port Azure · satin titanium, folded enamel and glazed inset'
  m.customProgramCacheKey=()=>'tidal/furniture-3'
  m.onBeforeCompile=(s,r)=>{
    compile(s,r)
    s.uniforms.municipalProbe={get value(){return probe.texture}}
    s.vertexShader='attribute float dyeMask;\n'+s.vertexShader.replace('#include <color_vertex>',String.raw`
      #include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        vColor.rgb=mix(color,vColor.rgb,dyeMask);
      #endif
    `)
    s.fragmentShader='uniform samplerCube municipalProbe;\n'+s.fragmentShader
      .replace('#include <map_fragment>',String.raw`
        #ifdef USE_MAP
          vec3 oxide=texture2D(map,vMapUv).rgb;
          float wear=clamp(.491+dot(oxide,vec3(2.47,3.81,1.615)),.358,1.552);
          diffuseColor.rgb*=mix(1.,wear,.473*(1.-smoothstep(.4,1.55,vCoating.z)));
        #endif
      `)
      .replace('#include <opaque_fragment>',String.raw`
        // The rail, shop and wet crossing actually facing each street fitting
        // appear across the enamel and sharper machined edges.
        float polish=1.-smoothstep(.121,.48,roughnessFactor);
        vec3 city=textureLod(municipalProbe,reflected,roughnessFactor*6.+.39).rgb;
        city/=1.+.26*max(city.x,max(city.y,city.z));
        outgoingLight+=city*polish*(.133+.283*edge+.183*metalnessFactor);
        #include <opaque_fragment>
      `)
      .replace('#include <metalnessmap_fragment>',String.raw`
        #include <metalnessmap_fragment>
        #ifdef USE_ROUGHNESSMAP
          roughnessFactor=clamp(roughnessFactor+(texelRoughness.g-.387)*.49,.08,.89);
        #endif
      `)
  }
  // The guideway has already prepared this set in createModern. Its textures
  // are shared by both collections, including during WebGL context recovery.
  m.userData.bind=(frame,alloy)=>{
    const {rain=0,damp=0,time,dusk}=frame
    m.userData.weather({time,dusk,rain:rain+damp*(1-rain)})
    if(m.map||!alloy?.material?.map)return
    const {map,normalMap,roughnessMap,aoMap}=alloy.material
    Object.assign(m,{map,normalMap,aoMap,roughnessMap,aoMapIntensity:.63})
    m.normalScale.set(1.327,1.327)
    m.needsUpdate=true
  }
  return m
}

export function distribution(scene,label,asset,material,sites,range,detail=30,inlay=null){
  const branches=[instancePool(scene,asset(true),material,label,sites.length,true),
    instancePool(scene,asset(false),material,label+' / distant',sites.length,true)]
  const garnish=inlay&&instancePool(scene,inlay.geometry,inlay.material,inlay.label,sites.length,false)
  const list=[[],[]],all=[],m=new T.Object3D()
  const items=sites.map(({x,z,y=0,a=0,s=1},id)=>{
    m.position.set(x,y,z)
    m.rotation.set(0,a,0)
    m.scale.setScalar(s)
    m.updateMatrix()
    const color=samples.get(x>0?'beach':district(x,z))
    return {id,x,z,color,matrix:m.matrix.clone()}
  })
  return (p,low)=>{
    const far=range*(low?.77:1),near=detail*(low?.61:1)
    all.length=list[0].length=list[1].length=0
    for(const item of items){
      const d=(item.x-p.x)**2+(item.z-p.z)**2
      if(d>=far*far)continue
      list[d<near*near?0:1].push(item)
      if(garnish)all.push(item)
    }
    branches[0].set(list[0])
    branches[1].set(list[1])
    if(garnish)garnish.set(all)
  }
}

export function contacts(scene,groups){
  const b=new Surface()
  shade(b,0,0,1,1)
  const items=[],m=new T.Object3D(),near=[]
  for(const [sites,w,d,offset=0] of groups){
    for(const {x,z,a=0} of sites){
      m.position.set(x+Math.sin(a)*offset,.124,z+Math.cos(a)*offset)
      m.rotation.set(0,a,0)
      m.scale.set(w,1,d)
      m.updateMatrix()
      items.push({id:items.length,x,z,matrix:m.matrix.clone()})
    }
  }
  const material=softShadow()
  material.opacity=.584
  material.color.set(0x110d24)
  const list=instancePool(scene,b.geo(),material,'Street contact',items.length,false)
  return {material,show(p,low){
    near.length=0
    const range=low?32:55
    for(const item of items)if((item.x-p.x)**2+(item.z-p.z)**2<range*range)near.push(item)
    list.set(near)
  }}
}

// Retain the municipal layout and random stream from the earlier renderer.
// Rotation also determines which side the fixtures face on the promenade.
export function streetSites(){
  const seats=[],bins=[],press=[],hydrants=[],lamps=[],r=random(167)
  for(const x of XS){
    for(const z of ZS.slice(0,-1)){
      lamps.push({x:x-10.72,z:z+28})
      if(x<0)lamps.push({x:x+10.72,z:z+69,a:Math.PI})
      if(x===0){
        seats.push({x:16.8,z:z+48,a:Math.PI},{x:16.8,z:z+20,a:Math.PI},{x:-11.9,z:z+60})
        bins.push({x:16.58,z:z+43})
        press.push({x:-11.6,z:z+37})
        hydrants.push({x:-10.62,z:z+51,y:.12,a:-1.57,s:1.14})
      }else{
        const s=r()<.5?1:-1
        if(r()<.6)seats.push({x:x+s*11.7,z:z+39,a:s===1?Math.PI:0})
        if(r()<.68)bins.push({x:x-s*11.1,z:z+59})
        if(r()<.57)press.push({x:x+s*11.45,z:z+43,a:s>0?Math.PI:0})
        if(r()<.6)hydrants.push({x:x-s*10.64,z:z+26,y:.12,a:-s*1.57})
      }
    }
  }
  return {seats,bins,press,hydrants,lamps}
}
