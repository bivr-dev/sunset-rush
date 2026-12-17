import {surface,texture,paint,polygon} from '../art.js'
import {random} from '../world.js'

function poster(c){
  const rnd=random(9196)
  const sky=c.createLinearGradient(0,0,0,128)
  sky.addColorStop(0,'#170f3e')
  sky.addColorStop(.6,'#703f9b')
  sky.addColorStop(.9,'#ed6596')
  sky.addColorStop(1,'#ffa998')
  paint(c,sky,0,0,256,128)
  for(let i=0;i<193;i++){
    const x=rnd()*255,y=rnd()*112
    paint(c,i%2?'#fff9cb':'#99c2f3',x,y,1,1)
    if(i%11===0){
      paint(c,'#fffdcf88',x-2,y,5,1)
      paint(c,'#fff8bc77',x,y-2,1,5)
    }
  }
  for(let y=-48;y<48;y++){
    const w=Math.sqrt(48**2-y*y)|0
    paint(c,'#493389',184-w,58+y,2*w,1)
    const v=Math.round((1-y/63)*w*.81)
    paint(c,['#fffac4','#87dfd5','#54bbcf','#3a8fc0','#6f72c4','#ae81db'][(y+48)/16|0],184+w-v,58+y,v,1)
  }
  for(let x=103;x<254;x++){
    const u=(x-179)/76
    const h=Math.round(19*Math.sqrt(1-u*u))
    const y=56+u*27
    if(x<138||x>228)paint(c,'#f2bf7e',x,y-h,1,3)
    paint(c,'#efa981',x,y+h,1,3)
    paint(c,'#ffe382',x,y+h+4,1,1)
    paint(c,'#feecc8',x,y+h+8,1,1)
  }
  for(let i=0;i<3;i++){
    let y=88+i*18
    for(let x=0;x<256;x++){
      y+=Math.floor(rnd()*5)-2
      y=Math.max(Math.min(y,104+i*11),83+i*10)
      paint(c,['#553477','#341d58','#180f3a'][i],x,y,1,128-y)
      if(x%8<3)paint(c,'#ff9ca355',x,y,1,2)
    }
  }
  const poly=(col,pts)=>polygon(c,col,pts)
  poly('#fc6785',[[34,118],[78,83],[103,87]])
  poly('#ffe16d',[[49,109],[85,82],[97,87]])
  poly('#ed427a',[[82,82],[75,60],[112,72]])
  poly('#ddfdf4',[[73,84],[124,57],[160,49],[107,86],[73,93]])
  poly('#75ceeb',[[160,49],[114,88],[82,92],[120,71]])
  poly('#192250',[[112,64],[130,57],[139,57],[131,62]])
  poly('#fc5885',[[90,88],[126,74],[96,116]])
  poly('#a02e73',[[90,88],[100,86],[96,116]])
  poly('#fffaa6',[[76,83],[90,78],[96,89],[83,95]])
  poly('#ff713c',[[76,83],[86,80],[91,89],[83,95]])
  c.save()
  c.transform(1,0,-.22,1,10,0)
  c.font='900 28px monospace'
  c.fillStyle='#fc407b';c.fillText('LUNA 9',8,39)
  c.fillStyle='#fff4aa';c.fillText('LUNA 9',7,36)
  paint(c,'#7ff6d7',7,42,97,1)
  c.font='bold 9px monospace'
  c.fillStyle='#fee2c9';c.fillText('BEYOND EARTH',9,53)
  c.restore()
}
const labels=[
  ['ORBIT DINER','#5ff5d7','#323060'],
  ['SUNSET DRIVE-IN','#ffe9a5','#cb325b'],
  ['AZURE CARGO','#ffe8a7','#203659'],
  ['PORT  09','#373252','#f8b950'],
  ['PALM JAM 96','#ffed93','#1f3c52'],
  ['CORAL GARDENS','#fbecb3','#176568']
]
export function signs(){
  if(typeof document==='undefined')return null
  const c=surface(256,256)
  poster(c)
  labels.forEach(([title,color,back],i)=>{
    const y=130+i*21
    paint(c,back,0,y,256,21)
    paint(c,color,3,y+1,249,1)
    paint(c,color,3,y+18,249,1)
    c.font='900 17px monospace'
    c.textAlign='center'
    c.fillStyle=color
    c.save()
    c.translate(128,y+16)
    c.scale(1.52,1)
    c.fillText(title,0,0)
    c.restore()
    for(let j=8;j<=24;j+=8) for(const x of [j,255-j]){
      paint(c,color,x,y+8,3,3)
    }
  })
  return texture(c)
}

export function panel(batch,number,x,y,z,w,h,dir=0){
  const dx=w/2*Math.cos(dir),dz=w/2*Math.sin(dir)
  const v=number<0?0:130+21*number
  const uv=[0,1-(v+(number<0?127:20))/256,1,1-(v+1)/256]
  batch.quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],0xffffff,1,uv)
}
