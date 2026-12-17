import * as T from 'three'
import {TAU} from '../world.js'
import {studio,ink,ice,pink,sun,chalk,metal,night,peach,rect,type,fade,circle} from '../places/studio.js'
import {bits,channels} from './state.js'

const cedar=0xab5946,red=0xca323e,teal=0x218981

function dish(s,o,i,state){
  const {x,z}=o,{post,box}=s
  const channel=channels[i],tint=channel.color
  post(x,.242,z,.81,.29,0x624e68,.721,10)
  post(x,.53,z,.745,.069,tint,.64)
  post(x,.6,z,.218,1.8,metal)
  box(x,1.165,z,1.321,.714,.68,ink)
  for(let j=0;j<3;j++){
    const u=x-.319+.31*j
    post(u,1.895,z,.089,.174,[tint,sun,pink][j])
    post(u,2.066,z,.062,.014,chalk)
  }
  const face=s.canvas(112,52,()=>{})
  for(const sd of [-1,1])s.panel(face,x,1.222,z+sd*.349,1.254,.579,sd<0?Math.PI:0)
  const group=new T.Group()
  group.position.set(x,2.782,z)
  s.scene.add(group)
  const g=s.own(studio(group))
  const at=(a,u)=>[Math.sin(a)*u,.47*u*u,Math.cos(a)*u]
  for(let i=0;i<18;i++){
    const t=i*TAU/18,v=(i+1)*TAU/18
    for(let j=0;j<4;j++){
      const a=j*.312,b=a+.312
      g.geo.quad(at(t,a),at(t,b),at(v,b),at(v,a),j===3?(i%3===1?chalk:tint):i%3?0xb4c0d7:0x95a4bc)
    }
    g.beam(at(t,0),at(t,1.234),.017,.023,night)
    if(i%6===0)g.beam(at(t,1.189),[0,1.376,0],.023,.023,ink)
  }
  g.post(0,-.43,0,.201,.421,night)
  g.post(0,1.246,0,.137,.29,ink)
  g.post(0,1.465,0,.142,.21,tint,.076)
  const beam=g.glow(0,1.62,0,tint,2.447,1)
  g.flush()
  const ring=s.glow(x,1.616,z,tint,2.72,.438)
  let last=''
  s.shadow(x,z,3.85,3.38,.255)
  s.animate((t,dusk)=>{
    const value=state.dials[i],locked=!!(state.locked&bits(i))
    const key=value+'-'+locked
    if(last!==key){
      const c=face.image.getContext('2d')
      rect(c,0,0,112,52,ink)
      fade(c,56,24,73,28,tint,.34)
      type(c,channel.id,22,9,4.47,tint)
      type(c,value,62,9,4.47,chalk)
      rect(c,92,7,10,37,locked?ice:pink)
      face.needsUpdate=true
      last=key
    }
    group.rotation.order='YXZ'
    group.rotation.y=i*2.074+value*TAU*.1+(locked?0:Math.sin(t*.79)*.137)
    group.rotation.x=.822
    beam.visible=locked||t%1.8<.47
    ring.visible=locked||dusk>.123
  })
}

