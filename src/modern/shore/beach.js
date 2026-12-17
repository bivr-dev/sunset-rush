import * as T from 'three'
import {TAU,random} from '../../world.js'
import {parasols} from '../../marine/chart.js'
import {Surface} from './mesh.js'
import {clearance,beachPool} from './clearance.js'
import {PaintedShell,livery} from './metal.js'
import {dunes} from './dunes.js'
import {picnic} from './picnic.js'
import {visitors} from './visitors.js'
import {cloth,shade,softShadow} from './fabric.js'

const colors=[0x216c93,0x713dd3,0xa9dcea,0x015986,0xf58a43,0x0dbcae,0x258dbd,0x7444b1]
const club=[
  [25,17],[28,26],[38,18],[44,22],[42,33],[36,35],[39,40],[27,45],
  [44,43],[35.8,47],[24,53],[45,52],[38,57],[27,63],[36.4,69],[45,62],
  [26,-24],[27,-39],[44,-102],[40,-113],[38,-126],[28,-173],[27,-306]
]

function chaise(b,z,near){
  // Follow the original recliner curve so seated guests still meet the cloth.
  const sections=[[-.357,.97,.298],[-.222,.805,.351],[.182,.321,.357],
    [.289,.283,.363],[1.27,.265,.362],[1.54,.262,.368],[1.653,.224,.309]]
  const pt=(i,v,l)=>{
    const [x,y,width]=sections[i],support=i<2
    return [x-(support?.079:0)*l,y-l*(support?.043:.074)+.02*(2*v-1)**2,z+(v*2-1)*width]
  }
  for(let i=0;i<sections.length-1;i++){
    b.grid(near?5:1,1,(u,v)=>pt(i+v,u,0),i===0?'@ceramic':'ceramic')
    for(const s of [0,1])b.quad(pt(i,s,0),pt(i+1,s,0),pt(i+1,s,1),pt(i,s,1),i===1?'pool':'steel')
    if(near)b.grid(1,1,(u,v)=>pt(i+v,u,1),'composite')
  }
  for(const i of [0,6])b.quad(pt(i,0,0),pt(i,1,0),pt(i,1,1),pt(i,0,1),'alloy')
  if(!near){
    b.box(.824,.117,z,1.178,.232,.591,'composite')
    return
  }
  b.panel(.727,.08,z,1.291,.156,.611,'rubber',.21)
  b.panel(.726,.182,z,1.41,.096,.651,'@ceramic',.171,.021)
  b.box(1.441,.178,z,.039,.049,.317,'indigo')
  for(const k of [-1,1]){
    const side=z+k*.362
    b.strut([.605,.194,side],[.311,.499,side],.123,.12,.078,.084,'alloy')
    b.strut([.318,.505,side],[-.051,.537,side],.08,.078,.067,.079,'composite')
    b.strut([.306,.521,side],[-.039,.556,side],.021,.086,.026,.082,'coil')
    b.strut([.127,.336,side],[-.31,.852,side],.044,.029,.032,.043,'@lamp')
    b.tube([.251,.284,side],[.251,.284,side+k*.069],.089,.073,'rubber',8,true)
    b.tube([.251,.284,side+k*.07],[.251,.284,side+k*.081],.043,.038,'copper',7,true)
  }
}

function canopy(target,metal=false){
  const material=metal?livery():cloth()
  material.userData.dye=true
  const fabric=material.onBeforeCompile
  material.customProgramCacheKey=()=>metal?'shore/parasol-petal':'shore/parasol'
  material.onBeforeCompile=s=>{
    fabric(s)
    const vary='varying float shadeClearance;\n'
    s.uniforms.beachTarget=target
    s.vertexShader=vary+'attribute float occludes; uniform vec3 beachTarget;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      shadeClearance=1.;
      if(occludes>.5&&cameraPosition.y>.0){
        vec3 mast=(modelMatrix*instanceMatrix[3]).xyz;
        vec3 delta=beachTarget-cameraPosition;
        float u=clamp(dot(mast.xz-cameraPosition.xz,delta.xz)/max(.0001,dot(delta.xz,delta.xz)),0.,1.);
        vec3 ray=(cameraPosition+delta*u-mast)/length(instanceMatrix[0].xyz);
        float gap=length(ray.xz);
        float pole=max(smoothstep(.283,.819,gap),smoothstep(2.764,3.42,ray.y));
        float top=max(smoothstep(1.567,2.149,gap),smoothstep(.771,1.432,abs(2.368-ray.y)));
        float board=max(smoothstep(.377,.953,gap),smoothstep(1.086,1.482,abs(1.-ray.y)));
        shadeClearance=occludes>1.5?board:min(pole,top);
      }
    `)
    s.fragmentShader=vary+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      if(shadeClearance<.999){
        float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.067111,.005837))));
        if(shadeClearance<.001||shadeClearance<dither)discard;
      }
    `)
  }
  return material
}

