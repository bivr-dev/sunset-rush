import * as T from 'three'
import {Surface} from '../shore/mesh.js'
import {laminate,led,amber,cyan,nickel,basalt,marine} from './coating.js'
import {along,edges} from './sites.js'
import {elevation} from './land.js'
import {lerp} from '../../world.js'

const conductors=[[0,27.12],[-3.67,22.16],[3.67,22.16],[-4.6,17.64],[4.6,17.64]]

function steelwork(){
  const b=new Surface()
  b.box(0,.523,0,4.57,2.172,4.17,marine)
  b.box(0,1.628,0,4.36,.202,3.973,nickel)
  b.box(0,1.801,0,3.929,.206,3.717,led(amber,.861))
  b.tube([0,1.852,0],[0,15.281,0],1.811,.769,0x233450,6)
  b.tube([0,15.281,0],[0,27.071,0],.769,.114,nickel,6)
  for(const dir of [-1,1]){
    b.tube([dir*1.684,1.892,0],[dir*.749,15.769,0],.311,.161,marine,4)
    b.tube([dir*1.95,1.927,0],[dir*.927,15.711,0],.109,.068,led(cyan,1.377),4)
    b.tube([0,1.878,dir*1.803],[0,16.892,dir*.655],.297,.183,nickel,5)
    b.tube([0,3.218,dir*2.069],[0,11.36,dir*1.466],.133,.084,led(amber,1.441),4)
    b.tube([0,14.911,dir*.611],[0,19.3,dir*4.665],.245,.174,marine,4)
    b.tube([0,18.87,dir*3.105],[0,23.21,dir*3.547],.101,.072,nickel,4)
    b.tube([0,23.584,dir*3.634],[0,25.009,0],.106,.073,marine,4)
    b.box(0,26.711,dir*.805,.241,.102,1.618,marine)
    b.box(0,26.722,dir*1.589,.211,.283,.221,led(amber,1.229))
  }
  for(let j=0;j<3;j++){
    b.tube([0,6.414+j*.363,0],[0,6.568+j*.363,0],1.652,1.652,nickel,6)
    b.tube([0,14.829+j*.371,0],[0,14.982+j*.371,0],1.013,1.013,led(cyan,1.419),6)
  }
  for(const [z,y] of conductors.slice(1)){
    const sign=Math.sign(z),h=y+1.216
    b.box(0,h,z*.5,.612,.343,Math.abs(z)+.479,basalt)
    b.box(0,h+.18,z*.524,.355,.088,Math.abs(z)*.957,led(cyan))
    b.box(0,h,z,.746,.481,.613,marine)
    b.box(0,h,z+.312*sign,.616,.198,.091,led(amber,1.33))
    b.tube([0,h,z],[0,y,z],.046,.046,nickel,5)
    for(let j=0;j<4;j++)b.tube([0,y+.161+j*.219,z],[0,y+.241+j*.219,z],.169,.124,0x235379,6)
    b.box(0,y,z,.309,.144,.189,nickel)
  }
  return b
}
function jumper(anchors){
  const pos=[]
  for(let i=1;i<anchors.length;i++){
    const one=anchors[i-1],two=anchors[i]
    for(const [v,h] of conductors){
      const a=along(one,0,v),b=along(two,0,v)
      for(let j=0;j<18;j++)for(let k=0;k<2;k++){
        const t=(j+k)/18
        pos.push(lerp(a.x,b.x,t),lerp(one.y,two.y,t)+h-(v?12.58:8.4)*t*(1-t),lerp(a.z,b.z,t))
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  return geo
}
export function substation(ctx){
  const {parent,add}=ctx
  const poles=[],spans=[]
  const feeds=[[18,132,249,366,497],[28,155,275,388,518,648,766],[91,205,318,435,565]]
  for(const [i,stations] of feeds.entries()){
    const line=[]
    for(const u of stations){
      const a=along(edges[i],u,i===2?20:27)
      a.y=elevation(a.x,a.z)-.27
      line.push(a)
    }
    poles.push(...line)
    spans.push(line)
  }
  const steel=laminate(ctx)
  add('Port Azure transmission line',steelwork(),steel,poles,248,{lowMax:169,cast:false})
  const signal=new Surface()
  signal.box(0,27.145,0,.294,.329,.294,0xff3621)
  const beacons=new T.MeshBasicMaterial({vertexColors:true})
  add('Red mast markers',signal,beacons,poles,248,{lowMax:169,cast:false,receive:false})
  const wire=new T.LineBasicMaterial({color:0x241c38,transparent:true,opacity:.5,depthWrite:false})
  const reach={value:248}
  wire.onBeforeCompile=s=>{
    s.uniforms.wireReach=reach
    s.vertexShader='varying float spanRange;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      spanRange=length(position.xz-cameraPosition.xz);
    `)
    s.fragmentShader='uniform float wireReach;varying float spanRange;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      diffuseColor.a*=1.-smoothstep(.54*wireReach,.81*wireReach,spanRange);
      #include <opaque_fragment>
    `)
  }
  const wires=spans.map(line=>{
    const m=new T.LineSegments(jumper(line),wire)
    m.name='Boundary / Power lines'
    parent.add(m)
    return {line,m}
  })
  return ({low,dusk,time,p})=>{
    beacons.color.setScalar(.18+(.7+3*dusk)*Math.pow(.5+.5*Math.cos(time*3.7),5))
    wire.opacity=.41-.12*dusk
    reach.value=low?169:248
    for(const {line,m} of wires){
      m.visible=line.some(({x,z})=>(p.x-x)**2+(p.z-z)**2<(low?180:258)**2)
    }
  }
}
