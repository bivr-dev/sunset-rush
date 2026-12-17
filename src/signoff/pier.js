import {random} from '../world.js'
import {layer,W,TAU,ink,gold,pink} from './pixels.js'

function palm({poly,line,box},r){
  poly('#0a112d',424,227,429,192,439,139,445,95,449,38,448,14,462,12,463,63,461,126,453,185,449,229)
  poly('#221842',425,223,438,141,449,51,449,18,453,29,451,83,445,143,432,226)
  for(let i=0;i<18;i++){
    const y=43+i*8,x=449-Math.floor(i*i*.066)
    poly('#080e28',x,y,x+8,y+3,x+14,y+2,x+1,y+5)
    line('#513868',x,y+2,x+5,y+4)
  }
  line('#8977a4',449,44,446,87,441,127,429,194)
  const fronds=[
    [451,15,-108,-6,15],[451,14,-90,17,19],[451,17,-85,39,27],[450,16,-49,42,25],
    [451,18,-22,54,19],[451,17,28,58,22],[451,17,60,19,21],[451,17,45,-30,18],
    [451,16,-63,-42,15],[-7,-12,95,6,9],[-8,-13,62,21,10],[-9,-12,15,54,7]
  ]
  for(const [x,y,w,h,arc] of fronds){
    const pt=u=>[x+u*w,y+u*h-4*arc*u*(1-u)]
    const count=Math.floor(Math.hypot(w,h)*.34)
    for(let i=0;i<count;i++){
      const u=i/count,p=pt(u),q=pt((i+1)/count)
      const d=Math.hypot(q[0]-p[0],q[1]-p[1])
      const dx=(q[0]-p[0])/d,dy=(q[1]-p[1])/d
      const volume=Math.sin(Math.PI*u)**.72
      for(const side of [-1,1]){
        const length=(x<0?8:15)*volume*(.53+r()*.65)*(side>0?1:.43)
        const nx=-dy*side*Math.sign(w),ny=dx*side*Math.sign(w)
        const forward=2+volume*(5+r()*4)
        const tipX=p[0]+nx*length+dx*forward
        const tipY=p[1]+ny*length+dy*forward+volume*4
        const midX=p[0]+nx*length*.49+dx*forward*.29
        const midY=p[1]+ny*length*.49+dy*forward*.29
        poly(i%4?'#080c25':'#13112e',...p,midX,midY,tipX,tipY,...q)
        if(i%5===1&&side===1)line('#29214a',...p,midX,midY)
      }
      line('#080c25',...p,...q)
      line('#080c25',p[0],p[1]-1,q[0],q[1]-1)
    }
  }

}

