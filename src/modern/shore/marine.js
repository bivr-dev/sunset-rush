import * as T from 'three'
import {prepareTint} from '../instance-colors.js'
import {TAU} from '../../world.js'
import {yachts,seaLevel,wave} from '../../marine/chart.js'
import {attach,Surface,standard} from './mesh.js'
import {PaintedShell,livery} from './metal.js'

const ivory=0xf3efe2,white=0xfff9ed,ochre=0xce9160
const trim='@ceramic',glass='visor',rope='steel',steel='alloy'
const sails=[0xf98828,0x43abff,0x7543fa,0x4e81fd,0x87fff1,0xf99135]

function keel(b,near){
  const station=(t,y,k)=>{
    const breadth=1.711*(1-(1-t)**3.7)*(1-.273*t**5)
    const sheer=1.381-.443*t+.193*t*t
    const width=breadth*(.539+.461*Math.min(1,.24+.76*y))
    return [width*k,sheer*y,-3.84+t*6.97+Math.pow(Math.max(0,y),1.89)*(t*1.095-.684)]
  }
  const n=near?22:9
  for(const k of [-1,1]){
    for(const [a,c,col] of [[-.45,.209,'composite'],[.209,.288,'coil'],[.288,.612,'ceramic'],
      [.612,.741,trim],[.741,.825,'alloy'],[.825,.906,'glass'],[.906,.956,'@lamp'],[.956,1,'rubber']]){
      b.grid(n,1,(u,v)=>station(u,v?c:a,k),col)
      b.quad(station(1,a,k),station(1,a,0),station(1,c,0),station(1,c,k),col)
    }
    if(near){
      for(let i=0;i<3;i++){
        const t=.326+.19*i,p=station(t,.64,k)
        b.ellipsoid(p[0],p[1],p[2],.087,.105,.239,glass,8,5)
      }
      for(let i=1;i<9;i++){
        const a=station(i/8,1,k),c=station((i-1)/8,1,k)
        const end=[a[0],a[1]+.369,a[2]]
        b.tube(a,end,.019,.019,steel,5)
        b.tube([c[0],c[1]+.369,c[2]],end,.013,.013,steel,4)
      }
      for(const t of [.39,.711]){
        const p=station(t,1,k)
        b.tube([p[0],p[1]+.25,p[2]],[p[0]+.139*k,.738,p[2]],.017,.017,rope,4)
        b.ellipsoid(p[0]+.146*k,.839,p[2],.12,.311,.114,ivory,7,4)
      }
      b.tube([0,7.72,.568],[k*1.443,1.181,.687],.014,.014,rope,4)
      b.tube([0,9.35,.873],[k*.804,1.167,3.37],.014,.014,rope,4)
    }
  }
  b.grid(n,1,(u,v)=>station(u,1,2*v-1),'alloy')
  if(near){
    b.panel(0,1.371,.251,2.105,.671,3.427,'ceramic',.34)
    b.panel(0,1.778,.287,2.024,.46,3.161,'visor',.432)
    b.panel(0,2.03,.29,2.114,.175,3.09,'alloy',.429)
  }else{
    b.box(0,1.415,.263,2.031,.645,3.31,'ceramic')
    b.box(0,1.778,.287,2.024,.46,3.131,'glass')
  }
  b.box(0,2.11,.29,1.76,.101,2.907,'@lamp')
  if(near){
    for(const k of [-1,1])for(let j=0;j<4;j++)b.box(k*1.017,1.799,-.811+j*.74,.049,.409,.05,'alloy')
    b.box(0,2.178,.647,.839,.137,.967,'composite')
    b.box(0,2.251,.629,.764,.041,.931,glass)
    for(const k of [-1,1]){
      b.box(k*.715,1.232,2.851,.456,.387,1.31,white)
      b.box(k*.715,1.491,2.851,.469,.139,1.318,trim)
    }
    b.box(0,1.38,3.226,.108,.573,.119,steel)
    b.tube([0,1.566,3.173],[0,1.566,3.335],.264,.261,'copper',12,true)
  }
}

