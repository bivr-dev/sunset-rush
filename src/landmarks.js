import * as T from 'three'
import {Batch,flat} from './art.js'
import {parks,random,PI,TAU} from './world.js'
import {panel,signs} from './landmarks/signs.js'
import {buildOutskirts} from './landmarks/outskirts.js'

const ivory=0xffe6b2, steel=0x493a5b, navy=0x251b39, coral=0xfb4b66
const turquoise=0x48dfc6, gold=0xffba43

function cinema({b,s,solid,root,updates}){
  b.ground(0,.137,0,64,64,0x61586b)
  for(let i=-5;i<=5;i++){
    const x=i*5
    for(const z of [-8,9,19])b.ground(x,.143,z,.14,6,0xf0c495)
  }
  for(const k of [-1,1]){
    for(let i=0;i<4;i++) {
      const x=k*(21+i*2)
      b.box(x,.32,-24,1.48,.42,1.48,0x98718a)
      b.box(x,1.45,-24,.4,2.25,.4,steel)
    }
  }
  solid(0,-25,31,4.1,20)
  for(let x=-14;x<=14;x+=7){
    b.box(x,9.4,-24,.52,18.6,.52,steel)
    b.tube([x,.2,-26.9],[x,11,-24],.2,.15,steel)
  }
  b.box(0,11,-24,31,15.8,.67,steel)
  b.box(0,11,-23.65,30.5,15.4,.28,ivory)
  panel(s,-1,0,3.54,-23.49,30,14.92)
  b.box(0,11,-24.39,25,2.7,.3,coral)
  panel(s,1,0,9.78,-24.57,24.85,2.44,PI)
  b.box(0,2.83,-23.9,31,.47,.96,coral)
  b.box(0,2.91,-23.39,14,1.89,.28,steel)
  panel(s,1,0,2.07,-23.23,13.81,1.68)
  for(let x=-15;x<=15;x++)b.box(x,19,-24,.37,.37,.65,x%2?0xffda73:coral)
  for(const k of [-1,1]) {
    for(let j=0;j<6;j++)b.box(k*(20.5+1.39*j),.6,-25.4,.48,1,.48,coral)
    b.box(k*24,1.87,-24,7.65,.66,.82,coral)
    b.box(k*24,2.22,-24,7.65,.16,.9,ivory)
    b.box(k*24,1.84,-23.57,6,.12,.15,gold)
    b.ground(k*24,.154,-23.48,8.54,4.6,0x392c46)
  }
  const rnd=random(986)
  for(let i=0;i<525;i++){
    const x=rnd()*64-32,z=rnd()*64-32
    b.ground(x,.139,z,rnd()*.21+.044,.07,rnd()<.54?0x524966:0x726175)
  }
  for(const side of [-1,1]){
    solid(side*24,-24,8,3.6,2.6)
  }
  const x=17,z=18
  solid(x,z,21,12,6)
  b.ground(x-1,.15,z+1,23,14,0x3f354f)
  b.box(x,2.43,z,21,4.57,12,0xdb9080)
  b.box(x,2.37,z,21.18,2.6,12.18,0x373453)
  b.box(x,2.57,z,21.2,1.75,12.2,0x447ca3)
  b.box(x,3.16,z,21.21,.37,12.21,0x88baae)
  for(const side of [-1,1]) {
    for(let i=-5;i<=5;i++){
      b.box(x+i*2,2.35,z+6.12*side,.16,2.79,.12,ivory)
      b.box(x+i*2,1.24,z+6.16*side,.73,.36,.11,coral)
    }
    for(let i=-3;i<=3;i++)b.box(x+10.6*side,2.35,z+i*1.9,.12,2.79,.16,ivory)
  }
  b.box(x,.52,z,21.23,.76,12.23,0x923656)
  b.box(x,.88,z,21.36,.21,12.36,ivory)
  b.box(x,4.23,z,22.65,1.05,13.65,ivory)
  b.box(x,4.15,z,22.7,.25,13.7,coral)
  b.box(x,4.88,z,22.09,.31,13.09,0x3e838e)
  b.box(x,5.08,z,22.1,.12,13.1,turquoise)
  b.box(x-10.69,1.78,z,.16,3.34,2.13,steel)
  b.box(x-10.85,1.81,z,.21,.26,.43,gold)
  for(let i=0;i<3;i++) for(let j=0;j<18;j++){
    b.ground(x-11.12-i*.67,.166,z-5.58+j*.66,.665,.66,(i+j)%2?0xfbc89a:0x4c3557)
  }
  for(const side of [-1,1]){
    b.box(x-10.82,2.61,z+.51*side,.16,1.05,.76,0x36859b)
    b.box(x-10.94,2.78,z+.51*side,.03,.2,.76,0xabecdb)
    for(const k of [2.84,4.72]){
      b.box(x-10.68,1.49,z+k*side,.11,.48,1.34,0xd34466)
      b.box(x-10.7,1.83,z+k*side,.12,.09,1.61,ivory)
      b.box(x-10.71,3.34,z+k*side,.1,.42,1.61,0x173758)
      b.box(x-10.76,3.36,z+k*side,.1,.22,.69,gold)
      b.quad([x-10.68,2,z+k*side-.73],[x-10.68,2,z+k*side-.47],[x-10.68,3.11,z+k*side+.52],[x-10.68,3.11,z+k*side+.22],0x72cdda)
    }
  }
  b.box(x-10.68,5.55,z,.42,2.28,12,navy)
  panel(s,0,x-10.92,4.6,z,11.84,1.97,PI/2)
  b.box(x,5.76,z-5.54,17.4,2.45,.32,navy)
  panel(s,0,x,4.67,z-5.73,17.27,2.21,PI)
  const mastX=x+2
  b.box(mastX,5.45,z,5,.65,5,steel)
  for(let i=0;i<10;i++){
    const y=5.75+i*3.2,rad=1.84-i*.166,next=rad-.166,col=i%2?ivory:coral
    for(let j=0;j<4;j++){
      const a=j*PI/2+PI/4
      const at=(phi,r,h)=>[mastX+r*Math.cos(phi),h,z+r*Math.sin(phi)]
      const p=at(a,rad,y)
      b.tube(p,at(a,next,y+3.2),.1,.095,col,4)
      b.tube(p,at(a+PI/2,next,y+3.2),.065,.064,col,4)
      b.tube(p,at(a+PI/2,rad,y),.095,.095,col,4)
    }
  }
  b.tube([mastX,37,z],[mastX,42,z],.17,.08,ivory)
  const light=new Batch()
  light.box(mastX,42.12,z,.52,.68,.52,0xff1938)
  light.box(mastX,42.21,z,.59,.17,.59,0xfff3a4)
  const beacon=light.mesh()
  root.add(beacon)
  updates.push(t=>{beacon.visible=t%1.45<.54})
}

