import {random} from '../world.js'
import {layer,W,H,TAU,cream,aqua,gold,pink} from './pixels.js'

const bay=139,mx=281,my=51

function sky({box,line,oval,glow,gradient,ring},r,stars){
  const tone=gradient(0,bay,[
    [0,'#0c1034'],[.32,'#1b2461'],[.53,'#453886'],[.68,'#7e4798'],
    [.81,'#c85a9c'],[.93,'#ff848c'],[1,'#ffbc88']
  ])
  box(tone,0,0,W,bay)
  glow('#080d36b8',75,38,152,81)
  glow('#40176577',415,84,95,76)
  for(let i=0;i<1380;i++){
    const x=r()*W,y=r()*(bay-8)
    if(x<188&&y>10&&y<84)continue
    const t=r()
    if(y<93)box(t<.12?'#ecebff7a':'#887bfa40',x,y)
    else if(t<.32)box('#ffda952e',x,y,2+r()*18,1)
  }
  for(let i=0;i<185;i++){
    const x=Math.floor(r()*W),y=Math.floor(r()*98)
    if((x<178&&y<88&&r()<.7)||Math.hypot(x-mx,y-my)<40)continue
    const color=[cream,'#8bb8ff','#9dfffc','#ffc5eb'][i%4]
    if(i%9)box(color+(x<180?'64':'bd'),x,y)
    else stars.push([x,y,color,i*1.67])
  }
  stars.push([199,30,'#fbf1ff',.5],[245,22,aqua,1],[343,50,cream,2],[406,73,'#ffbfaf',3])
  glow('#9f57ef66',mx,my,128,115)
  glow('#42a7ffb0',mx,my,91)
  glow('#72f8ffce',mx,my,61)
  glow('#ccfffffa',mx,my,40)
  ring('#a1f5ff1a',mx,my,49)
  ring('#d6fdff4d',mx,my,37)
  oval('#ebfeff',mx,my,28)
  const sea=[[263,49,6,7],[269,40,6,6],[276,35,7,4],[261,56,3,4],[272,55,4,4],
    [283,43,6,5],[290,48,5,6],[300,43,4,4],[295,55,6,4],[282,65,3,3],[288,59,3,2]]
  for(let y=-27;y<=27;y++)for(let x=-27;x<=27;x++){
    const d=Math.sqrt(x*x+y*y)
    if(d>27)continue
    const u=mx+x+Math.sin(y*.77)+r()*1.6-.8,v=my+y+.7*Math.cos(x*1.2)+r()*1.8-.9
    let shade=0
    for(const [a,b,w,h] of sea){
      if(((a-u)/w)**2+((b-v)/h)**2<1)shade+=2
    }
    shade+=Math.floor(1.2+y*.048+x*.018+r()*.9)
    box(['#fffdf0','#fcfff3','#e1ffff','#c4f0ff','#a6dbfa','#96c6f9'][Math.min(5,Math.max(0,shade))],mx+x,my+y)
  }
  for(const [x,y] of [[272,64],[264,45],[297,56],[287,35],[258,54]]){
    line('#fffdf7',x-2,y,x+2,y)
    line('#fffdf7',x,y-2,x,y+2)
    line('#c7e9ff',x-1,y-1,x-1,y)
  }
  for(const [x,y,width,h,light] of [
    [2,102,75,9,0],[84,99,74,6,0],[143,83,71,6,0],[181,74,84,7,1],
    [204,58,57,3,1],[299,64,62,7,1],[337,72,71,11,0],[358,80,106,7,0],
    [400,86,79,9,0],[304,93,74,6,0],[233,108,92,7,0],[160,113,46,6,0]
  ]){
    const clouds=[]
    for(let k=0;k<10;k++){
      const t=.04+r()*.9
      clouds.push([t,.09+.2*r(),(.4+.6*r())*Math.sin(Math.PI*t)])
    }
    for(let i=0;i<width;i++){
      const t=i/width
      let q=0
      for(const [u,w,a] of clouds){
        const f=(t-u)/w
        q=Math.max(q,a*Math.sqrt(Math.max(0,1-f*f)))
      }
      const depth=Math.round(q*h*Math.sin(Math.PI*t)**.68)
      if(depth<1)continue
      box(light?'#6379c7bf':'#653680ba',x+i,y-depth,1,depth)
      if(depth>1)box(light?'#99d7ff':'#bf6cb9',x+i,y-depth)
      if(depth>4)box(light?'#4a5baa':'#55307b',x+i,y-2)
      if(i%13<9)box(light?'#bddeffc7':'#ffc1afbe',x+i,y)
    }
    for(let k=0;k<6;k++)box(light?'#aae2ff97':'#ffb2b284',x-6+r()*width,y+1+r()*3,1+r()*width*.3,1)
  }
  for(let i=0;i<88;i++)box(i%3?'#ff869c94':'#ffbb98bf',r()*W,103+r()*27,3+r()*28)
}

