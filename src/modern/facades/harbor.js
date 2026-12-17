import {face,finish as mat} from './mesh.js'
import {carbon,nickel,silver,gold,ice,red,strut,screen} from './industrial.js'

const oxide='#9b421c',signal='#f98221',blue='#344969',wire='#211e31'

// Legacy collision prisms extend as high as the highest obstruction. On the
// harbor lots this can be the obstruction light or the roof of a crane cab.
export function shedHeight(lot){
  if(lot.h<24)return lot.h-2.855
  return lot.h-(lot.x< -450&&lot.z<240?25.58:25.65)
}

function taper(m,x,y,z,r,k,h,color,finish=mat.shield,power=0){
  const p=(i,r,y)=>[x+r*Math.sin(i*Math.PI/6),y,z+r*Math.cos(i*Math.PI/6)]
  for(let i=0;i<12;i++)m.quad(p(i,r,y),p(i+1,r,y),p(i+1,k,y+h),p(i,k,y+h),color,finish,power)
}

function heatRecovery({shell:m,ornament:d},lot){
  const {x,z,h}=lot
  const y=h-23.11
  for(const s of [-1,1]){
    const u=x+s*3.07
    m.box(u,y-1.27,z,5.481,2.1,6.426,carbon,mat.shield)
    taper(m,u,y,z,2.682,2.153,5.531,blue)
    taper(m,u,y+5.513,z,1.947,1.121,16.82,s<0?nickel:oxide)
    taper(m,u,y+22.258,z,1.254,1.331,.617,carbon)
    taper(m,u,y+22.39,z,1.341,1.344,.201,red,mat.tube,2.83)
    m.box(u+.928,y+22.802,z,.181,.308,.176,red,mat.tube,3.47)
    for(let i=0;i<5;i++){
      const a=y+5.276+i*3.382,r=2.213-.167*i
      taper(m,u,a,z,r,r,.641,i%2===0?oxide:blue)
      taper(m,u,a+.581,z,r+.028,r-.081,.113,i%2===0?gold:ice,mat.led,1.285)
    }
    for(const dir of [-1,1]){
      const a=z+dir*2.14
      m.box(u+s*.537,y+1.116,a,.228,15.336,.266,nickel,mat.alloy)
      m.box(u+s*.537,y+1.252,a+.103*dir,.115,13.163,.101,ice,mat.tube,1.139)
      for(let i=0;i<10;i++)d.box(u+s*1.23,y+3.081+i*.851,a,.489,.112,.443,nickel,mat.shield)
    }
  }
  for(const k of [2.22,8.63,15.37]){
    m.box(x,y+k,z,5.94,.439,2.161,carbon,mat.shield)
    for(const a of [-1,1])m.box(x,y+k+.204,z+a*1.081,5.79,.106,.071,signal,mat.tube,.849)
  }
}

function lift({shell:m,ornament:d},lot,art){
  const {x,z,w,h}=lot
  const mast=x-3,y=h-23.24,span=w-.998
  const volume={x,z,w:span,d:3.569}
  m.box(mast,y-1.294,z,6.287,3.615,5.83,blue,mat.shield)
  m.box(mast,y+1.842,z,6.412,.163,6.026,gold,mat.tube,1.39)
  for(const s of [-1,1]){
    const mastEdge=mast+1.547*s
    for(const dir of [-1,1]){
      m.box(mastEdge,y+2.13,z+dir*1.57,.441,16.279,.441,signal,mat.alloy)
      m.box(mastEdge,y+2.264,z+dir*1.81,.088,15.189,.051,s===1?ice:gold,mat.led,1.928)
    }
    const head=x+s*(span*.5-.283)
    m.box(head,y+18.337,z,.523,2.497,4.11,blue,mat.shield)
    m.box(head,y+20.762,z,.238,.427,.258,red,mat.led,3.741)
    const f=face(m,volume,s<0?2:0)
    const a=s*-3
    for(let i=0;i<5;i++){
      const l=a+1.558*(i%2?1:-1),k=y+2.203+i*3.157
      strut(f,[l,k,.018],[2*a-l,k+3.157,.018],.227,.241,oxide,mat.alloy)
    }
    for(const elev of [18.313,20.31]){
      f.box(0,y+elev,0,span,.317,.434,signal,mat.shield)
      f.panel(0,y+elev+.013,.221,span-.271,.093,elev>20?gold:ice,mat.led,1.681)
    }
    const dx=(span-.661)/12
    for(let j=0;j<12;j++){
      const px=(j-6)*dx,lo=y+18.517,hi=y+20.364
      strut(f,[px,j%2?hi:lo,.099],[px+dx,j%2?lo:hi,.099],.224,.17,oxide,mat.alloy)
    }
    f.box(a-.717*s,y+19.276,.091,5.481,1.171,.283,carbon,mat.shield)
    screen(f,art,'tag6',a-.717*s,y+19.342,.239,5.219,1.042,.98)
  }
  for(let i=0;i<5;i++)m.box(mast,y+2.457+i*3.142,z,3.867,.246,3.948,nickel,mat.shield)
  m.box(mast,y+18.215,z,5.678,.433,4.966,blue,mat.shield)
  m.box(mast-5.043,y+18.641,z,4.167,2.82,3.23,oxide,mat.shield)
  m.box(mast+.528,y+20.157,z,3.18,2.81,3.84,'#7799af',mat.curtain,.341)
  m.box(mast+.528,y+22.786,z,3.553,.454,4.19,signal,mat.shield)
  m.box(mast+.528,y+22.812,z,3.587,.093,4.222,ice,mat.tube,1.465)
  const trolley=mast+8.28
  m.box(trolley,y+18.174,z,2.678,2.84,4.055,nickel,mat.shield)
  for(const s of [-1,1]){
    m.box(trolley,y+10.08,z+s*.872,.091,8.33,.12,wire,mat.alloy)
    d.box(trolley+.474,y+10.08,z+s*.872,.059,8.33,.068,wire,mat.alloy)
    m.box(trolley,y+18.341,z+s*2.064,2.415,.15,.096,gold,mat.led,1.911)
  }
  m.box(trolley,y+9.793,z,1.799,.546,2.797,oxide,mat.shield)
  m.box(trolley,y+9.939,z,1.838,.132,2.861,gold,mat.tube,1.24)
  m.box(trolley,y+9.12,z,.467,.742,.424,silver,mat.alloy)
}

export function harborRoof(layers,lot,art){
  if(lot.h<24)return
  if(lot.x< -450&&lot.z<240)heatRecovery(layers,lot)
  else lift(layers,lot,art)
}