function freight({b,s,solid,root,updates}){
  const steelBlue=0x3a5b78
  b.ground(0,.137,0,64,64,0x6d616a)
  for(let i=-3;i<=3;i++){
    b.ground(i*9,.141,0,.046,63,0x413750)
    b.ground(0,.141,i*9,63,.046,0x413750)
  }
  for(const k of [-1,1]){
    b.ground(0,.142,k*5.8,64,.22,0xf9ba56)
    b.ground(k*6,.142,0,.24,64,0xf9ba56)
    b.ground(k*20,.142,0,.38,64,steel)
    b.ground(k*20,.143,0,.16,64,0xb98479)
    b.ground(k*29,.142,0,.52,64,steelBlue)
  }
  const paint=[0xbd3d57,0x46b2b4,0xe28148,0x426ea8,0x7f527f]
  const cargo=(batch,x,y,z,col)=>{
    batch.box(x,y+1.36,z,10.91,2.72,3.62,col)
    batch.box(x,y+.1,z,11,.18,3.74,steelBlue)
    batch.box(x,y+2.57,z,11,.18,3.74,col)
    for(let i=-8;i<=8;i++)batch.box(x+i*.63,y+1.31,z,.16,2.43,3.7,col)
    for(const k of [-1,1]){
      batch.box(x+5.47*k,y+1.36,z,.13,2.36,3.28,steel)
      batch.box(x+5.49*k,y+1.36,z,.14,2.22,3.12,col)
      for(let i=-1;i<=1;i++)batch.box(x+5.61*k,y+1.36,z+i*.94,.08,2.21,.1,0xe3b286)
      batch.box(x+4.62*k,y+2.08,z,.68,.54,3.8,ivory)
    }
  }
  const stack=(x,z,n,c)=>{
    solid(x,z,11.14,3.8,2.72*n)
    b.ground(x-.4,.147,z+.57,11.85,4.91,0x4c4155)
    for(let i=0;i<n;i++)cargo(b,x,.17+2.72*i,z,paint[(i+c)%5])
  }
  for(let j=0;j<2;j++){
    const k=j===0?1:-1
    stack(k*13.6,-26,2+j,j)
    stack(k*25,-26,1+j,j+2)
    stack(k*13.6,13,1+j,j+2)
    stack(k*25,13,2,j)
    stack(k*25,22,1,j+1)
    stack(k*13.6,26,2,j+3)
  }
  const z=-14
  for(const k of [-1,1]){
    const x=k*20
    b.box(x,1.29,z,3.1,1.4,14,gold)
    solid(x,z,3.45,14.2,8)
    for(const n of [-1,1]) {
      b.tube([x,1.71,z+n*5.75],[x,19,z+n*1.45],1.1,.68,0xfe684a,4)
      b.tube([x,7.15,z+n*4.42],[x-k*6,19,z+n*1.42],.4,.28,gold,4)
      for(let j=0;j<3;j++){
        const pos=z+n*(4.25+j*1.11)
        b.tube([x-1.63,.69,pos],[x+1.63,.69,pos],.57,.57,navy,9,true)
      }
      for(let j=0;j<9;j++) b.box(x+k*1.57,1.3,z+n*(j*.8+.31),.07,1.15,.35,steel)
    }
    b.box(x,22.24,z,2.54,5.1,4.14,coral)
    b.box(x,24.89,z,2.78,.3,4.41,ivory)
    for(let j=0;j<=16;j++) b.box(x-1.13,2+j*.96,z,.1,.09,1.58,gold)
  }
  for(let i=-1;i<=1;i+=2){
    for(const y of [18.8,21.4])b.box(0,y,z+i*1.6,57,.66,.72,0xf06448)
    for(let j=0;j<24;j++){
      const x=-28.5+2.375*j,y=j%2?18.9:21.3
      b.tube([x,y,z+i*1.6],[x+2.375,40.2-y,z+i*1.6],.26,.26,gold,4)
    }
  }
  b.box(0,20.2,z+2.1,23,2.78,.28,steel)
  panel(s,2,0,18.98,z+2.26,22.66,2.49)
  b.box(16.8,16.75,z+1.6,4.1,3.48,4.66,gold)
  b.box(16.8,16.91,z+1.6,4.15,2.02,4.71,0x374969)
  b.box(16.8,17.54,z+1.6,4.18,.27,4.75,turquoise)
  panel(s,3,16.8,15.03,z+3.95,4,.85)
  const hook=new Batch()
  hook.box(0,18.29,0,6.8,.88,4.88,steelBlue)
  for(const k of [-1,1]) for(const n of [-1,1])hook.tube([k*2.61,18,n*1.66],[k*3.74,11.53,n*1.5],.06,.05,steel,4)
  hook.box(0,11.3,0,9,.5,3.6,gold)
  cargo(hook,0,8.34,0,0xdf384d)
  const lift=hook.mesh()
  lift.position.z=z
  root.add(lift)
  updates.push(t=>{lift.position.x=Math.sin(t*.25)*9.75})
}
function planter(lot,x,z,w,d){
  if(!lot.clear(x,z,w+.6,d+.6))return
  const b=lot.b
  lot.solid(x,z,w,d,.94)
  b.box(x,.36,z,w,.44,d,0xb2716f)
  b.box(x,.59,z,w+.14,.15,d+.14,ivory)
  b.box(x,.74,z,w-.18,.28,d-.18,0x346459)
  const n=Math.ceil(w*d)
  for(let i=0;i<n;i++){
    const col=[0xff6389,0xffb63b,0xff88a4,0xffdc64][i%4]
    const dx=x+(i*.618%1-.5)*(w-.4),dz=z+(i*.371%1-.5)*(d-.4)
    b.box(dx,.89,dz,.38,.21,.34,col)
  }
}