function quay({box,line,poly,oval,glow,gradient},r){
  box('#151739',0,216,W,54)
  box(gradient(214,270,[[0,'#4a3665'],[.32,'#2c214b'],[1,'#14112e']]),0,218,W,52)
  for(let i=0;i<26;i++){
    const x=i*21-8,j=25+(261-x)*.27
    line('#0d112c',x,218,x-j,270)
    line('#5c4872',x+1,218,x-j+2,270)
  }
  for(const y of [221,229,243,264]){
    box('#0c0d29',0,y,W,2)
    box('#635079',0,y+2,W)
  }
  for(let i=0;i<390;i++){
    box(i%4?'#100c2c69':'#94709669',r()*W,218+r()*52,1+r()*8)
  }
  glow('#15122ddf',86,265,140,40)
  glow('#ff265a70',240,258,73,35)
  for(const dx of [-82,30,142,254,366]){
    for(let i=0;i<=112;i++){
      const y=179+Math.round(10*Math.sin(i/112*Math.PI))
      box('#080d26',dx+i,y,1,4)
      box('#846797',dx+i,y)
      if(i%5===0)box('#283679',dx+i,y+1)
      const h=200+Math.round(8*Math.sin(i/112*Math.PI))
      box('#13122e',dx+i,h,1,2)
      if(i%4<2)box('#623e70',dx+i,h)
    }
  }
  for(const x of [30,142,254,366]){
    oval('#120d2c',x,222,15,3)
    box('#0c1028',x-6,177,13,44)
    box('#28204b',x-4,179,5,41)
    box('#49427a',x+3,178,2,41)
    box('#a576a9',x+5,179,1,38)
    box('#090c21',x-8,173,17,6)
    box('#8875ad',x-7,173,15,2)
    box('#65cfed',x+3,173,5)
    box('#34234c',x-7,175,15)
    for(const y of [180,184,199,202]){
      box('#271b3e',x-7,y-1,15,3)
      box('#67507a',x-7,y,15)
      box('#b17596',x+3,y,4)
    }
    box('#111029',x-8,216,17,6)
    box('#5d396e',x-7,216,15)
    box('#372653',x-5,218,3,3)
  }
  // A warm beacon on the first bollard.
  box('#11102a',22,168,17,5)
  poly('#15122c',22,152,28,148,32,148,38,152,38,154,22,154)
  line('#933765',23,152,29,149,32,149,37,152)
  box('#0f102b',28,146,5,3)
  box('#221438',23,154,15,15)
  glow('#ff563d9e',30,161,29)
  glow('#ff974da9',30,161,16)
  box('#ff7044',24,155,13,13)
  box('#ffca6d',25,155,11,12)
  box('#fff8ad',27,156,7,10)
  for(const x of [25,35])box('#71345b',x,155,1,13)
  box('#873458',24,160,13)
  box('#f09561',24,169,12)
  glow('#ffbe4f8a',30,161,19,13)
  glow('#fe735954',30,209,39,34)
  for(let i=0;i<17;i++)box('#ff9d6052',17+r()*28,218+r()*12,2+r()*9)
}

function boombox({box,line,oval,ring,glow}){
  line('#0b102b',176,203,199,166)
  line('#8b95bf',177,203,200,166)
  box('#a5bbcf',199,165,2,2)
  box(ink,117,199,70,31)
  box(ink,122,196,60,4)
  box(ink,131,190,5,10)
  box(ink,169,190,5,10)
  box(ink,131,188,43,5)
  box('#8a7eb3',132,188,41)
  box('#4b446a',132,189,41)
  for(let i=0;i<6;i++)box(i===0?'#f74676':'#9f9ac8',139+i*4,196,3,2)
  for(const x of [124,176])box('#8b72a3',x,194,5,3)
  box('#453366',118,199,68,29)
  box('#9686c7',119,199,66,1)
  box('#171530',119,201,66,26)
  box('#312650',120,202,64,24)
  for(const x of [131,173]){
    oval('#11112e',x,215,10)
    ring('#594579',x,215,9)
    ring('#816093',x,215,7)
    oval('#392458',x,215,6)
    oval('#131731',x,215,4)
    oval('#363967',x,215,3)
    line('#c985a3',x-3,208,x+2,208,x+4,209)
    box('#8ac7ec',x+2,215)
    box('#0e0f2c',x-8,203,14,2)
  }
  box('#0c0c25',142,202,20,24)
  box('#764464',143,203,18,6)
  box('#12102b',144,204,16,4)
  box('#dc3b76',143,212,18,11)
  box('#f8b577',144,213,16,3)
  box('#442447',145,216,14,4)
  for(const x of [148,156]){
    oval('#bd85b0',x,218,2)
    box(ink,x,218)
  }
  box('#f07c7d',148,221,8)
  box('#ff415d',181,203,2,2)
  glow('#f71b7397',181,203,4)
  glow('#fd265491',151,217,14,9)
}

export function pier(){
  const art=layer(),r=random(7855)
  palm(art,r)
  quay(art,r)
  boombox(art)
  return ({c,box},t)=>{
    c.drawImage(art.canvas,0,0)
    const f=t*TAU/24
    for(let i=0;i<8;i++){
      const h=1+Math.round(1.5+Math.sin(f*19+i*2)*.8+Math.cos(f*42+i)*.7)
      box(i>5?pink:i>3?gold:'#55f9c7',144+i*2,208-h,1,h)
    }
  }
}
