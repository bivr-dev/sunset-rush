import * as T from 'three'
import {TAU} from '../world.js'
import {ink,ice,pink,sun,chalk,night,metal,peach,type,rect,fade,gradient} from '../places/studio.js'
import {booth,mast,rest,grill} from './state.js'

const red=0xda3853,navy=0x372052,aqua=0x25babf,turquoise=0x11677b,wood=0x974b47,sienna=0xc66b4f

function transmitter(s,o,state){
  const {x,z}=o,{box,beam,post}=s
  const foot=(h,i)=>[x+Math.cos(i*TAU/3)*(1.72-h*.055),.244+h,z+Math.sin(i*TAU/3)*(1.72-h*.055)]
  post(x,.226,z,2.139,.377,0x6b4f65,1.846,8)
  post(x,.592,z,1.88,.13,peach,1.84,8)
  for(let j=0;j<12;j++){
    const h=.47+j*2.02,col=j%4<2?red:chalk
    for(let i=0;i<3;i++){
      const a=foot(h,i),b=foot(h,i+1),c=foot(h+2.02,i),d=foot(h+2.02,i+1)
      beam(a,c,.107,.107,col)
      beam(a,b,.073,.073,col)
      beam(a,d,.043,.043,col)
      beam(b,c,.043,.043,col)
    }
    if(j%3===0){
      const r=2.16-j*.137
      post(x,h+.23,z,r,.148,ink,r,12)
      post(x,h+.37,z,r,.057,turquoise,r,12)
      for(let i=0;i<6;i++){
        const u=x+Math.cos(i*TAU/6)*r,v=z+Math.sin(i*TAU/6)*r
        post(u,h+.4,v,.071,.18,sun)
      }
    }
  }
  for(const sd of [-1,1])beam([x+.23*sd,1,z-.18],[x+.23*sd,24.8,z-.18],.041,.041,ink)
  for(let i=0;i<51;i++)box(x,1.024+i*.467,z-.185,.561,.046,.047,metal)
  post(x,24.88,z,.64,.26,metal,.42)
  post(x,25.14,z,.117,4.53,chalk,.079)
  for(let j=0;j<4;j++){
    const y=26.04+j*.786,l=3.092-.43*j
    box(x,y,z,l,.071,.108,metal)
    for(const sd of [-1,1])box(x+sd*l*.488,y-.347,z,.064,.74,.086,red)
  }
  const bulbs=[9,17.35,25.55,29.83].map(y=>{
    post(x,y-.139,z,.164,.219,pink)
    return s.glow(x,y,z,pink,3.89,1)
  })
  const radiating=[]
  for(let j=0;j<3;j++){
    const mesh=new T.Mesh(s.own(new T.RingGeometry(.976,1,48)),s.own(new T.MeshBasicMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,color:ice,blending:T.AdditiveBlending
    })))
    mesh.rotation.x=Math.PI/2
    mesh.position.set(x,29,z)
    s.scene.add(mesh)
    radiating.push(mesh)
  }
  s.animate((time,dusk)=>{
    for(const [j,b] of bulbs.entries())b.visible=(time*1.11+.064*j)%1<.47
    for(const [j,b] of radiating.entries()){
      b.visible=!!state.online
      if(!b.visible)continue
      const t=(time*.29+j/3)%1
      b.scale.setScalar(2+t*28)
      b.position.y=28.71+5*t
      b.material.opacity=(1-t)*(.25+dusk*.42)
    }
  })
  s.shadow(x,z,6.65,6.65,.253)
}

