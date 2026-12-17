import * as T from 'three'
import {clamp,random,TAU} from '../world.js'
import {seaLevel} from './chart.js'

// Bow spray, the persistent wake and swimming ripples share one streaming mesh.
export function spray(scene){
  const count=2800
  const g=new T.BufferGeometry()
  const position=new T.BufferAttribute(new Float32Array(count*12),3).setUsage(T.DynamicDrawUsage)
  const color=new T.BufferAttribute(new Float32Array(count*16),4).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',position)
  g.setAttribute('color',color)
  const index=[]
  for(let i=0;i<count*4;i+=4)index.push(i,i+1,i+2,i,i+2,i+3)
  g.setIndex(index)
  const foam=new T.Mesh(g,new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false
  }))
  foam.frustumCulled=false
  const parent=scene.userData.retroHarbor||scene
  parent.add(foam)
  parent.userData.spray=foam
  const histories=new Map()
  const r=random(8392),y=seaLevel+.018
  const seeds=Array.from({length:88},()=>[r(),r(),r(),r()])
  let n=0,dark=0
  function quad(a,b,c,d,tint,alpha){
    if(n>=count*4)return
    const k=1-dark*.58
    for(const point of [a,b,c,d]){
      position.setXYZ(n,point[0],point[1],point[2])
      color.setXYZW(n,(1-tint*.62)*k,.98*k,1-.25*dark,alpha)
      n++
    }
  }
  function splash(boat,t,speed,gain){
    const {x,z,yaw}=boat
    const dx=Math.sin(yaw),dz=-Math.cos(yaw)
    const u=boat.swim?.218:1.031
    const front=boat.swim?.431:1.115
    for(let i=0;i<(boat.swim?24:88);i++){
      const [a,b,c,h]=seeds[i]
      const sd=i%2?1:-1
      const p=(a+t*(2+b*.69))%1
      const lift=4*p*(1-p)
      const before=front-speed*p*(.132+c*.173)
      const out=sd*(u+p*(.5+h*1.561)*gain)
      const px=x+before*dx-out*dz,pz=z+before*dz+out*dx
      const py=y+lift*(.05+c*.832*gain)
      const w=(.037+h*.075)*(.47+gain*.6)
      const l=(.049+b*.18)*(.35+gain)
      quad([px+w*dz,py,pz-w*dx],[px-w*dz,py,pz+w*dx],
        [px-l*dx-w*dz,py+w,pz-l*dz+w*dx],[px-l*dx+w*dz,py+w,pz-l*dz-w*dx],
        h,.904*(1-.69*p)*clamp(speed*.37))
    }
  }
  function ripple(boat,t){
    const n=boat.swim?12:18
    const pulse=Math.cos(t*4)*.074
    const c=Math.cos(boat.yaw),u=Math.sin(boat.yaw)
    const at=(a,r)=>{
      const x=(r+pulse)*Math.cos(a)*(boat.swim?.74:1.185)
      const z=(r+pulse)*Math.sin(a)*(boat.swim?.82:2.77)
      return [boat.x+c*x-u*z,y,boat.z+c*z+u*x]
    }
    for(let j=0;j<n;j++){
      const a=TAU*j/n,b=a+TAU*.73/n
      quad(at(a,.984),at(a,1.061),at(b,1.09),at(b,.982),.38,.43+.28*Math.cos(t*2.4+j))
    }
  }
  function trace(o,t,p){
    let frames=histories.get(o)
    if(!frames){frames=[];histories.set(o,frames)}
    const dist=Math.hypot(o.x-p.x,o.z-p.z)
    if(!o.active&&!o.swim||dist>113){frames.length=0;return}
    const swim=o.swim,speed=Math.abs(o.speed)
    const life=swim?1.17:2.33
    const gain=swim?.261:clamp(speed/23)
    const yaw=swim?o.faceYaw:o.yaw
    const vx=Math.sin(yaw),vz=-Math.cos(yaw)
    const movement=speed>.48||swim
    if(movement&&(!frames.length||t-frames[0].time>.05)){
      const tail=swim?.26:o.speed>=0?1.591:-1.412
      const x=o.x-vx*tail,z=o.z-vz*tail
      if(frames.length&&Math.hypot(frames[0].x-x,frames[0].z-z)>5.76)frames.length=0
      frames.unshift({x,z,u:-vz,v:vx,time:t,gain})
    }
    while(frames.length&&t-frames[frames.length-1].time>life)frames.pop()
    if(dist<63){
      if(speed<3.44)ripple(o,t)
      if(speed>.58)splash(o,t,speed,gain)
    }
    const point=(a,k)=>{
      const age=(t-a.time)/life
      const span=.88+(swim?.583:4.67)*a.gain*age
      return [a.x+a.u*k*span,y+.001*Math.cos(a.time*17),a.z+a.v*k*span]
    }
    for(let i=1;i<frames.length;i++){
      const a=frames[i-1],b=frames[i]
      const age=(t-b.time)/life
      const fade=(1-age)*(1-age)*(.448+.522*b.gain)
      for(const sd of [-1,1]){
        const spread=sd*(.94+.134*Math.cos(b.time*32))
        const width=swim?.31:.38
        quad(point(a,spread-width),point(a,spread+width),point(b,spread+width),point(b,spread-width),.41,fade)
        if(!swim&&age<.81){
          const u=sd*1.264
          quad(point(a,u),point(a,u+.12),point(b,u+.12),point(b,u),.73,fade*.77)
        }
      }
      if(!swim)quad(point(a,-.701),point(a,.701),point(b,.731),point(b,-.731),.84,fade*.42)
    }
  }
  function tick(t,dusk,p,boats){
    n=0
    dark=dusk||0
    for(const o of histories.keys())if(o!==p&&!boats.includes(o))histories.delete(o)
    for(const boat of boats)trace(boat,t,p)
    if(p.swim)trace(p,t,p)
    foam.visible=n>0
    if(n===0)return
    g.setDrawRange(0,n*1.5)
    for(const attr of [color,position]){
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,n*attr.itemSize)
      attr.needsUpdate=true
    }
  }
  tick.dispose=()=>{
    if(parent.userData.spray===foam)delete parent.userData.spray
    foam.removeFromParent()
    foam.material.dispose()
    g.dispose()
    histories.clear()
  }
  return tick
}