function city({box,line,glow},r){
  for(let j=0;j<2;j++){
    const color=j?'#603575':'#97508d'
    for(let x=0;x<W;x++){
      const y=bay-Math.round((.56+.44*Math.cos(x*.03-.7))*(19+5*Math.sin(.083*x+j)+2*Math.sin(.23*x)+r()*2)*(j?.62:1))
      box(color,x,y,1,bay-y)
    }
  }
  glow('#f8368280',90,130,110,35)
  glow('#ffce7f99',221,140,64,21)
  const windows=['#ffdc94','#ff82ad','#ffa18f','#72eaff','#c996ff']
  for(let k=0;k<2;k++){
    let x=0
    while(x<W){
      const height=Math.floor((6+r()*(k?17:28))*(x>168&&x<247?.33:x>247&&x<331?.16:1))
      const width=Math.floor(3+r()*(k?10:6))
      const roof=bay-height
      box(k?'#332159':'#73346d',x,roof,width,height)
      box(k?'#462966':'#9a4674',x+width-2,roof,2,height)
      const col=windows[r()*windows.length|0]
      for(let row=roof+2;row<bay-2;row+=3){
        for(let j=1;j<width-1;j+=2)if(r()>.47)box(col+(r()<.5?'98':'e1'),x+j,row)
      }
      x+=width+Math.floor(r()*3)
    }
  }
  for(const [x,y,w,color,kind] of [
    [2,110,20,'#ff73bd',0],[24,109,13,'#ffe89b',1],[42,107,22,'#77eafc',2],
    [68,102,15,'#ffc37c',0],[87,109,17,'#ff83c3',2],[109,101,12,'#97d1ff',1],
    [131,94,18,'#ff97bd',2],[148,114,17,'#78fdf4',0],[164,116,11,'#ffbb79',1],
    [422,107,19,'#ffe6a3',1],[449,103,11,'#81ffec',2]
  ]){
    glow(color+'68',x+w*.5,y+2,15,10)
    box('#24194b',x,y,w,bay-y)
    box('#462865',x+w-4,y,4,bay-y)
    if(kind===1){
      box('#412763',x+2,y-4,w-4,4)
      box('#352055',x+5,y-7,w-10,4)
      line('#452461',x+6,y-12,x+6,y-3)
      glow('#ff2778bf',x+6,y-12,5)
      box('#ffbf9c',x+6,y-12)
    }
    box(color,x,y,w)
    if(kind===2){
      box(color,x+1,y+1,1,bay-y-1)
      box('#e2f8ff',x+w-4,y,1,bay-y)
      box(color,x+4,y-2,w-9)
    }
    for(let j=y+3;j<bay-3;j+=3){
      if(!kind&&r()>.37)box(color+(r()>.3?'df':'69'),x+1,j,w-3)
      else for(let i=x+3;i<x+w-2;i+=3)if(r()>.4)box(color+(r()>.3?'bd':'69'),i,j,2)
    }
  }
  for(const [x,y,w,col] of [[72,96,8,'#ffdd9c'],[113,95,6,'#73e8ff'],[137,89,10,'#ff80bc']]){
    box('#3c2467',x,y,w,5)
    box('#40215a',x-2,y+3,w+4,3)
    box(col,x,y,w)
    box(col,x-2,y+3,w+4)
    glow(col+'65',x+w/2,y+3,10,6)
  }
  for(const [x,y] of [[12,124],[39,122],[57,126],[97,123],[123,119],[129,125],[157,123]]){
    line('#21153f',x-2,bay,x,y+4,x+1,y)
    line('#21153f',x-1,bay,x+1,y+4,x+2,y)
    for(let j=0;j<4;j++){
      const side=j%2?1:-1
      const f=x+side*(j<2?4:6)
      line('#241440',x+1,y,f,y+(j<2?-3:0),f+side*2,y+(j<2?-2:3))
      line('#241440',x+1,y,f,y+(j<2?-2:1))
    }
  }
  for(let i=0;i<54;i++){
    const x=r()*202,w=3+Math.round(5*r()),h=Math.round(2+r()*8)
    box('#201d49',x,bay-h,w,h)
    box(i%3?'#ff655e':'#ffd77b',x+1,bay-h+1,w-1)
  }
  for(let i=0;i<186;i++){
    const x=Math.round(r()*W)
    const col=windows[i%windows.length]
    glow(col+'56',x,bay-2,6,4)
    box(col,x,bay-3,i%4===0?3:1)
  }
}

