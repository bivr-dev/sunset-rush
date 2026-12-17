import * as T from 'three'
import {XS,ZS,parks,random} from '../world.js'
import bitumen from './assets/bitumen-base.webp'
import bitumenN from './assets/bitumen-normal.webp'
import bitumenA from './assets/bitumen-arm.webp'
import slabs from './assets/slabs-base.webp'
import slabsN from './assets/slabs-normal.webp'
import slabsA from './assets/slabs-arm.webp'
import sand from './assets/sand-base.webp'
import sandN from './assets/sand-normal.webp'
import sandA from './assets/sand-arm.webp'
import pavers from './assets/pavers-base.webp'
import paversN from './assets/pavers-normal.webp'
import paversA from './assets/pavers-arm.webp'
import {createCurbs} from './curbs.js'
import sidewalkShader from './sidewalk.glsl'
import {createSignalGrid} from './century/signal-grid.js'
import film from './century/puddles.glsl'
import roadShader from './road.glsl'

export async function maps(base,norm,arm,repeat=true){
  const textures=await Promise.all([base,norm,arm].map(async(url,i)=>{
    const map=await new T.TextureLoader().loadAsync(url)
    if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=8
    if(!i)map.colorSpace=T.SRGBColorSpace
    return map
  }))
  return {map:textures[0],normalMap:textures[1],roughnessMap:textures[2],aoMap:textures[2]}
}

function wear(){
  const tile=document.createElement('canvas'),size=1536,r=random(35564)
  tile.width=tile.height=size
  const c=tile.getContext('2d',{willReadFrequently:true})
  c.fillStyle='#f7f7f7'
  c.fillRect(0,0,size,size)
  for(let i=0;i<18000;i++){
    c.fillStyle=i%16?'#16161655':'#161616a5'
    const s=.4+r()**3*2.8
    c.fillRect(r()*size,r()*size,s,s*.8)
  }
  function fault(x,y,angle,n){
    for(let j=0;j<n;j++){
      const f=angle+(r()-.5)*1.74
      const tx=x+Math.cos(f)*5,ty=y+Math.sin(f)*5
      for(const l of [4,1.2]){
        c.lineWidth=l*r()+.75
        c.strokeStyle=l===4?'#362e2722':'#181818d0'
        c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke()
      }
      x=tx;y=ty
      angle+=.35*(r()-.5)
      if(n>14&&r()<.05)fault(x,y,angle+(r()<.5?1:-1),7)
    }
  }
  for(let i=0;i<48;i++)fault(r()*size,r()*size,r()*6.28,10+40*r())
  // Pack cracks, mineral grain and patchy stains into one mipmapped texture.
  // World space and proper filtering keep individual flecks stable at speed.
  const pixels=c.getImageData(0,0,size,size).data
  const stamp=(brush,count)=>{
    c.clearRect(0,0,size,size)
    c.fillStyle='#808080'
    c.fillRect(0,0,size,size)
    for(let i=0;i<count;i++){
      const x=r()*size,y=r()*size,w=brush*(.1+r()**2)
      c.fillStyle=r()>.5?'#fff6':'#12121261'
      c.beginPath()
      c.ellipse(x,y,w,w*(.5+r()*.8),r()*3,0,Math.PI*2)
      c.fill()
    }
    return c.getImageData(0,0,size,size).data
  }
  const spots=stamp(19,13412),pits=stamp(6,23432)
  for(let i=0;i<pixels.length;i+=4){
    pixels[i+1]=Math.round(r()*255)
    pixels[i+2]=spots[i]*.56+pits[i]*.44
  }
  const tex=new T.DataTexture(new Uint8Array(pixels.buffer),size,size)
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true
  tex.needsUpdate=true
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=6
  return tex
}

function flatSurface(scene,material,w,d,x,y,z,size,box=false){
  const geometry=box?new T.BoxGeometry(w,.18,d):new T.PlaneGeometry(w,d).rotateX(-Math.PI/2)
  const pos=geometry.attributes.position,uv=geometry.attributes.uv
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,(pos.getX(i)+x)/size,-(pos.getZ(i)+z)/size)
  }
  const mesh=new T.Mesh(geometry,material)
  mesh.position.set(x,y-(box?.09:0),z)
  mesh.receiveShadow=true
  scene.add(mesh)
  return mesh
}

