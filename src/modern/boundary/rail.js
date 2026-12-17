import * as T from 'three'
import {Surface,art,painted,standard} from '../shore/mesh.js'
import {laminate,led,cyan,amber,nickel,marine,basalt} from './coating.js'
import {edges,along,clearView} from './sites.js'
import {random} from '../../world.js'

function panel(){
  const c=art(1200,246)
  c.fillStyle='#101827'
  c.fillRect(0,0,1200,246)
  c.strokeStyle='#fc6735'
  c.lineWidth=4;c.strokeRect(7,6,1186,234)
  c.fillStyle='#ff9f38'
  for(let i=0;i<5;i++){
    const x=28+i*235
    c.beginPath()
    for(const [u,v] of [[0,123],[105,19],[193,19],[90,123],[193,227],[105,227]])c.lineTo(x+u,v)
    c.closePath();c.fill()
    c.fillStyle='#ffefd3'
    c.fillRect(x+176,116,21,14)
    c.fillStyle='#ff9f38'
  }
  c.fillStyle='#04103842'
  for(let j=6;j<244;j+=7)c.fillRect(0,j,1200,1.4)
  const r=random(614)
  for(let i=0;i<2700;i++){
    c.fillStyle=r()<.5?'#14181c57':'#d7dfed20'
    c.fillRect(r()*1200,r()*246,r()*5+.5,r()*4)
  }
  for(const x of [23,1177])for(const y of [22,224])for(const [radius,col] of [[7,'#111'],[5,'#85858a'],[3,'#ddd']]){
    c.fillStyle=col;c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fill()
  }
  return painted(c)
}

function casting(span){
  const r=new Surface()
  const a=-span/2,b=-a
  // Section of a cast concrete footing and the two steel corrugations.
  for(const profile of [
    [[.055,-.31],[.187,-.31],[.234,-.241],[.234,.31]],
    [[.534,-.117],[.55,-.255],[.626,-.285],[.754,-.15],[.864,-.288],[.935,-.268],[.987,-.127],[1.02,-.1],[1.022,.034]]
  ]){
    const steel=profile.length>4
    for(let j=1;j<profile.length;j++){
      const [y,z]=profile[j-1],[t,v]=profile[j]
      const c=steel?[0,marine,0x676e8f,0x414c65,basalt,0x404763,nickel,0x334867,0x7392a6][j]:0x535e73
      r.quad([b,y,z],[a,y,z],[a,t,v],[b,t,v],c)
    }
  }
  r.box(0,.495,.12,span,.078,.17,marine)
  r.box(0,.748,-.224,span,.113,.105,basalt)
  r.box(0,.748,-.282,span-.376,.044,.013,led(cyan,.91))
  for(const sign of [-1,1])r.box(sign*(span*.5-.093),.748,-.282,.125,.044,.013,led(amber))
  return r
}
function post(){
  const b=new Surface()
  for(const x of [-.066,.066])b.box(x,.752,.117,.017,1.178,.221,0x544e50)
  b.box(0,.74,.13,.128,1.18,.029,0x706971)
  b.box(0,.926,-.058,.184,.876,.091,marine)
  b.box(0,.253,.124,.333,.045,.295,0x5e574c)
  b.box(0,1.357,-.053,.212,.033,.151,0xbdb8ae)
  b.box(0,1.186,-.115,.161,.225,.043,0x332d2a)
  for(const x of [-.086,.086])for(const y of [.617,.909]){
    b.tube([x,y,-.26],[x,y,-.305],.023,.029,0x736961,6,true)
  }
  return b
}
function sign(){
  const s=new Surface()
  for(const x of [-1.35,1.35]){
    s.box(x,1.12,.152,.106,2.093,.11,0x736e68)
    s.box(x,.296,.121,.205,.29,.21,0x555050)
    for(const y of [1.37,1.97])s.box(x,y,.098,.157,.095,.223,0x3d3940)
  }
  s.box(0,1.68,0,4.08,.996,.118,basalt)
  for(const dir of [-1,1]){
    s.box(dir*2.036,1.68,0,.139,1.111,.212,nickel)
    s.box(dir*2.036,1.68,-.117,.073,.717,.043,led(amber,1.3))
    s.box(dir*1.774,2.187,-.068,.374,.051,.127,led(amber,.83))
  }
  return s
}
export function rails(ctx){
  const {add}=ctx
  const spans=[],posts=[],hangers=[],signs=[]
  for(const e of edges){
    const n=Math.ceil(e.length/10),w=e.length/n
    for(let i=0;i<n;i++)spans.push({...along(e,(i+.5)*w),w:w/10})
    for(let i=2;i<e.length;i+=5){
      const m=along(e,i)
      posts.push(m)
      hangers.push({...m,color:new T.Color(i%2?0xfb5a1b:0xffb928)})
    }
    for(let u=35;u<e.length;u+=96)signs.push(along(e,u))
  }
  const galvanized=laminate(ctx,{metalness:.476,roughness:.482})
  add('W-beam guardrail',casting(10),galvanized,spans,196,{lowMax:143})
  add('Flanged supports',post(),galvanized,posts,61,{lowMax:37})
  const distant=new Surface()
  distant.box(0,.758,0,.174,1.178,.15,0x645f61)
  add('Posts',distant,galvanized,posts,180,{min:61,lowMin:37,lowMax:142,cast:false})
  const reflectors=new Surface()
  reflectors.quad([.071,1.091,-.142],[-.071,1.091,-.142],[-.071,1.274,-.142],[.071,1.274,-.142])
  reflectors.quad([.07,1.071,-.144],[-.07,1.071,-.144],[-.07,1.108,-.144],[.07,1.108,-.144],[.53,.28,.16])
  const amber=new T.MeshBasicMaterial({vertexColors:true})
  add('Amber reflectors',reflectors,amber,hangers,174,{cast:false,receive:false})
  add('Sign posts',sign(),galvanized,signs,212)
  const chevrons=new Surface()
  chevrons.quad([2,1.248,-.062],[-2,1.248,-.062],[-2,2.112,-.062],[2,2.112,-.062])
  const map=panel()
  const face=standard({map,roughness:.48,metalness:.12,emissive:0xffffff,emissiveMap:map})
  add('Change of direction panels',chevrons,face,signs,212,{cast:false})
  clearView(galvanized,amber,face)
  return ({dusk,rain})=>{
    galvanized.roughness=.51-.24*rain
    face.emissiveIntensity=.72+1.17*dusk+.24*rain
    amber.color.setScalar(.9+1.31*dusk)
  }
}
