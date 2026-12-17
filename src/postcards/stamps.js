import {paint,polygon,surface} from '../art.js'
import {cream,ink,mint,gold,magenta,letters,label} from '../letter.js'
import {random} from '../world.js'

const colors=[
  ['#7e5eb7','#ff9c8b'],['#249fc3','#bffae2'],['#ec5875','#ffe076'],['#382e78','#d85cad'],
  ['#332056','#df5092'],['#5564b1','#88dfd9'],['#256ab3','#f6cfa2'],['#151642','#5c4688'],
  ['#6f478c','#c57e8e'],['#9353be','#ff955d']
]
const sketches=[]
export const blue='#84dfff',wine='#673856',coffee='#46304d',paper='#ffecc0',leaf='#348b81'
export function disk(c,x,y,r,color){
  c.fillStyle=color
  c.beginPath()
  c.arc(x,y,r,0,Math.PI*2)
  c.fill()
}

export function print(c,text,x,y,d,col,align='left'){
  letters(c,text,x,y,d,col,{align,slant:.09})
}

function drawing(site){
  const {id,tint}=site
  const c=surface(124,78),[a,b]=colors[id],r=random(4625+id)
  const bar=(x,y,w,h,col=ink)=>paint(c,col,x,y,w,h)
  const line=(x,y,xx,yy,col=ink,t=1)=>{
    const n=Math.max(Math.abs(xx-x),Math.abs(yy-y))
    for(let i=0;i<=n;i++)bar(Math.round(x+(xx-x)*i/n),Math.round(y+(yy-y)*i/n),t,t,col)
  }
  const dot=(x,y,k,col)=>{
    for(let i=-k;i<=k;i++){
      const d=Math.round(Math.sqrt(k*k-i*i))
      bar(x-d,y+i,d*2+1,1,col)
    }
  }
  const g=c.createLinearGradient(0,0,0,56)
  g.addColorStop(0,a)
  g.addColorStop(1,b)
  bar(0,0,124,78,g)
  const moon=site.weather==='night'
  for(let j=0;j<32;j++)bar(Math.floor(r()*124),Math.floor(r()*48),1+r()*(moon?1:7),1,'#fff3be6a')
  const x=id%2?87:32
  dot(x,26,moon?10:17,moon?'#fffede':'#ffe678')
  if(!moon)for(let i=0;i<7;i++)bar(x-19,26+i*3,38,1,b)
  for(let u=0;u<126;u+=7){
    const h=6+Math.floor(r()*14)
    bar(u,56-h,7,h,'#674176')
    for(let i=0;i<5;i++)bar(u+2+Math.floor(r()*3),58-h+Math.floor(r()*h),2,1,'#ffbc7b')
  }
  bar(0,54,124,24,'#32345f')
  for(let i=0;i<64;i++)bar(Math.floor(r()*124),54+Math.floor(r()*24),1+r()*11,1,'#bdc3f76b')
  if(id===0||id===4){
    bar(25,18,76,46)
    bar(28,40,70,22,'#6a396c')
    bar(22,15,82,24,tint)
    bar(24,17,78,20)
    print(c,site.brand,63,20,1.72,cream,'center')
    for(let i=0;i<6;i++){
      bar(31+i*11,42,9,15,id===0?mint:magenta)
      bar(31+i*11,50,9,4,id===0?blue:'#9e3da0')
    }
    bar(55,40,15,24)
    bar(58,43,9,18,'#4b3968')
    bar(20,63,86,3,tint)
  }else if(id===1){
    for(let i=0;i<20;i++)bar(8+i*3,50+i,42+i*2,2,i%2?'#c6775b':'#ed9e69')
    for(const u of [25,68])bar(u,17,3,39)
    bar(20,16,56,15)
    print(c,'AZURE',48,20,1.04,mint,'center')
    bar(83,43,26,8,cream)
    for(let i=0;i<6;i++)bar(78+i,48+i,37-i*2,1,i<3?tint:ink)
    bar(91,37,12,8)
    line(93,37,82,44)
  }else if(id===2||id===9){
    for(let i=0;i<54;i++){
      const d=Math.floor(i/11)
      bar(57-d,16+i,11+2*d,1,i<12?ink:Math.floor(i/8)%2?tint:cream)
    }
    bar(51,23,23,3);bar(54,13,18,3)
    bar(59,17,7,5,gold)
    for(let i=0;i<6;i++)bar(63-i,8+i,i*2,1)
    for(let i=0;i<4;i++)bar(62,32+i*9,3,4)
    for(let i=0;i<14;i++)bar(37-i,63+i,53+i*2,1)
    line(10,12,58,19,cream)
  }else if(id===3){
    for(let j=0;j<16;j++){
      const t=Math.PI*j/8
      const u=62+Math.round(Math.cos(t)*26),v=35+Math.round(Math.sin(t)*26)
      const n=t+Math.PI/8
      line(62,35,u,v,ink);line(u,v,62+Math.round(Math.cos(n)*26),35+Math.round(Math.sin(n)*26),tint,2)
      bar(u-2,v,5,6,j%2?mint:magenta)
    }
    for(const s of [-1,1])line(62,35,62+s*13,67,ink,3)
    dot(63,36,4,cream)
    bar(20,67,85,3)
  }else if(id===5){
    for(const sign of [-1,1])for(let i=0;i<=34;i++){
      bar(62+sign*i,31-i+.054*i*i,2,4,mint)
      line(62,30,62+sign*12,13,gold,2)
    }
    bar(58,18,9,46)
    for(const [y,w] of [[23,9],[38,18],[59,37]]){
      bar(62-w,y,w*2,8)
      bar(60-w,y,w*2+4,3,tint)
    }
  }else if(id===6){
    for(const side of [-1,1]){
      bar(53,12,18,46)
      dot(62,35+side*23,9,ink)
      bar(56,12,12,48,tint)
      bar(50,35+side*17,24,3)
      for(const v of [-1,1])bar(61+v*12,32+side*17,4,8,magenta)
      line(22,40,22,64);line(22,64,44,64)
    }
    bar(43,61,38,6)
    print(c,'AZ',62,32,1,cream,'center')
  }else if(id===7){
    bar(19,13,86,45)
    bar(22,16,80,37,cream)
    bar(24,18,76,33,'#543c84')
    dot(72,32,10,gold)
    for(let i=0;i<10;i++)bar(24,42+i,76,1,i%2?magenta:ink)
    print(c,'AZURE',44,22,1.1,cream,'center')
    for(const u of [32,68,97]){
      bar(u-7,54,14,6);bar(u-12,58,24,9)
      for(const j of [-1,1])bar(u+j*8-1,60,4,3,magenta)
    }
  }else if(id===8){
    for(const u of [25,93]){
      bar(u,20,6,43)
      bar(u-3,56,12,7,tint)
    }
    for(let i=0;i<12;i++){
      line(14+i*8,12+7*(i%2),22+i*8,19-7*(i%2),ink,2)
    }
    bar(12,10,101,3);bar(12,19,101,3)
    bar(59,22,2,14);bar(69,22,2,14)
    bar(44,36,39,15)
    for(let j=0;j<11;j++)bar(46+j*3,38,2,11,tint)
  }
  if(site.weather==='rain')for(let i=0;i<24;i++){
    const u=r()*124,v=r()*69
    line(u,v,u-3,v+6,'#b8fcff8c')
  }
  return c.canvas
}
export function illustration(site){
  return sketches[site.id]??=drawing(site)
}

export function stamp(c,x,y,r,site,shiny){
  c.save()
  c.translate(x,y)
  c.rotate(-.188)
  const color=shiny?gold:site.tint
  for(let i=0;i<20;i++){
    const t=Math.PI*i/10
    disk(c,Math.cos(t)*r*.91,Math.sin(t)*r*.91,r*.183,ink)
  }
  disk(c,0,0,r,color)
  disk(c,0,0,r*.88,ink)
  disk(c,0,0,r*.79,color)
  label(c,shiny?'★':String(site.id+1).padStart(2,'0'),0,0,r*.955,ink,'center',950)
  c.restore()
}
