import * as T from 'three'
import {Foundry} from './foundry.js'
import {localCopies} from '../street-kit.js'

// A narrow guideway crosses all eight blocks of the ocean boulevard. Both
// anchor points of every carriage follow the same C1-continuous centre line.
import {pathX,pathY,lead} from './axis.js'
const ice=0x26e7ff,ox=0x273544,carbon=0x0e1926,ceramic=0xdce3e6
const signal=0xf0971d,steel=0x677989,gold=0xffbb56
const low=-750,high=750,step=5
// A longer span over the beach access preserves the lifeguard's view.
const supports=Array.from({length:20},(_,i)=>-456+48*i).map(z=>z===312?325:z)
function runner(){
  const g=new Foundry()
  // One-piece track with chamfered corners and recessed power bars, built
  // as strips rather than stacked cubes to avoid cracks on the bends.
  const strand=(a,b,p,q,col,k=0,v=.53,m=.48)=>{
    const P=(pt,z)=>[pathX(z)+pt[0],pathY(z)+pt[1],z]
    g.tag(k,v,m).quad(P(p,a),P(p,b),P(q,b),P(q,a),col)
  }
  for(let z=low;z<high;z+=step){
    const b=z+step,i=z/step
    strand(z,b,[-1.38,.04],[1.38,.04],carbon)
    strand(z,b,[.78,-1.06],[-.78,-1.06],ox)
    for(const s of [-1,1]){
      const rib=(x,y,X,Y,color,k,v,m)=>strand(s>0?z:b,s>0?b:z,[s*x,y],[s*X,Y],color,k,v,m)
      rib(1.38,.04,1.52,-.14,steel)
      rib(1.52,-.14,1.52,-.23,carbon)
      rib(1.52,-.23,1.52,-.32,i%7===0?gold:ice,2,4.8,.19*s)
      rib(1.52,-.32,1.52,-.56,i%7===0?signal:ceramic,0,.67,.27)
      rib(1.52,-.56,1.15,-.82,ox)
      rib(1.15,-.82,1.07,-.82,ice,1,1.44)
      rib(1.07,-.82,.78,-1.06,steel)
    }
    if(z<-505||z>505)continue
    const x=pathX(z),y=pathY(z),yaw=Math.atan2(pathX(z+1)-pathX(z-1),2)
    g.tag(0,.78,.61).box(x,y-.445,z,3.146,.32,.136,carbon,yaw)
    g.box(x,y-.93,z,2.049,.399,.158,steel,yaw)
    if(i%2===0){
      g.tag(0,.51,.47).box(x,y-1.109,z,.79,.1,1.709,carbon,yaw)
      g.tag(1,3.18).box(x,y-1.168,z,.29,.02,1.382,i%8===0?gold:ice,yaw)
    }
  }
  // Single-sided pylons offer free passage below the rails.
  for(const z of supports){
    const x=pathX(z),y=pathY(z)
    g.tag(0,.76,.36)
    g.block(13.85,z,5.74,.92,1.57,y-7.17,ceramic,.19,.93,1.268,-2.222)
    g.block((x+11.72)*.5,z,y-1.973,14.3-x,1.77,.988,ox,.082,1.083,1.21)
    g.block(x,z,y-1.254,3.35,2,.65,steel,.175)
    g.tag(0,.47,.57).bar([13.32,6.482,z],[x-.81,y-1.53,z],.265,steel,.456,6)
    g.tag(1,2.176).bar([12.99,6.682,z],[x-.929,y-1.96,z],.064,ice,.084,6)
    g.tag(0,.77,.18).box(x-1.692,y-.794,z,.188,.55,1.77,signal)
    g.tag(1,4.72).box(x-1.79,y-.811,z,.05,.081,1.447,gold)
    for(const s of [-1,1]){
      g.tag(0,.69,.62).bar([11.76,y-1.68,z],[pathX(z+s*4.5)+.32,pathY(z+s*4.5)-.641,z+s*4.5],.19,ox,.165,7)
    }
  }
  return g.geometry()
}

function piling(){
  const g=new Foundry()
  g.tag(0,.8,.25).block(0,0,.027,1.58,2.29,.93,steel,.2,.76,.802)
  g.tag(0,.65,.26).block(0,0,.758,1.177,1.812,5.11,ceramic,.22,.763,.803)
  g.tag(0,.74,.48).block(0,0,5.516,1.28,1.849,.59,ox,.141)
  g.block(0,0,.888,1.214,1.99,.4,ox)
  g.tag(0,.61,.31).block(0,0,1.078,1.26,2.012,.175,signal)
  g.tag(1,1.89).block(0,0,5.823,1.31,1.867,.108,ice,.143)
  for(const s of [-1,1]){
    g.tag(0,.69,.59).block(.548*s,0,.392,.192,.916,4.58,ox,.2,.74,.79,-.121*s)
    g.tag(1,1.411).block(.643*s,0,1.39,.04,.119,3.388,ice,.15,1,1,-.116*s)
    for(let i=0;i<4;i++)g.tag(0,.58,.44).box(.505*s,5.059+.114*i,0,.05,.06,.743,ox)
  }
  return g.geometry()
}