function roof(s){
  const {x,z}=booth,{box,beam}=s
  const w=8.42
  for(const side of [-1,1]){
    for(const depth of [-1.59,3.42]){
      const u=x+side*3.92,v=z+depth
      box(u,.244,v,.157,3.827,.167,wood)
      box(u,.391,v,.17,.628,.187,sienna)
      box(u,2.97,v,.181,1.01,.191,aqua)
      beam([u,3.09,v],[u-side*.766,3.878,v],.058,.058,sun)
      for(let j=0;j<4;j++)box(u,1.116+j*.15,v,.174,.083,.189,chalk)
    }
    box(x,3.72,z+(side<0?-1.59:3.42),8.26,.256,.157,navy)
    box(x,3.697,z+(side<0?-1.59:3.42),8.37,.051,.189,side<0?ice:pink)
  }
  for(let j=0;j<17;j++){
    const u=x-w*.5+j*w/17,v=u+w/17
    const tint=j%2?aqua:chalk
    for(const side of [-1,1]){
      const edge=z+.92+side*3.163
      s.geo.quad([u,4.78,z+.92],[v,4.78,z+.92],[v,3.957,edge],[u,3.957,edge],tint,side<0?.877:1.12)
      s.geo.quad([u,3.957,edge],[v,3.957,edge],[v,3.639,edge],[u,3.639,edge],tint)
    }
  }
  box(x,4.747,z+.92,w+.08,.117,.137,pink)
  for(const side of [-1,1]){
    const pole=z+.92+side*3.079
    box(x,4.021,pole,4.692,1.24,.187,ink)
    const sign=s.canvas(272,74,(c,w,h)=>{
      gradient(c,w,h,0x2c2157,0x511942)
      for(const y of [1,h-4])rect(c,0,y,w,3,ice)
      fade(c,116,26,159,51,pink,.36)
      type(c,'GHOST FM',132,11,4.69,pink,{slant:.18})
      type(c,'GHOST FM',136,8,4.69,chalk,{slant:.18})
      type(c,'PORT AZURE',137,53,1.722,ice)
      for(let j=0;j<6;j++){
        const h=6+17*Math.sin(j*.76)**2
        for(const f of [0,1])rect(c,f?264-j*4:6+j*4,36-h/2,2,h,ice)
      }
    })
    s.panel(sign,x,4.03,pole+side*.099,4.576,1.18,side<0?Math.PI:0)
    s.glow(x,4.62,pole+side*.23,pink,5,.36)
  }
}
function speaker(s,{x,z},state){
  const {box,beam}=s
  box(x,.285,z,1.06,2.754,1.09,ink)
  box(x,.361,z,1.08,.114,1.11,metal)
  box(x,2.942,z,1.08,.098,1.11,ice)
  for(const sd of [-1,1]){
    for(const [y,r] of [[1.036,.441],[2.017,.324],[2.678,.114]]){
      for(const [d,k,col] of [[.54,1,metal],[.562,.937,night],[.578,.842,0x573982],[.606,.39,ink],[.646,.23,pink]]){
        beam([x,y,z+d*sd],[x,y,z+(d+.039)*sd],r*k,r*k,col,16)
      }
    }
  }
  const lamp=s.glow(x,2.961,z,ice,2.62,.43)
  s.animate(t=>{
    lamp.visible=state.online
    lamp.scale.x=state.online?2.84+Math.sin(t*10)*.57:1
  })
}
function mixingDesk(s,state){
  const {x,z}=booth,{box,post}=s
  for(let i=0;i<26;i++)box(x-4.166+i*.333,.211,z+.855,.324,.08,5.923,[wood,sienna,0xe58a5f,0xcf7755][i%4])
  s.shadow(x,z-.157,7.3,4,.299)
  box(x,.292,z,4.089,.99,1.158,navy)
  box(x,1.243,z,4.172,.059,1.216,ink)
  const display=s.canvas(192,42,(c,w,h)=>{
    gradient(c,w,h,ink,0x672762)
    for(let i=0;i<29;i++){
      const h=4+Math.floor(13*(Math.sin(i*1.38)**2+Math.cos(i*.56)**2))
      rect(c,5+i*6.38,21-h/2,3.76,h,i%3===0?pink:ice)
    }
  })
  for(const sd of [-1,1]){
    const u=x+sd*1.27
    s.panel(display,x,.341,z+sd*.598,3.827,.777,sd<0?Math.PI:0)
    box(x,1.151,z+sd*.59,4.141,.071,.049,sd<0?pink:ice)
    box(u,1.302,z,1.089,.071,1,metal)
    post(u,1.369,z,.443,.076,ink,.445,22)
    post(u,1.441,z,.192,.023,sd<0?ice:pink)
    post(u,1.464,z,.043,.071,metal)
    const mx=u+sd*.396
    post(mx,1.349,z-.366,.024,.207,sun)
    s.beam([mx,1.54,z-.366],[u+sd*.207,1.54,z-.026],.02,.028,chalk)
    s.glow(x,1.192,z+sd*.641,sd<0?pink:ice,4.71,.233)
  }
  for(let j=0;j<5;j++)for(let i=0;i<9;i++){
    const u=x-.562+i*.14,v=z-.33+j*.158
    box(u,1.307,v,.118,.034,.136,0x423861)
    box(u,1.342,v+.018*Math.sin(i*j),.066,.087,.054,[ice,sun,pink,metal][(i+j)%4])
  }
  const mic=x-.54
  post(mic,1.305,z-.423,.073,.493,ink)
  s.beam([mic,1.78,z-.427],[mic+.146,1.947,z-.67],.031,.041,metal)
  s.beam([mic+.128,1.927,z-.66],[mic+.189,2.019,z-.821],.09,.097,night,12)
  const led=s.glow(x,1.678,z,ice,2.62,.69)
  s.animate((t,dusk)=>{led.visible=state.online;led.scale.x=2.3+Math.sin(t*5)*.42+dusk})
}
function festoon(s,a,b,h){
  const N=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*1.04)
  const at=k=>{
    const t=k/N
    return [a.x+(b.x-a.x)*t,h-2.92*t*(1-t),a.z+(b.z-a.z)*t]
  }
  for(let i=0;i<N;i++){
    s.beam(at(i),at(i+1),.025,.025,ink,4)
    if(!i)continue
    const [x,y,z]=at(i),col=[pink,sun,ice,chalk][i%4]
    s.post(x,y-.133,z,.036,.146,ink)
    s.post(x,y-.252,z,.106,.137,col,.064,7)
    if(i%2===0){
      const glow=s.glow(x,y-.213,z,col,1.491,1)
      s.animate((t,dusk)=>glow.visible=dusk>.08)
    }
  }
}
function hammock(s){
  const {x,z}=rest
  for(const sd of [-1,1]){
    const u=x+sd*1.62
    s.post(u,.232,z,.119,2.081,wood)
    for(let j=0;j<4;j++)s.post(u,1.867+j*.082,z,.13,.049,chalk)
    s.post(u,2.291,z,.14,.158,sun)
    for(const end of [-1,1])s.beam([u,2.019,z],[x+1.37*sd,1.341,z+end*.584],.026,.031,peach)
  }
  for(let j=0;j<12;j++){
    const at=(u,v)=>[x+2.74*(u/12-.5),.648+(u/6-1)**2*.69+.064*(v-3)**2/9,z+(v/3-1)*.58]
    for(let k=0;k<6;k++)s.geo.quad(at(j,k),at(j,k+1),at(j+1,k+1),at(j+1,k),[aqua,chalk,pink][k%3])
  }
  s.shadow(x,z,4.9,2.1,.255)
}
function stove(s){
  const {x,z}=grill
  for(const sd of [-1,1]){
    s.box(x+sd*.79,.245,z,.179,.82,.98,wood)
    s.box(x,.936,z+sd*.531,1.972,.207,.072,red)
  }
  s.box(x,.92,z,2.03,.173,1.16,metal)
  s.box(x,1.09,z,1.724,.067,1.011,ink)
  s.box(x,1.14,z,1.48,.028,.913,red)
  for(let i=0;i<18;i++)s.box(x-.75+i*.088,1.163,z,.022,.027,.943,night)
  for(let j=0;j<3;j++){
    const u=x-.46+j*.493
    s.beam([u,1.231,z-.296],[u,1.253,z+.176],.08,.138,0xffaf63)
    s.box(u,1.181,z-.323,.213,.063,.157,sun)
    for(let i=0;i<3;i++)s.box(u,1.344,z+i*.077-.084,.136,.034,.036,0xb55044,.14)
  }
  s.glow(x,1.183,z,0xff8149,2.175,.51)
  s.shadow(x,z,3.23,2.02,.253)
}
export function broadcast(s,piece,state){
  piece(mast,1.75,(g,o)=>transmitter(g,o,state),276)
  piece({...booth,z:booth.z+.92},3.4,roof,149,3.39)
  for(const sd of [-1,1])piece({x:booth.x+sd*3.14,z:booth.z+.22},.82,(g,o)=>speaker(g,o,state))
  mixingDesk(s,state)
  for(const [o,dx] of [[grill,2.89],[rest,1.96]]){
    const target={x:o.x+dx,z:o.z+.89}
    s.post(target.x,.228,target.z,.078,4.046,wood)
    festoon(s,{x:booth.x+(o===grill?-3.92:3.92),z:booth.z+3.42},target,4.101)
  }
  hammock(s)
  stove(s)
}