function wreck(s){
  const u=161.58,v=333.82
  for(const sd of [-1,1]){
    s.box(u,.226,v+sd*.646,3.106,.593,.092,red)
    s.box(u,.73,v+sd*.646,3.18,.149,.128,chalk)
    s.box(u+sd*1.523,.253,v,.109,.647,1.341,cedar)
    s.box(u+sd*.865,.655,v,.453,.11,1.313,cedar)
    for(let j=0;j<3;j++)s.box(u-.42+j*.42,.659,v+sd*.697,.298,.076,.061,ice)
  }
  s.box(u,.316,v,3.028,.083,1.314,0x382142)
  for(const sd of [-1,1]){
    const a=[u+1.565,.346,v+sd*.631],b=[u+1.565,.856,v+sd*.681]
    s.geo.quad(a,b,[u+2.169,1.036,v],[u+1.87,.296,v],red)
    s.beam([u+1.55,.911,v+sd*.67],[u+2.161,1.059,v],.064,.064,chalk)
    s.post(u-1.57,.299,v+.184*sd,.13,.347,metal)
  }
  s.box(u-1.721,.713,v,.342,.372,.52,ink)
  s.box(u-1.73,.901,v,.352,.073,.53,red)
  s.post(u,.358,v,.069,1.827,metal)
  s.box(u-.234,1.83,v,.46,.319,.067,sun)
  s.box(u-.402,1.964,v,.367,.186,.091,red)
  s.shadow(u,v,4.661,2.333,.255)
}
function camp(s){
  const x=169.58,z=354.46
  for(const sd of [-1,1]){
    s.geo.quad([x,.241+1.79,z-1],[x,.241+1.79,z+1],[x+sd*1.172,.244,z+1],[x+sd*1.172,.244,z-1],sd<0?0xf57d44:0xfaad54)
    s.geo.quad([x,2.031,z+sd],[x+1.17,.244,z+sd],[x-1.17,.244,z+sd],[x,2.031,z+sd],night)
    for(const edge of [-1,1]){
      s.beam([x+edge*1.18,.244,z+sd],[x-edge*.16,2.24,z+sd],.047,.063,cedar)
      s.geo.quad([x,2.031,z+sd*1.01],[x+edge*.46,.247,z+sd*1.01],[x+edge*1.14,.247,z+sd*1.01],[x,2.031,z+sd*1.01],sun)
    }
  }
  s.glow(x,1.008,z-1.11,sun,1.606,.84)
  s.shadow(x,z,3.889,3.382,.251)
}
function floats(s){
  const x=193.41,z=349.98
  for(let j=0;j<3;j++){
    const u=x-.822+j*.799
    s.post(u,.235,z,.351,.796,j===1?teal:red,.347)
    for(const h of [.392,.846,1.018])s.post(u,h,z,.381,.082,h===.846?chalk:ink)
    s.post(u,1.102,z,.129,.241,metal)
    s.post(u,1.32,z,.063,.572,ink)
    s.post(u,1.79,z,.074,.181,pink)
  }
  s.shadow(x,z,3.727,2.195,.25)
}
function cassette(s,o,i,state){
  const {x,z}=o,{box}=s,tint=channels[i].color
  box(x,.25,z,1.16,.504,1,cedar)
  for(let j=0;j<3;j++)box(x,.277+j*.213,z,1.194,.046,1.042,0x814650)
  box(x,.744,z,1.267,.096,1.056,peach)
  box(x,.84,z,1.141,.607,.473,night)
  box(x,.933,z,1.16,.052,.487,tint)
  box(x,1.308,z,1.174,.049,.492,tint)
  const label=s.canvas(134,57,(c,w,h)=>{
    rect(c,0,0,w,h,ink)
    for(const u of [20,w-20]){
      circle(c,u,28,19,tint)
      circle(c,u,28,17,0x503665)
      circle(c,u,28,10,ink)
      circle(c,u,28,6,metal)
    }
    rect(c,43,5,48,42,tint)
    type(c,channels[i].id,67,9,4.61,ink)
  })
  for(const sd of [-1,1])s.panel(label,x,.911,z+sd*.256,1.083,.488,sd<0?Math.PI:0)
  s.beam([x-.269,1.436,z],[x-.636,1.982,z+.024],.018,.016,metal)
  const ping=s.glow(x,1.412,z,tint,2.671,.881)
  s.animate(t=>{
    ping.visible=!(state.tapes&bits(i))
    ping.scale.setScalar(1.89+.74*Math.sin(3.21*t))
  })
  s.shadow(x,z,2.872,2.086,.251)
}
export function tuners(s,piece,state){
  for(const [i,a] of channels.entries()){
    if(i===0)wreck(s)
    if(i===1)piece({x:169.58,z:354.46},1.14,camp)
    if(i===2)floats(s)
    piece(a.tape,.64,(g,o)=>cassette(g,o,i,state))
    piece(a.dish,1.156,(g,o)=>dish(g,o,i,state))
  }
}