function bench(lot,x,z){
  if(!lot.clear(x,z,3.3,1.6))return
  const b=lot.b
  lot.solid(x,z,2.94,.77,1.3)
  b.ground(x,.147,z+.22,3.2,1.08,0x804c5b)
  for(const k of [-1,1]){
    b.box(x+k*1.07,.42,z,.2,.55,.71,steel)
    b.box(x+k*1.07,.91,z-.31,.11,.92,.09,steel)
  }
  for(let i=0;i<3;i++){
    b.box(x,.69,z-.21+i*.235,2.94,.08,.215,0xca7550)
    b.box(x,.92+i*.17,z-.32,2.94,.16,.09,i===2?0xf39e68:0xc4745d)
  }
}

function gardens(lot){
  const {b,s,solid,root,updates}=lot
  const z=-14
  const tier=(r0,r1,y,h,color)=>b.tube([0,y,z],[0,y+h,z],r0,r1,color,24,true)
  const ellipse=(radius,level,col)=>tier(radius,radius,level,.003,col)
  ellipse(10,.134,0xd1a080)
  ellipse(9.6,.137,0xf3c483)
  ellipse(9.24,.14,0xab716a)
  ellipse(8.88,.143,0xd3a087)
  ellipse(7.9,.146,0x965e66)
  tier(7.5,7.2,.15,.55,0xca8378)
  tier(7.3,7.4,.7,.16,ivory)
  tier(6.94,6.94,.85,.04,0x1588aa)
  tier(6.62,6.62,.89,.04,turquoise)
  tier(5.96,5.96,.93,.02,0x22afa9)
  tier(3.32,2.62,.96,.46,0x1d8593)
  tier(2.51,2.51,1.42,.45,ivory)
  tier(2.28,1.32,1.87,.42,0xdf926b)
  tier(1.15,1,2.29,2.18,0x269f9e)
  tier(.99,2.35,4.47,.94,0xf7be82)
  tier(2.34,2.34,5.41,.17,ivory)
  tier(2.26,2.26,5.58,.1,turquoise)
  tier(.84,.69,5.68,1.04,0x1f8a91)
  tier(.94,.94,6.72,.38,ivory)
  for(let j=-4;j<=4;j++){
    const u=j*.116
    b.tube([j*.13,7.05,z],[j*.7,7.05+4.5*Math.cos(u*2.8),z],.08,.35,j%2?0xeb7c55:gold,4,true)
  }
  for(let i=0;i<32;i++){
    const phi=TAU*i/32
    b.box(Math.sin(phi)*7.43,.51,z+Math.cos(phi)*7.43,.42,.23,.095,i%2?gold:turquoise,-phi)
    const theta=TAU*i*.618
    const d=4.11+Math.sin(i*3)*.8
    b.ground(Math.sin(theta)*d,.96,z+Math.cos(theta)*d,.15+.7*(i%4)/4,.08,0x70ebe1,theta)
  }
  solid(0,z,14.46,5.4,1)
  solid(0,z-4.3,11.4,3.2,1)
  solid(0,z+4.3,11.4,3.2,1)
  for(const k of [-1,1])solid(0,z+k*6.58,6.8,1.35,.82)
  solid(0,z,5.1,5.1,11.5)
  const jets=new Batch()
  const sparkle=new Batch()
  for(let i=0;i<12;i++){
    const angle=i*TAU/12
    const onArc=(u,y)=>[Math.sin(angle)*u,y,Math.cos(angle)*u]
    for(let j=0;j<9;j++){
      const at=t=>onArc(2.05+t*4,5.63+4.32*t-9*t*t)
      jets.tube(at(j/9),at((j+1)/9),.063,.093,j%2?0xc5fff0:0x9ee9e5,4)
    }
    const pt=onArc(6,1)
    jets.tube(pt,onArc(6,1.18),.4,.06,0xc2fff3,5,true)
    for(let l=0;l<6;l++){
      const corner=onArc(5.89+.54*Math.cos(l),1.03+.4*Math.sin(l*2)**2)
      sparkle.box(...corner,.12,.16,.13,l%2?0xc8fdff:ivory)
    }
  }
  const spray=jets.mesh(),drops=sparkle.mesh()
  spray.position.z=drops.position.z=z
  root.add(spray,drops)
  updates.push(t=>{
    drops.position.y=.14*Math.sin(13*t)
    drops.rotation.y=.04*Math.cos(9*t)
    spray.rotation.y=.15*t
    drops.rotation.y+=spray.rotation.y
  })
  for(const k of [-1,1]){
    b.ground(k*13,.138,0,25,7,0xe2ab82)
    b.ground(k*24,.138,0,2.2,53,0xd29e82)
    for(const n of [-1,1]){
      planter(lot,k*20,n*6,6.5,1.4)
      planter(lot,k*28,n*24,5,1.4)
      planter(lot,k*14,n*27,6,1.5)
      bench(lot,k*10,n*9)
      bench(lot,k*20,n*9)
      bench(lot,k*17,n*21)
      const x=k*8,a=n*6
      if(!lot.clear(x,a,1.2,1.2))continue
      solid(x,a,.56,.56,4.7)
      b.tube([x,.14,a],[x,.83,a],.44,.29,0xc48670,6,true)
      b.tube([x,.83,a],[x,3.82,a],.15,.11,steel)
      b.tube([x,3.73,a],[x,4.36,a],.38,.48,0xfff3a6,6,true)
      b.tube([x,4.36,a],[x,4.73,a],.61,.12,0x257576,6,true)
    }
  }
  solid(11,7.8,5.4,.6,1.87)
  b.box(11,.96,7.8,5.4,1.65,.6,0xc57c71)
  panel(s,5,11,.47,8.12,5.2,1)
  panel(s,5,11,.47,7.48,5.2,1,PI)
}