function yacht(near){
  const b=new PaintedShell()
  keel(b,near)
  // Carbon spars carry two swept, blade-shaped wings. Both spars and outer
  // tips fit the mooring footprint used by the original sailing craft.
  b.tube([0,1.19,0],[0,10.417,1.023],.169,.078,'steel',near?8:5)
  b.tube([0,10.387,1.021],[0,10.612,1.053],.104,.074,'taxi',6,true)
  for(const fore of [1,-1]){
    const point=(u,v,offset=0)=>{
      const bulge=Math.sin(u*Math.PI)*(.391+.121*Math.sin(v*Math.PI))
      const shape=.872+.351*Math.sin(Math.PI*v)-.817*v**1.18
      const z=.166+.805*v+fore*(.128+u*shape*(fore>0?3.461:4.194))
      return [fore*(.104+u*shape*.628+bulge)+offset,2.418+v*(fore>0?7.96:6.732)+u*.717*(1-v),z]
    }
    const cloth=fore>0?'ceramic':'@ceramic'
    const spans=near?[0,.044,.147,.303,.463,.616,.769,.912,.953,1]:[0,.146,.457,.771,.941,1]
    const rows=near?[0,.094,.137,.211,.319,.411,.447,.478,.495,.61,.729,.855,1]:[0,.137,.411,.454,.716,1]
    // Split the panel at its alloy, cell and LED boundaries so no decal can
    // intersect a curved sail as it pitches or its level of detail changes.
    for(let i=0;i<spans.length-1;i++){
      const s=spans[i],t=spans[i+1],cx=(s+t)*.5
      for(let j=0;j<rows.length-1;j++){
        const a=rows[j],c=rows[j+1],cy=(a+c)*.5
        const color=cx>.94?'@lamp':cx<.08?'steel':cy>.411&&cy<.461?'@lamp':
          cy>.478&&cy<.495?'pulse':cx>.145&&cx<.767&&cy>.136&&cy<.411?'visor':cloth
        b.quad(point(s,a),point(t,a),point(t,c),point(s,c),color)
      }
    }
    if(near)for(const side of [0,1]){
      for(let j=0;j<rows.length-1;j++)
        b.tube(point(side,rows[j]),point(side,rows[j+1]),.036,.034,side?'steel':'alloy',4)
      for(const u of [.147,.767]){
        b.tube(point(u,.137),point(u,.411),.013,.013,'pool',4)
      }
    }
    b.tube([0,2.266,.116],point(1,0),.083,.056,'alloy',near?7:4)
    b.tube([0,fore>0?10.341:9.139,fore>0?1.012:.876],point(1,1),.071,.051,'steel',5)
  }
  return b.geo()
}

function movableTint(parent,geo,material,label,count,shadows=false){
  const m=attach(parent,new T.InstancedMesh(geo,material,count),label,shadows)
  m.frustumCulled=false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return m
}

export function sailboats(root){
  const material=livery()
  const boats=yachts.map(y=>({...y,color:new T.Color(sails[y.i%sails.length])}))
  const near=movableTint(root,yacht(true),material,'sloops',boats.length,true)
  const far=movableTint(root,yacht(false),material,'sloops distant',boats.length)
  prepareTint(near)
  prepareTint(far)
  const transform=new T.Object3D()
  return (camera,frame)=>{
    const {time,rain,low}=frame
    material.userData.weather(frame)
    const {x,z}=camera.position,e=camera.matrixWorld.elements
    near.count=0;far.count=0
    for(const o of boats){
      const u=o.x-x,v=o.z-z,d=u*u+v*v
      if(d>(low?155:300)**2||u*e[8]+v*e[10]>14)continue
      if(d>83**2&&Math.abs(u*e[0]+v*e[2])>-(u*e[8]+v*e[10])*1.44+18)continue
      const mesh=d<(low?36:81)**2?near:far
      const k=.64+(rain||0)*1.46
      transform.position.set(o.x,seaLevel+.061*wave(time,o.x,o.z)*k,o.z)
      transform.scale.setScalar(o.k)
      transform.rotation.set(.029*Math.cos(time*1.248+o.i)*k,.243*Math.sin(o.i*3.34)+.041*Math.cos(time*.366+o.i),.056*Math.sin(time*1.635+o.i)*k,'YXZ')
      transform.updateMatrix()
      mesh.setMatrixAt(mesh.count,transform.matrix)
      mesh.setColorAt(mesh.count,o.color)
      mesh.count++
    }
    for(const m of [near,far]){
      m.visible=!!m.count
      if(!m.count)continue
      m.instanceMatrix.needsUpdate=true
      m.instanceColor.needsUpdate=true
    }
  }
}