function sea({box,gradient,glow},r){
  box(gradient(bay,H,[[0,'#33275e'],[.12,'#43326d'],[.32,'#285493'],[.56,'#183660'],[1,'#0a1337']]),0,bay,W,H-bay)
  glow('#367dd3ad',mx,bay+14,71,86)
  glow('#a0fcff93',mx,bay,27,57)
  for(let i=0;i<1040;i++){
    const y=r()*87,x=r()*W
    box(['#150f3399','#33489ead','#3e83c18c','#112557cc'][i%4],x,bay+y,1+r()*(4+y*.16))
  }
  const streaks=[]
  for(const [x,width,col] of [[24,12,gold],[47,14,aqua],[72,13,'#ff9078'],[92,17,pink],[115,13,'#6ed6ff'],
    [140,14,'#ff5895'],[158,9,'#60f7d1'],[185,6,cream],[211,19,'#fe5983'],[230,16,'#ffb66d'],
    [mx,22,'#93f8ff'],[mx,12,cream],[388,14,pink],[434,12,'#6af4ff']]){
    const lunar=x===mx
    for(let i=0;i<(lunar?125:47);i++){
      const depth=Math.floor(r()**1.7*(lunar?64:53))
      const lean=(r()-.5)*(width+depth*.39)
      const length=Math.round(1+r()*(width*.4+.13*depth))
      const color=col+(lunar?(r()>.4?'ef':'9a'):depth<8?'cf':depth<24?'8a':'52')
      streaks.push([x+lean-length/2,bay+1+depth,length,color,r()*TAU,2+Math.floor(r()*4)])
    }
  }
  return streaks
}

function fairground({box,poly,line,glow,ring,oval},angle){
  const x=211,y=103,r=31
  glow('#ff6f9090',x,y,46)
  ring('#51316e',x,y,30)
  ring('#305585',x,y,27)
  ring('#d75998',x,y,26)
  ring('#703474',x,y,13)
  for(let i=0;i<18;i++){
    const theta=TAU*i/18+angle/3
    const dx=Math.cos(theta),dy=Math.sin(theta)
    line('#492b66',x,y,x+dx*r,y+dy*r)
    line('#ffbb73',x+dx*5,y+dy*5,x+dx*10,y+dy*10)
    const v=16+6*Math.cos(6*angle-i*TAU/6)
    box('#ffe4c4',x+dx*v,y+dy*v)
    const a=x+dx*29,b=y+dy*29
    line('#feadc4',a,b,x+Math.cos(theta+.175)*26,y+Math.sin(theta+.175)*26)
  }
  ring('#ffc584',x,y,29)
  ring('#ff548a',x,y,32)
  ring('#ffe5a6',x,y,31)
  for(let i=0;i<54;i++){
    const t=TAU*i/54+angle/3
    box(i%3?aqua:cream,x+Math.cos(t)*r,y+Math.sin(t)*r)
  }
  for(let i=0;i<18;i++){
    const theta=TAU*i/18+angle/3
    const px=Math.round(x+Math.cos(theta)*r),py=Math.round(y+Math.sin(theta)*r)
    const color=[aqua,'#ff496a','#ffd85c','#b285ff',aqua,'#ff416f'][i%6]
    glow(color+'85',px,py+1,5)
    box('#412452',px-2,py,5,5)
    box(color,px-2,py,5)
    box('#171333',px-1,py+1,3,2)
    box(cream,px-1,py+1)
    box(color,px-2,py+3,5)
  }
  for(const s of [-1,1]){
    poly('#331c45',x-1,y,x+1,y,x+15*s+2,y+37,x+15*s-2,y+37)
    line('#73e9ff',x,y,x+15*s,y+37)
    line('#612756',x+s*8,y+21,x-s*12,y+30)
  }
  glow('#fff5a1d0',x,y,9)
  oval('#ff5989',x,y,5)
  ring('#ffc166',x,y,5)
  ring('#fff3a4',x,y,3)
  oval(cream,x,y,1)

  for(let i=0;i<15;i++){
    const a=144+7*i
    box('#242046',a,142,2,7)
    line('#49316c',a+2,143,a+7,147)
    box('#ff6784',a,142,1,3)
    box('#26205a9a',a,150,3)
  }
  box('#231840',139,139,112,5)
  box('#ff3767',139,138,112,2)
  box('#ffd99b',140,138,110)
  for(let i=0;i<28;i++)box(i%2?gold:'#ff79bd',140+i*4,141,2)
  for(const [a,h,color] of [[151,8,'#fd527f'],[164,6,'#73ebf9'],[176,10,'#e94588'],[189,5,'#ffab4c'],[234,8,'#af56c9']]){
    box('#3a1c48',a,138-h,12,h)
    for(let j=0;j<3;j++)box('#ffc767',a+2+j*3,140-h,2,Math.max(1,h-4))
    poly(color,a-1,138-h,a+5,132-h,a+12,138-h)
    line('#ffe8ad',a+1,138-h,a+5,132-h,a+10,138-h)
    box(cream,a+5,130-h,1,3)
    box('#ff3874',a+6,130-h,3)
    glow(color+'8c',a+6,137-h,10,5)
  }
  for(let i=0;i<5;i++){
    const a=145+i*24
    box('#4d2155',a,130,1,8)
    for(let j=0;j<24;j++){
      const h=130+Math.round(4*Math.sin(j*Math.PI/24))
      box('#57285c',a+j,h)
      if(j%3===0)box(j%2?aqua:cream,a+j,h)
    }
  }
}

