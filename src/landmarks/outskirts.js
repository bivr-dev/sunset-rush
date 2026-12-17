import {Batch} from '../art.js'
import {random,PI} from '../world.js'

function guardrail(b,length) {
  const center=length*.5
  b.box(center,.59,0,length,.73,.5,0x82778b)
  b.box(center,.95,0,length,.17,.59,0xf7cb95)
  b.box(center,.49,-.26,length,.14,.1,0x352a49)
  for(let u=2;u<length;u+=5) {
    b.quad([u-.14,.13,-.36],[u+.14,.13,-.36],[u+.14,1.15,-.36],[u-.14,1.15,-.36],0x5b4761)
    b.quad([u-.14,1.15,-.36],[u+.14,1.15,-.36],[u+.14,1.33,-.36],[u-.14,1.33,-.36],u%2?0xff6a38:0xffdc62)
  }
  for(let u=35;u<length;u+=96) {
    b.box(u,1.68,0,4,.87,.18,0x3c3048)
    b.box(u,.96,0,.16,1.15,.24,0x635565)
    for(let i=-2;i<=2;i++) {
      for(const k of [-1,1]) {
        const x=u+i*.77
        b.quad([x-.28,1.68-.32*k,-.106],[x+.03,1.68-.32*k,-.106],[x+.33,1.68,-.106],[x,1.68,-.106],0xffcb54)
      }
    }
  }
}

function ridges(b,length,r,scale){
  for(let j=0;j<3;j++) {
    const col=j===0?[0x625176,0x785879,0x855872]:j===1?[0x985c79,0x885c83,0xa66576]:[0xb5647c,0xbd7084,0xba6573]
    let last
    const segments=46
    const base=15+j*30
    const peak=base+21
    for(let k=0;k<=segments;k++){
      const x=k*length/segments
      const h=(8+j*7+(j+1)*(6*Math.sin(k*.73)+5*Math.sin(k*.31))+r()*9)*scale
      const edge=Math.min(1,k*.32,(segments-k)*.32)
      const p=[x,Math.max(h,6)*edge,peak+r()*12]
      const foot=[x,-.05,base]
      if(k){
        b.quad(last.foot,foot,p,p,col[k%3],.79)
        b.quad(last.foot,last.p,p,p,col[k%3],.99)
      }
      last={p,foot}
    }
  }
}

function viaduct(b,length,r,offset) {
  const steel=0x504366
  const stone=0x9a7882
  const deck=0xc69995
  const z=14
  b.box(length*.5,8.1,z,length,1.44,11,stone)
  b.box(length*.5,7.3,z,length,.28,10.3,steel)
  b.box(length*.5,9.1,z-5.38,length,.7,.37,deck)
  b.box(length*.5,9.1,z+5.38,length,.7,.37,deck)
  for(let i=14;i<length;i+=27){
    b.box(i,3.4,z,2.16,7.46,3.8,stone)
    b.box(i,6.69,z,3.15,1.6,8.2,stone)
    b.box(i,.63,z,3.34,1.28,5,steel)
    b.box(i,11.7,z,.14,6,.2,steel)
    b.box(i,14.67,z,.15,.16,6.26,steel)
    for(let k of [-1,1])b.box(i,14.59,z+k*3.05,.32,.19,1.47,0xffdb7e)
    if(r()<.34 && i<length-27){
      const x=i+5
      const p=z+(r()<.5?2.2:-2.2)
      b.box(x,9.62,p,14,.59,2.77,steel)
      b.box(x+4.9,10.76,p,3.31,2.11,2.66,offset?0xf15c5d:0x61baaa)
      b.box(x+5.26,11.1,p,2.77,.86,2.71,0x2b3157)
      b.box(x-1.77,11.07,p,10.46,2.87,2.91,0xffd194)
      b.box(x-1.77,10.72,p,10.48,.43,2.97,0xdb5361)
      for(const d of [-5.76,-4.21,2.54,5.37])b.box(x+d,9.37,p,.94,1.04,2.95,0x3c3357)
    }
  }
}
export function buildOutskirts(scene,mat) {
  const r=random(97087)
  for(const [x,z,a,length] of [[-591,399,0,601],[-591,-399,-PI*.5,798],[10,-399,PI,601]]){
    const b=new Batch()
    guardrail(b,length)
    b.ground(length/2,.005,90,length,180,0x6f5b79)
    ridges(b,length,r,a===0?.66:1.05)
    if(a<=0)viaduct(b,length,r,a===0)
    for(let i=5;i<length-6;i+=4) {
      const h=1.15+r()*3.25,w=1.6+r()*1.3
      const shade=r()<.5?0x36625f:0x467265
      const sunlit=r()<.5?0x6a9260:0x5e855e
      b.quad([i-w,0,4.5],[i,0,3],[i,h,3.5],[i-w*.76,h,4.5],shade,.8)
      b.quad([i+w,0,4.5],[i,0,3],[i,h,3.5],[i+w*.76,h,4.5],shade,1.05)
      b.quad([i-w*.76,h,4.5],[i,h,3.5],[i+w*.76,h,4.5],[i-.5,h+1+r()*1.5,6],sunlit)
    }
    const border=b.mesh(mat)
    border.rotation.y=a
    border.position.set(x,0,z)
    scene.add(border)
  }
}