function parasol(near){
  const b=new PaintedShell(),count=6
  b.tube([0,-.018,0],[0,2.68,0],.061,.043,'steel',near?9:5)
  if(near){
    b.tube([0,0,0],[0,.173,0],.321,.107,'alloy',12,true)
    b.tube([0,1.681,0],[0,1.847,0],.111,.13,'composite',9,true)
    b.tube([0,1.854,0],[0,1.943,0],.091,.092,'lamp',9,true)
    b.tube([0,2.439,0],[0,2.662,0],.093,.356,'pool',12)
    b.tube([0,2.692,0],[0,2.767,0],.251,.183,'coil',12,true)
  }
  b.tube([0,2.622,0],[0,2.729,0],.36,.256,'steel',near?12:6,true)
  // Six independently hinged, shallow double-curved solar collectors.
  for(let j=0;j<count;j++){
    const ang=j*TAU/count
    const rib=(u,v,depth=0)=>{
      const bend=Math.sin(Math.PI*u)
      const t=ang+(.047+.916*u)*TAU/count+.184*v
      const r=.073+v*(1.467+.264*bend)
      const h=2.697-.793*v+.32*v*v+.157*bend*v-.097*u*v+depth
      return [Math.cos(t)*r,h,Math.sin(t)*r]
    }
    b.grid(near?6:2,near?5:2,(u,v)=>rib(u,v),j%3===1?'pearl':'@ceramic')
    b.grid(near?6:2,1,(u,v)=>rib(u,1,-.083*v),j%3===1?'indigo':'coil')
    b.grid(1,near?4:1,(u,v)=>rib(1,v,-.065*u),'steel')
    if(near){
      b.grid(6,4,(u,v)=>rib(.098+.804*u,.171+.736*v,.011),'visor')
      for(let k=1;k<5;k++)b.grid(1,4,(u,v)=>rib(.11+.153*k+.009*u,.191+.714*v,.021),'alloy')
      b.grid(6,1,(u,v)=>rib(u,.932+.029*v,.015),'lamp')
      b.grid(6,1,(u,v)=>rib(u,1,-.083-.037*v),'steel')
      b.tube([0,2.613,0],rib(.5,.562,-.085),.057,.046,'alloy',5)
      b.tube(rib(.5,.562,-.085),rib(.5,.986,-.066),.047,.031,'steel',5)
      b.tube([0,1.816,0],rib(.5,.563,-.085),.026,.028,'alloy',6)
      b.tube(rib(.5,.437,-.111),rib(.5,.578,-.111),.044,.04,'@lamp',5)
    }
  }
  const top=b.pos.length/3
  chaise(b,-.721,near)
  const left=b.pos.length/3
  chaise(b,.721,near)
  const right=b.pos.length/3
  if(near){
    b.panel(-.854,.18,.29,.384,.36,.516,'@ceramic',.071)
    b.panel(-.854,.385,.29,.411,.085,.527,'ceramic',.069)
    b.box(-.848,.314,.29,.409,.034,.487,'sill')
    b.box(-.87,.459,.29,.064,.074,.205,'steel')
    b.tube([.73,0,0],[.73,.397,0],.064,.044,'alloy',7)
    b.tube([.73,.376,0],[.73,.409,0],.241,.239,'coil',12)
    b.tube([.73,.409,0],[.73,.43,0],.241,.241,'composite',12,true)
    b.tube([.79,.43,0],[.79,.566,0],.034,.038,'@ceramic',7,true)
    b.tube([.79,.565,0],[.79,.579,0],.038,.042,'alloy',7,true)
  }
  const g=b.geo()
  g.setAttribute('beachPart',new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count).fill(1,top,left).fill(2,left,right).fill(3,right),1))
  g.setAttribute('occludes',new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count).fill(1,0,top),1))
  return g
}