function gull(){
  const b=new Surface()
  b.ellipsoid(0,0,0,.117,.113,.354,ivory,7,4)
  b.ellipsoid(0,.099,-.303,.084,.093,.117,white,6,4)
  b.tube([0,.085,-.392],[0,.064,-.517],.033,.007,ochre,5)
  b.quad([-.069,.02,.17],[.069,.02,.17],[.143,.06,.5],[-.143,.06,.5],0xd7d4cb)
  for(const k of [-1,1]){
    const p=(x,y,z)=>[x*k,y,z]
    b.quad(p(.038,.067,-.126),p(.536,.235,-.181),p(.581,.193,.059),p(.061,.066,.217),0xd6d4cc)
    b.quad(p(.536,.235,-.181),p(.816,.238,.003),p(.825,.203,.175),p(.581,.193,.059),ivory)
    b.tri(p(.816,.238,.003),p(1.131,.085,.21),p(.825,.203,.175),0x45505d)
    for(let i=0;i<5;i++)b.tri(p(.821,.224,.069),p(.855,.193,.153),p(1.109-i*.051,.084+i*.017,.227+i*.009),0x313a43)
  }
  return b.geo()
}

export function gulls(parent){
  const wing=standard({side:T.DoubleSide})
  const flap={value:0}
  wing.customProgramCacheKey=()=>'shore/gulls'
  wing.onBeforeCompile=shader=>{
    shader.uniforms.flap=flap
    shader.vertexShader='uniform float flap;\n'+shader.vertexShader.replace('#include <begin_vertex>',String.raw`
      #include <begin_vertex>
      float f=flap+instanceMatrix[3].z*.12;
      float size=max(0.,abs(position.x)-.124);
      float fly=.08+.92*smoothstep(.07,.72,sin(f*1.41));
      transformed.y+=size*sin(f*7.2-size*.8)*.39*fly;
      transformed.x*=1.-.124*size*fly*abs(sin(f*7.2));
    `)
  }
  const m=movableTint(parent,gull(),wing,'terns',15)
  const obj=new T.Object3D()
  return (camera,{time,low})=>{
    m.count=0
    flap.value=time
    for(let i=0;i<15;i++){
      const radio=i>=12
      const a=radio?time*.174+(i-12)*.58:time*.122+i*.186
      const r=19+(i-12)*1.17
      const x=radio?177+Math.cos(a)*r:37+Math.sin(a)*24
      const z=radio?341+Math.sin(a)*r:165-138*Math.floor(i/4)+Math.cos(a)*29
      if((x-camera.position.x)**2+(z-camera.position.z)**2>(low?79:172)**2)continue
      obj.position.set(x,12+Math.sin(time*.71+i)*1.65+i%3,z)
      obj.rotation.set(.047*Math.cos(time*.71+i),radio?Math.PI-a:a-Math.PI/2,.22*Math.sin(a*5),'YXZ')
      obj.scale.setScalar(.81+.08*(i%3))
      obj.updateMatrix()
      m.setMatrixAt(m.count++,obj.matrix)
    }
    m.instanceMatrix.needsUpdate=!!m.count
    m.visible=!!m.count
  }
}