export async function createTerrain({scene,planar}){
  const [asphalt,walk,coast,walkway]=await Promise.all([
    maps(bitumen,bitumenN,bitumenA),maps(slabs,slabsN,slabsA),
    maps(sand,sandN,sandA),maps(pavers,paversN,paversA)
  ])
  const edges=createCurbs({scene},walk)
  const signals=createSignalGrid()
  const wet={value:0},clock={value:0},precip={value:0}
  const water={...planar.uniforms,wet,clock,precip,wearMap:{value:wear()}}
  const road=new T.MeshStandardMaterial({...asphalt,roughness:.684,metalness:.018,normalScale:new T.Vector2(.649,.649)})
  const path=new T.MeshStandardMaterial({...walk,roughness:.85,normalScale:new T.Vector2(.64,.64),color:0xffede7})
  const board=new T.MeshStandardMaterial({...walkway,roughness:.9,normalScale:new T.Vector2(.65,.65),color:0xf5e5cf})
  const grit=new T.MeshStandardMaterial({...coast,roughness:1,color:0xffe6cf})
  const turf=new T.MeshStandardMaterial({...coast,roughness:1,color:0x6d953e})
  path.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,water)
    shader.vertexShader='varying vec3 vPath;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPath=(modelMatrix*vec4(position,1.)).xyz;')
    shader.fragmentShader='varying vec3 vPath;\n'+film+'\n'+shader.fragmentShader
      .replace('#include <map_fragment>',sidewalkShader)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor-.081+.24*(stains.b-.5)+.194*(spots.g-.5)+.174*(scuff.b-.5)-.28*standing,.127,.927);
      `)
      .replace('#include <opaque_fragment>',`
        float cover=(1.-.654*recess)*fracture*muted;
        outgoingLight=totalDiffuse*.863+reflectedLight.directDiffuse*.831+totalSpecular*(.34+.77*mica)*cover*line;
        outgoingLight+=surfaceFilm(vPath,normal,vViewPosition,roughnessFactor,standing,.43+.41*patina,pebble,.642*cover);
        #include <opaque_fragment>
      `)
  }
  road.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,water,{signalCells:{value:signals.map}})
    shader.vertexShader='varying vec3 vStreet;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vStreet=(modelMatrix*vec4(position,1.)).xyz;')
    shader.fragmentShader=`
      varying vec3 vStreet;
      uniform sampler2D signalCells;
      float aa(float c,float a,float e){float k=max(.002,e);return smoothstep(c-k,c+k,a);}
      float band(float v,float w,float a){return 1.-aa(w,abs(v),a);}
      ${film}
    `+shader.fragmentShader
      .replace('#include <map_fragment>','#include <map_fragment>\n'+roadShader)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor-.083+.66*(flakes-.5)+.188*dust+.33*variation+.47*pits-.025*tire+.126*paint-.14*wet-.223*standing,.094,.814);
      `)
      .replace('#include <opaque_fragment>', `
        vec3 highlights=mix(vec3(.023,.018,.023)*max(.1,.93+.56*dust+.741*coarse+pepper)*(.71+.29*small.r),vec3(.172,.137,.117),wet);
        float sparkle=(1.-.39*paint)*(.47+pepper*.231+small.g*.325+.51*standing);
        outgoingLight=totalDiffuse+totalEmissiveRadiance+totalSpecular*highlights*sparkle;
        float breakup=clamp(.746-1.48*coarse+.32*dust+.26*variation,.175,1.);
        outgoingLight+=surfaceFilm(vStreet,normal,vViewPosition,roughnessFactor,standing,breakup,gravel,glaze);
        outgoingLight+=lights;
        #include <opaque_fragment>
      `)
  }
  flatSurface(scene,road,596,788,-288,0,0,7.21)
  for(const x of XS.slice(0,-1))for(const z of ZS.slice(0,-1))flatSurface(scene,path,76,76,x+48,.12,z+48,7.91,true)
  for(const park of parks){
    const plaza=park.type==='plaza'
    if(park.type==='park'||plaza)flatSurface(scene,plaza?board:turf,64,64,park.x,.13,park.z,6)
  }
  flatSurface(scene,board,8,800,14,.12,0,7.2,true)
  // Furthest low-tide edge is 53.749 m. Keep sand under the foam but
  // end it before the first wave trough, even during a storm.
  flatSurface(scene,grit,36.4,808,36.2,.035,0,8.4)
  for(const [x,z,w,d] of [[-594,0,16,810],[-288,-401,596,14],[-288,401,596,14]])flatSurface(scene,path,w,d,x,.12,z,8.4,true)
  flatSurface(scene,path,1230,1650,-595,-.06,0,8)
  return frame=>{
    clock.value=frame.time
    edges(frame)
    signals.update(frame.time)
    precip.value=frame.rain
    wet.value=frame.damp+(1-frame.damp)*frame.rain
    path.roughness=.87-.47*frame.rain
    board.roughness=.92-.44*frame.rain
  }
}