function boats({box,line,poly,glow},angle){
  for(const [x,y,s] of [[90,163,1],[257,153,.54]]){
    const base=y+Math.round(.68*Math.sin(4*angle+x))
    const h=base-30*s
    line('#292054',x,h,x,base-3)
    poly('#353667',x-1,h+2,x-13*s,base-6*s,x-1,base-7*s)
    poly('#69518c',x+1,h+8,x+1,base-7*s,x+11*s,base-7*s)
    line('#da93b9',x,h+3,x-13*s,base-6*s,x,base-7*s)
    line('#ffc6bf',x+1,h+7,x+11*s,base-7*s)
    box('#fd509c',x+1,h,4*s,1)
    poly('#161536',x-17*s,base-4*s,x+15*s,base-4*s,x+10*s,base,x-11*s,base)
    box('#ffad9d',x-16*s,base-4*s,31*s)
    box('#afebf7',x-9*s,base+1,13*s)
    glow('#ff976788',x-11*s,base-6*s,5)
    box(cream,x-11*s,base-6*s,2)
    for(let i=0;i<7;i++){
      const a=x-9*s+Math.sin(angle*4+i)*4*s
      box(i%3?'#261b4d':'#f889a4',a,base+2+i*2,s*(8-i))
    }
  }
}

function meteor({box,glow},t){
  for(const [start,x,y,dx] of [[2,247,9,-65],[11.6,372,7,-59],[19,196,6,46]]){
    const u=(t-start)/1.15
    if(u<0||u>1)continue
    const px=x+u*dx,py=y+u*33
    for(let i=0;i<37;i++){
      const v=(1-i/37)*Math.sin(u*Math.PI)
      const a=px-i*Math.sign(dx),b=py-i*.5
      if(v>.04&&Math.hypot(a-mx,b-my)>30)box(v>.72?cream:v>.4?'#99efffe8':v>.16?'#9ddaed95':'#9df8ff21',a,b)
    }
    if(u>.06&&u<.84&&Math.hypot(px-mx,py-my)>32)glow('#fff8cba6',px,py,4)
  }
}

export function harbor(){
  const art=layer(),r=random(19961109),stars=[]
  sky(art,r,stars)
  city(art,r)
  const streaks=sea(art,r)
  return function paintHarbor(screen,t){
    const {c,box,glow}=screen
    const angle=t*TAU/24
    c.drawImage(art.canvas,0,0)
    for(const [x,y,col,a] of stars){
      const v=Math.sin(4*angle+a)
      if(v>.64){
        glow(col+'60',x,y,4)
        box(col+'ab',x-1,y,3)
        box(col+'ab',x,y-1,1,3)
      }
      box(v>0?col:col+'83',x,y)
    }
    meteor(screen,t)
    for(const [x,y,len,col,a,f] of streaks){
      const v=a+angle*f
      const dx=Math.sin(v)*2
      if(Math.cos(v)+.8>0)box(col,x+dx,y,len*(.65+.35*Math.sin(v)))
    }
    fairground(screen,angle)
    boats(screen,angle)
  }
}
