import {Batch} from '../art.js'
import {TAU} from '../world.js'

const ink=0x1c172e,steel=0x585171,chrome=0xc0ccd1,white=0xffe5ae
const turquoise=0x44e9c5,red=0xff3658,yellow=0xffb636

export function props(){
  const b=new Batch()
  function base(x,z,h,w){
    b.box(x,h*.5,z,w,h,w,0x39314a)
    for(const s of [-1,1]){
      b.box(x+s*w*.4,h*.5,z,w*.13,h*1.04,w+.04,steel)
      b.box(x,h*.5,z+s*w*.4,w+.04,h*1.04,w*.13,steel)
    }
    b.box(x,h,z,w*1.04,.07,w*1.04,chrome)
    b.box(x,h-.17,z,w*1.04,.08,w*1.04,yellow)
  }
  function panel({x,z}){
    base(x,z,.88,.73)
    b.box(x,1.34,z,1.12,1.01,.41,0x737485)
    b.box(x,1.34,z+.22,.96,.86,.08,ink)
    b.box(x,1.34,z+.283,.79,.71,.07,steel)
    for(let i=0;i<6;i++){
      b.box(x-.29,1.07+i*.119,z+.34,.13,.05,.04,chrome)
      b.box(x+.27,1.07+i*.119,z+.34,.09,.05,.05,i%2?yellow:0x313c45)
    }
    b.box(x,1.89,z,1.24,.12,.61,yellow)
    for(let i=-2;i<=2;i++)b.box(x+i*.245,1.89,z+.32,.12,.12,.03,ink)
    b.box(x,1.31,z-.23,.48,.49,.05,yellow)
    b.box(x,1.39,z-.27,.09,.21,.05,ink)
    b.box(x,1.18,z-.27,.09,.08,.05,ink)
  }
  function crate({x,z}){
    base(x,z,.87,1.03)
    b.box(x,1.06,z,.87,.36,.72,ink)
    for(const j of [-1,1]){
      b.box(x+j*.33,1.04,z,.075,.37,.76,chrome)
      b.box(x+j*.24,1.15,z+.385,.1,.12,.04,yellow)
    }
    b.box(x,1.52,z-.35,.87,.6,.07,steel)
    b.box(x,1.52,z-.309,.68,.44,.05,ink)
    for(let i=-3;i<=3;i++)b.box(x+i*.085,1.52,z-.26,.032,.25,.025,i%2?chrome:turquoise)
  }
  function book({x,z}){
    base(x,z,1.03,.84)
    for(const s of [-1,1]){
      b.box(x,1.13+s*.063,z,.54,.04,.71,red,-.18)
      b.box(x+.235*s,1.13,z,.035,.15,.64,0x952254,-.18)
    }
    b.box(x,1.125,z,.49,.089,.65,white,-.18)
    b.box(x,1.23,z-.11,.33,.028,.088,white,-.18)
    b.box(x,1.23,z+.04,.31,.028,.034,white,-.18)
    b.box(x+.11,1.13,z+.38,.07,.039,.23,turquoise)
    b.box(x,1.36,z-.3,.69,.56,.1,red)
    for(let i=0;i<3;i++)b.box(x,1.25+i*.094,z-.239,.35+i*.04,.036,.03,white)
    b.box(x,1.56,z-.239,.12,.06,.04,yellow)
  }
  function phone({x,z}){
    b.box(x,.19,z,1.34,.18,1.23,steel)
    b.box(x,1.26,z-.35,1.17,2.29,.22,0x286e82)
    for(const i of [-1,1]){
      b.box(x+i*.558,1.19,z,.106,2.25,.81,0x35969e)
      b.box(x+i*.55,1.19,z+.42,.11,2.22,.089,turquoise)
      b.box(x,2.21,z+.557*i,1.3,.26,.086,turquoise)
      for(let j=-3;j<=3;j++)b.box(x+j*.14,2.21,z+.615*i,.09,.13,.061,white)
    }
    b.box(x,2.11,z,1.34,.41,1.16,steel)
    b.box(x,2.38,z,1.41,.14,1.26,white)
    b.box(x,1.35,z-.12,.77,.96,.33,ink)
    b.box(x+.09,1.49,z+.06,.44,.22,.05,turquoise)
    for(let i=0;i<3;i++)for(let j=0;j<4;j++)
      b.box(x-.016+i*.11,1.01+j*.092,z+.06,.076,.068,.05,j?chrome:red)
    b.box(x-.24,1.35,z+.11,.115,.52,.13,red)
    for(const i of [-1,1])b.box(x-.24,1.35+i*.26,z+.14,.19,.14,.21,red)
    b.tube([x-.24,1.12,z+.12],[x-.2,.74,z+.29],.025,.022,ink)
    b.tube([x-.2,.74,z+.29],[x+.04,.94,z+.126],.022,.022,ink)
    b.box(x,.81,z,1.13,.11,1,steel)
    b.box(x,.82,z+.51,1.12,.08,.06,white)
  }
  function pole({x,z,y}){
    b.box(x,.49,z,.49,.86,.49,ink)
    b.box(x,y*.49,z,.16,y*.99,.15,chrome)
    for(let i=0;i<3;i++)b.box(x,.32+i*.19,z,.51,.08,.52,yellow)
    b.box(x,y-.26,z,.41,.31,.41,steel)
    b.box(x,y+.32,z,.35,.19,.35,ink)
  }
  function speaker({x,z}){
    b.box(x,1.04,z,1.21,1.92,.67,ink)
    for(const i of [-1,1]){
      b.box(x+.58*i,1.03,z,.09,1.96,.75,chrome)
      b.box(x,1.03+i*.91,z,1.17,.08,.75,chrome)
      const y=i>0?1.49:.68,r=i>0?.28:.415
      b.tube([x,y,z+.32],[x,y,z+.39],r,r,steel,12,true)
      b.tube([x,y,z+.39],[x,y,z+.41],r*.71,r*.76,ink,12,true)
      b.tube([x,y,z+.41],[x,y,z+.45],r*.36,r*.41,turquoise,10,true)
    }
    b.box(x,2.075,z,.81,.2,.51,red)
    for(let i=-2;i<=2;i++)b.box(x+i*.136,2.07,z+.27,.083,.085,.05,white)
  }
  function projector({x,z}){
    for(let i=0;i<3;i++){
      const a=i*TAU/3
      b.tube([x+Math.cos(a)*.53,.15,z+Math.sin(a)*.53],[x,1.3,z],.064,.037,steel,6)
    }
    b.box(x,1.28,z,.65,.12,1.06,chrome)
    b.box(x,1.59,z,.58,.58,.99,ink)
    b.tube([x,1.6,z-.43],[x,1.6,z-.71],.14,.17,chrome,10,true)
    b.tube([x,1.6,z-.71],[x,1.6,z-.74],.12,.12,turquoise,10,true)
    b.box(x,1.59,z+.54,.45,.41,.12,steel)
    for(let j=-1;j<=1;j++)b.box(x+j*.098,1.67,z+.617,.058,.094,.04,j?yellow:red)
    for(const i of [-1,1]){
      const d=z+i*.315
      b.tube([x-.08,2.1,d],[x+.08,2.1,d],.307,.307,steel,16,true)
      b.tube([x-.091,2.1,d],[x+.091,2.1,d],.262,.262,chrome,16,true)
      b.tube([x-.13,2.1,d],[x+.13,2.1,d],.079,.079,ink,8,true)
    }
  }
  return {panel,crate,book,phone,pole,speaker,projector,mesh:()=>b.mesh()}
}

export function umbrella(color){
  const b=new Batch()
  b.tube([0,1.13,0],[0,2.61,0],.025,.027,ink,6,true)
  b.box(0,1.24,0,.07,.26,.07,white)
  b.box(0,2.62,0,.09,.112,.09,chrome)
  const pt=(i,r,y)=>[Math.cos(i*TAU/12)*r,y,Math.sin(i*TAU/12)*r]
  for(let i=0;i<12;i++){
    const shade=i%2?.84:1.08
    for(const [r1,h1,r2,h2] of [[.01,2.59,.76,2.39],[.76,2.39,1,2.14],[1,2.14,1,2.095]])
      b.quad(pt(i,r1,h1),pt(i+1,r1,h1),pt(i+1,r2,h2),pt(i,r2,h2),h2===2.095?white:color,shade)
    b.tube(pt(i,0,2.58),pt(i,.76,2.39),.012,.012,white,3)
  }
  return b.mesh()
}