function carriage(end){
  const g=new Foundry()
  // Lofted sections leave a curved brow over the windscreen. Each passenger
  // window has separate tinted glazing, mullions and a white outer shell.
  const section=(z,s=1,t=1,k=0)=>[
    [-1.022,.107],[1.022,.107],[1.365,.369],[1.459,.724],[1.474,.908],
    [1.466,1.028],[1.407,2.109],[1.312,2.27],[1.09,2.469],[.902,2.507],
    [-.902,2.507],[-1.09,2.469],[-1.312,2.27],[-1.407,2.109],[-1.466,1.028],
    [-1.474,.908],[-1.459,.724],[-1.365,.369]
  ].map(([x,y])=>[x*s,.46+(y-.46)*t,z-(y-.46)*k])
  const profile=[section(-6.87,.88,.93),section(-6.55),section(end?4.98:6.55)]
  if(end)profile.push(section(6.19,.986,.967,.423),section(7.261,.83,.482,.495),section(7.638,.595,.303,.125))
  else profile.push(section(6.87,.88,.93))
  for(let i=1;i<profile.length;i++){
    const a=profile[i-1],b=profile[i]
    const tip=end&&i>=4
    for(let j=0;j<a.length;j++){
      const next=(j+1)%a.length,t=Math.min(j,18-j)
      let c=ceramic
      g.tag(0,.648,.26)
      if(t<=1){c=carbon;g.tag(0,.739,.71)}
      if(t===3){g.tag(1,3.33);c=ice}
      if(t===4||t===6){g.tag(0,.483,.672);c=carbon}
      if(t===5){
        if(i===2){g.tag(3,.883);c=0xb3f5ff}
        else c=carbon
      }
      if(t===8)c=tip?carbon:steel
      if(t===9){
        c=tip?0x143148:ox
        if(tip)g.tag(3,.17)
      }
      g.quad(a[j],a[next],b[next],b[j],c)
    }
  }
  for(const [u,flip] of [[profile[0],true],[profile.at(-1),false]]){
    const pts=flip?u.slice().reverse():u
    for(let j=1;j<17;j+=2)g.tag(0,.59,.7).quad(pts[0],pts[j],pts[j+1],pts[j+2],end&&!flip?ceramic:carbon)
  }
  for(const s of [-1,1]){
    for(const z of [-5.22,-1.54,1.61,4.11]){
      g.tag(0,.66,.58).box(1.433*s,1.596,z,.103,1.248,.100,carbon)
      g.tag(0,.461,.44).box(1.484*s,.592,z,.054,.41,.117,steel)
    }
    for(const z of [-4.61,3.439]){
      g.tag(0,.674,.31).box(1.448*s,1.378,z,.054,1.894,1.125,signal)
      g.tag(0,.488,.66).box(1.478*s,1.557,z,.018,1.115,.775,carbon)
      g.tag(3,.249).box(1.492*s,1.574,z,.014,.825,.636,ice)
      g.tag(1,3.8).box(1.485*s,2.233,z,.048,.058,.78,gold)
    }
    for(let j=0;j<6;j++)g.tag(0,.377,.34).box(1.472*s,.559,-3.712+j*.222,.023,.318,.125,ox,0,0,-.54)
    for(const z of [-4.53,4.23]){
      g.tag(0,.511,.57).block(.846*s,z,.023,1.04,2.3,.244,carbon,.25)
      g.tag(1,3.44).box(1.36*s,.16,z,.102,.07,1.532,ice)
    }
    if(end){
      g.tag(0,.48,.71).bar([.26*s,.579,7.67],[1.31*s,.705,6.808],.133,ox,.11,6)
      g.tag(1,9.86).bar([.333*s,.58,7.749],[1.355*s,.723,6.84],.07,0xe9fbff,.053,7)
    }
  }
  g.tag(0,.38,.6).block(0,-1,2.488,1.49,9.3,.16,steel,.31)
  for(let i=0;i<11;i++)g.tag(0,.59,.66).box(0,2.652,-4.979+i*.416,1.296,.064,.243,ox)
  if(!end)g.tag(0,.86,.36).block(0,0,.389,1.942,14.492,1.608,carbon,.132)
  return g.geometry()
}

const pitch=14.01,coupling=3
export function buildSkyrail({scene,alloy}){
  const track=new T.Mesh(runner(),alloy.material)
  track.castShadow=track.receiveShadow=true
  track.name='Meridian · maglev'
  scene.add(track)
  const feet=supports.map(z=>({x:13.85,z}))
  const pylons=localCopies(scene,'Meridian · pylons',piling(),alloy.material,feet,326)
  const head=carriage(true),centre=carriage(false)
  const stock=Array.from({length:6},(_,j)=>Array.from({length:coupling},(_,i)=>{
    const m=new T.Mesh(i===1?centre:head,alloy.material)
    m.castShadow=m.receiveShadow=true
    m.name='M'+(j+1)+' / '+(i+1)
    scene.add(m)
    return m
  }))
  return ({p,time,low:q})=>{
    const range=q?214:351
    const lateral=Math.abs(p.x-7)
    track.visible=lateral<range
    pylons(p,q)
    for(let j=0;j<stock.length;j++){
      const front=lead(time,j)
      for(let i=0;i<coupling;i++){
        const m=stock[j][i]
        const z=front-pitch*i
        m.visible=track.visible&&lateral*lateral+(p.z-z)**2<range**2
        if(!m.visible)continue
        const l=z-6.3,h=z+6.3
        const x=(pathX(l)+pathX(h))*.5,y=(pathY(l)+pathY(h))*.5
        m.position.set(x,y+.206,z)
        const yaw=Math.atan2(pathX(h)-pathX(l),h-l),tilt=Math.atan2(pathY(h)-pathY(l),h-l)
        const s=i===2?-1:1
        m.rotation.set(-s*tilt,yaw+(s<0?Math.PI:0),0,'YXZ')
      }
    }
  }
}