function sandPools(parent,count,pool){
  const lens=new Surface()
  shade(lens,.071,0,6.39,6.39,.009)
  const material=new T.ShaderMaterial({
    uniforms:{energy:{value:.464}},depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,
    transparent:true,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec4 beachCover;
      varying float beamScale;
      varying vec2 sand;
      varying vec3 tint;
      void main(){
        beamScale=beachCover.x;
        tint=instanceColor;
        sand=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying float beamScale;
      uniform float energy;
      varying vec2 sand;
      varying vec3 tint;
      void main(){
        float radius=length(sand);
        float axis=atan(sand.y,sand.x+.001);
        float aperture=.748+.224*cos(6.*axis-.24*radius);
        float falloff=smoothstep(.328,1.64,radius)*(1.-smoothstep(1.28,3.044,radius));
        vec3 beam=vec3(.083,.67,.971)+tint*.452;
        float area=.069*(1.-smoothstep(.248,2.381,radius))+.234*falloff*aperture;
        gl_FragColor=vec4(beam,area*energy*beamScale);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  material.userData.dye=true
  const spots=pool(parent,lens.geo(),material,'sand downlight',count,false)
  return (list,dusk)=>{
    material.uniforms.energy.value=.087+.922*dusk
    spots.set(list)
  }
}

export function beach(parent,city,maps,models){
  const a=new Surface(),pool=beachPool(),room=clearance()
  for(const z of [-.72,.72])shade(a,.53,z,3.14,1.56)
  shade(a,-.792,.29,1.1,.879)
  shade(a,0,0,1.28,1.29)
  shade(a,0,0,4.26,3.904)
  const contactGeometry=a.geo()
  contactGeometry.setAttribute('beachPart',new T.Uint8BufferAttribute(new Uint8Array(a.pos.length/3).fill(1,0,4).fill(2,4,8).fill(3,8,12),1))
  const umbrellas=[...parasols]
  for(const [x,z] of club){
    if(umbrellas.some(s=>(s.x-x)**2+(s.z-z)**2<17))continue
    if(city.solids.some(s=>s.x>18&&Math.abs(s.x-x)<2.1+s.w*.5&&Math.abs(s.z-z)<2.1+s.d*.5))continue
    umbrellas.push({x,z,i:umbrellas.length+3})
  }
  const m=new T.Object3D(),r=random(17944)
  const rows=umbrellas.map(({x,z,i},id)=>{
    m.position.set(x,.039,z)
    m.rotation.y=(r()-.51)*.94
    m.scale.setScalar(.93+.195*r())
    m.updateMatrix()
    return {id,x,z,matrix:m.matrix.clone(),color:new T.Color(colors[(i+Math.floor(r()*5))%colors.length])}
  })
  const chair=z=>[[-.17,z,.551],[.55,z,.554],[1.311,z,.542]]
  const left=chair(-.721),right=chair(.721)
  for(const row of rows)room.register(row,[[0,0,.335]],left,right,[[-.854,.29,.354],[.73,0,.263]])
  const grass=dunes(parent,maps,rows,city)
  const guests=visitors(parent,rows,models)
  const target={value:new T.Vector3()}
  const fabric=canopy(target)
  const mats=picnic(parent,rows,fabric,pool,room)
  const petals=canopy(target,true)
  const near=pool(parent,parasol(true),petals,'beach club',rows.length,true)
  const far=pool(parent,parasol(false),petals,'beach club distance',rows.length,true)
  const shadows=pool(parent,contactGeometry,softShadow(),'beach contact',rows.length,false)
  const spill=sandPools(parent,rows.length,pool)
  const detailed=[],distant=[],contact=[]
  return (camera,frame)=>{
    const {p}=frame
    target.value.set(p.x,(p.height||0)+(p.rampHeight||0)+(p.onFoot?1.231:.91),p.z)
    room.update(frame)
    grass(camera,frame)
    guests(camera,frame)
    mats(camera,frame)
    const {low,rain}=frame
    const {x,z}=camera.position
    const e=camera.matrixWorld.elements
    const close=low?19:36,max=low?130:242
    detailed.length=0;distant.length=0;contact.length=0
    for(const obj of rows){
      const d=(obj.x-x)**2+(obj.z-z)**2
      if(d>max*max||d>close*close&&(obj.x-x)*e[8]+(obj.z-z)*e[10]>8)continue
      if(d<close*close)detailed.push(obj)
      else distant.push(obj)
      if(d<137**2)contact.push(obj)
    }
    fabric.roughness=.8-.22*(rain||0)
    petals.userData.weather(frame)
    near.set(detailed)
    far.set(distant)
    shadows.set(contact)
    spill(contact,frame.dusk)
  }
}