function halfpipe(lot,x,z,trim) {
  const {b,solid}=lot
  for(const side of [-1,1]){
    solid(x+side*5.75,z,3.5,10,3.4)
    const point=(t,n)=>[x+side*(4+3.5*Math.sin(t*PI*.5)),.22+3.3*(1-Math.cos(t*PI*.5)),z+n*5]
    for(let i=0;i<8;i++){
      const u=i/8,v=(i+1)/8
      b.quad(point(u,-1),point(v,-1),point(v,1),point(u,1),i%2?0xb7a3ae:0xc8b0af)
      for(const k of [-1,1]){
        const p=point(u,k),q=point(v,k)
        b.quad(p,q,[q[0],.14,q[2]],[p[0],.14,p[2]],0x454074)
        b.tube(p,q,.075,.075,trim,4)
      }
    }
    b.tube(point(1,-1),point(1,1),.106,.106,trim)
    b.box(x+side*7.49,1.79,z,.11,3.36,10,0x55487c)
  }
  b.ground(x,.221,z,8,10,0xba9c99)
  for(let i=-4;i<=4;i++)b.ground(x+i*.7,.227,z,.22,10,i%2?steel:trim)
}
function plaza(lot){
  const {b,s,solid}=lot
  b.ground(0,.137,0,64,64,0x938297)
  for(let i=-8;i<=8;i++){
    b.ground(i*4,.14,0,.075,64,0x776279)
    b.ground(0,.14,i*4,64,.075,0x776279)
  }
  for(const k of [-1,1]){
    b.ground(0,.142,k*4,64,.48,turquoise)
    b.ground(k*4,.142,0,.48,64,coral)
  }
  for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){
    const x=12*j+i*1.08
    b.ground(x,.146,0,.64,3,i===0?0xfcf0a6:coral,-PI/6)
  }
  halfpipe(lot,-13.6,-16,turquoise)
  halfpipe(lot,10.8,17,coral)
  const x=24,z=-15
  solid(x,z,6.4,4.7,12.6)
  b.box(x,.62,z,6.4,1,4.7,steel)
  b.box(x,1.22,z,5.42,.35,3.6,turquoise)
  b.box(x,1.94,z,3.2,1.33,1.04,0x463169)
  b.box(x,6,z,3.6,7.6,.48,0xf9af6d)
  for(const k of [-1,1]) {
    for(let j=0;j<5;j++) b.box(x,6+k*(3.83+j*.25),z,.12+3.56*Math.sqrt(1-(j/5)**2),.29,.49,0xf9af6d)
    const y=6+k*2.71
    b.tube([x-2.12,y,z+.69],[x+2.12,y,z+.69],.22,.22,steel,6)
    b.box(x,y,z+.35,.79,.85,.48,navy)
    for(const n of [-1,1]){
      b.tube([x+n*1.61,y,z+.69],[x+n*2.29,y,z+.69],.61,.61,coral,12,true)
      b.tube([x+n*2.29,y,z+.69],[x+n*2.31,y,z+.69],.24,.24,ivory,8,true)
    }
  }
  b.box(x,6,z+.28,3.58,3.96,.14,0x2c5768)
  for(let i=0;i<7;i++)b.box(x,4.59+i*.48,z+.39,2.91-i*.39,.24,.14,i%2?coral:gold)
  b.box(x,1.81,z+1.22,10,1.43,.28,0x482657)
  panel(s,4,x,1.19,z+1.38,9.78,1.27)
  for(const [u,v] of [[-21,9],[-25,16],[24,10],[24,28],[-21,-30]]){
    bench(lot,u,v)
    planter(lot,u+4,v,4,1.65)
  }
  for(const [u,v] of [[-18,22],[12,-18]]) {
    if(!lot.clear(u,v,6.3,2))continue
    solid(u,v,6,1.6,.86)
    b.box(u,.52,v,6,.78,1.6,steel)
    b.box(u,.94,v,6.16,.16,1.73,turquoise)
  }
}

const types={park:gardens,freight,plaza,yard:cinema}
export function buildLandmarks(scene,solids){
  const updates=[]
  const signsMat=flat({map:signs()}),mat=flat()
  for(const {x,z,type} of parks){
    const root=new T.Group()
    root.position.set(x,0,z)
    const b=new Batch(),s=new Batch()
    const solid=(dx,dz,w,d,h)=>solids.push({x:x+dx,z:z+dz,w,d,h})
    const clear=(dx,dz,w,d)=>!solids.some(a=>Math.abs(x+dx-a.x)<(w+a.w)*.5 && Math.abs(z+dz-a.z)<(d+a.d)*.5)
    types[type]({b,s,solid,clear,root,updates})
    root.add(b.mesh(mat),s.mesh(signsMat))
    scene.add(root)
  }
  buildOutskirts(scene,mat)
  return t=>{for(const update of updates)update(t)}
}
