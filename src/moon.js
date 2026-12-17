import * as T from 'three'
import {surface,texture,paint} from './art.js'
import {TAU,random,clamp} from './world.js'

const w=2560, horizon=w/4, moonX=w*.537, moonY=horizon-80, radius=43
const haze='#443775'

function glow(c,x,y,rx,ry,color){
  c.save()
  c.translate(x,y)
  c.scale(rx,ry)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color)
  g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=g
  c.fillRect(-1,-1,2,2)
  c.restore()
}

function sky(c){
  const tone=c.createLinearGradient(0,0,0,horizon)
  for(const [stop,color] of [
    [0,'#060821'],[.48,'#0c1136'],[.68,'#111c54'],[.78,'#1e2873'],
    [.87,'#45338e'],[.94,'#7f479d'],[.973,'#b5619e'],[1,'#ed849c']
  ])tone.addColorStop(stop,color)
  paint(c,tone,0,0,w,horizon)
  for(const x of [226,415,731,1148,1292,2421]){
    glow(c,x,632,112,61,'#ff996a55')
    glow(c,x,638,92,39,'#ffa97537')
  }
  const r=random(9261)
  const band=x=>horizon-272*Math.sin((x-385)/w*TAU)-6*Math.sin(x*.028)
  for(let x=330;x<1740;x+=4){
    const y=band(x),dy=16*Math.sin(.019*x)
    glow(c,x,y+dy,9+r()*35,19+r()*46,'#825bca18')
    glow(c,x,y-8-dy,5+r()*28,9+r()*30,'#94acfe22')
    if(r()<.4)glow(c,x,y+dy,12+r()*18,10+r()*23,'#ec8fe321')
  }
  for(let i=0;i<18200;i++){
    const x=370+r()*1320
    const offset=(r()+r()+r()-1.5)*52
    const y=band(x)+offset+9*Math.sin(x*.051)
    if(r()>.6&&Math.abs(offset)<8)continue
    paint(c,i%6?'#acbfff25':'#ffbaee59',x,y,r()>.94?2:1,1)
  }
  for(let i=0;i<4750;i++){
    const x=4+r()*(w-8),y=12+r()*(horizon-41)
    if(y>horizon-86&&r()>.35)continue
    const a=r(),tone=a<.25?'#f7d9ff':a<.64?'#accbff':a<.88?'#ffc99b':'#83fff3'
    const size=r()
    if(size>.97){
      const k=size>.995?3:1
      glow(c,x,y,k*2+3,k*2+3,tone+'50')
      paint(c,tone+'87',x-k,y,2*k+1,1)
      paint(c,tone+'93',x,y-k,1,2*k+1)
      paint(c,'#fff6e8',x,y,1,1)
    }else paint(c,tone+(size>.87?'de':size>.58?'96':size>.24?'5a':'2e'),x,y,1,1)
  }
}

function moon(c){
  const r=random(1767),cx=Math.round(moonX),cy=moonY
  glow(c,cx,cy,187,169,'#68a5ff85')
  glow(c,cx,cy,118,115,'#57ddffc9')
  glow(c,cx,cy,82,82,'#afffffff')
  glow(c,cx,cy,58,58,'#e7fffff9')
  const R=radius
  const lunar=surface(2*R+1),img=lunar.createImageData(2*R+1,2*R+1)
  const maria=[
    [-26,-5,13,16],[-23,5,10,14],[-30,14,6,8],[-17,-24,11,10],[-10,-18,14,11],
    [-3,-28,7,7],[10,-28,8,5],[11,-15,9,9],[20,-2,8,10],[33,-12,5,7],
    [29,8,7,9],[14,5,6,7],[24,17,5,6],[-1,8,3,4],[-9,9,5,5],[-10,14,3,4],
    [-29,-22,6,5],[-19,23,6,3],[-4,-5,3,4],[26,1,4,4],[34,15,2,4]
  ]
  const colors=[0x81a4d9,0x97bde6,0xadd8f4,0xcff2ff,0xe8fbff,0xfffff0]
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){
    const d=Math.sqrt(x*x+y*y)
    if(d>R+.2)continue
    const u=x+1.4*Math.sin(y*.7)+Math.cos(x*.43+y*.71)+(r()-.5)*2.5
    const v=y+1.6*Math.cos(x*.87)+Math.sin(y*.39-x*.55)+(r()-.5)*2.5
    let sea=0
    for(const [a,b,s,t] of maria)sea=Math.max(sea,clamp((1-((u-a)/s)**2-((v-b)/t)**2)*2.6))
    let value=4.89-(y+.52*x)/41-2.28*sea+(r()-.5)*.70
    if(d>R-1.1)value=5
    else if(d>R-3)value+=.47
    const color=colors[clamp(Math.floor(value),0,colors.length-1)]
    img.data.set([color>>16,color>>8&255,color&255,255],((y+R)*(2*R+1)+x+R)*4)
  }
  lunar.putImageData(img,0,0)
  for(const [x,y,size] of [[-7,23,4],[-19,-5,3],[6,-18,3],[28,11,2],[-28,14,2],[21,-17,2],[13,21,2],[1,5,2],[-21,-19,1],[-6,-26,2]]){
    const a=x+R,b=y+R
    for(let i=0;i<9;i++){
      const angle=TAU*i/9+r()*.4,length=size*(1+r()*3)
      for(let j=1;j<length;j++)paint(lunar,'#ffffe770',a+j*Math.cos(angle),b+j*Math.sin(angle),1,1)
    }
    paint(lunar,'#ffffff',a-size,b,size*2+1,1)
    paint(lunar,'#ffffff',a,b-size,1,size*2+1)
    if(size>1)paint(lunar,'#a9d6eb',a-1,b-1,2,1)
  }
  c.drawImage(lunar.canvas,cx-R,cy-R)
}

function clouds(c){
  const r=random(55607)
  const banks=[
    [48,513,152,16],[146,523,126,6],[257,561,154,13],[275,471,224,8],
    [402,573,88,6],[490,545,152,21],[581,552,181,9],[587,506,75,5],
    [756,475,173,19],[779,482,217,5],[903,554,153,20],[974,562,214,9],
    [1065,522,161,17],[1154,533,151,11],[1261,503,73,4],[1217,591,126,6],
    [1394,586,117,7],[1434,556,95,7],[1492,568,193,17],[1586,575,168,7],
    [1551,477,198,12],[1621,490,101,5],[1680,603,213,11],[1764,546,137,12],
    [1894,575,151,18],[1953,588,132,9],[2098,499,237,13],[2091,559,89,6],
    [2150,576,167,19],[2224,585,220,7],[2373,515,156,16],[2443,523,85,4]
  ]
  for(const [x,y,width,height] of banks){
    const lit=x<moonX+125&&x+width>moonX-125
    const [base,rim,accent,shade]=lit
      ?['#5061ad','#80bfff','#cfecff','#3b448c']
      :y<515?['#332977','#5955a4','#8f89de','#272166']
      :y<566?['#483188','#8159b4','#ba86d6','#352471']
      :['#673b8c','#ac61a5','#f78fae','#4c337b']
    const puffs=[]
    for(let i=0;i<20;i++){
      const u=.05+r()*.9
      puffs.push([u,r()*.18+.036,(.26+r()*.81)*Math.sin(Math.PI*u)**.8])
    }
    c.globalAlpha=lit?.73:.82
    for(let i=0;i<width;i++){
      const u=i/width
      let size=0
      for(const [middle,span,h] of puffs){
        const d=(u-middle)/span
        if(Math.abs(d)<1)size=Math.max(size,h*Math.sqrt(1-d*d))
      }
      const section=Math.round(height*size*Math.sin(Math.PI*u)**.62)
      if(section<1)continue
      const top=y-section+Math.round(.7*Math.sin(i*.17)+r()*.5)
      const bottom=y+Math.round(size*height*.23+Math.sin(i*.09)*.69)
      const edge=section>10?2:1
      paint(c,base,x+i,top,1,bottom-top+1)
      paint(c,rim,x+i,top,1,edge)
      if(size>.3&&Math.sin(i*.29)+.4*Math.sin(i*.15)>-.15)paint(c,accent,x+i,top,1,1)
      if(section>4)paint(c,shade,x+i,bottom-Math.round(section*.31),1,Math.round(section*.23)+1)
    }
    for(let i=0;i<width*.09;i++){
      const dx=r()*width*.96,dy=r()*height*.37
      paint(c,i%3?base:rim,x+dx,y+dy-1,1+r()*width*.18,1)
    }
    c.globalAlpha=1
  }
}

function mountains(c){
  const r=random(8521)
  for(let layer=0;layer<3;layer++){
    const face=['#925698','#633f85',haze][layer]
    const light=['#b064a1','#784d93','#584280'][layer]
    const phase=1.4*layer
    const elevation=x=>{
      const u=TAU*x/w
      const continent=clamp(.96+2.1*Math.cos(u-1.46))
      const ridge=27+11*Math.sin(u*8+phase)+5*Math.sin(u*24+phase)+
        4*Math.sin(u*41+2*phase)+2.5*Math.sin(u*73+phase)+Math.sin(u*185)
      const islands=clamp((.5+Math.cos(9*u))*2)*clamp(.3-1.7*Math.cos(u-1.46))
      return Math.round((continent*ridge+islands*(6+Math.sin(u*48)*2+Math.sin(u*34)*3))*[1,.68,.36][layer])
    }
    for(let x=0;x<w;x++){
      const y=elevation(x)
      if(y<1)continue
      const side=Math.max(0,y-elevation(x-6))
      paint(c,face,x,horizon-y,1,y)
      if(side>0)paint(c,light,x,horizon-y,1,side*.8)
      if(layer===2&&y>3&&r()<.17)paint(c,r()<.4?'#f9acb1':'#b47ca7',x,horizon-Math.floor(y*r()*.74)-1,1,1)
    }
  }
}

function skyline(c){
  const r=random(17025)
  const groups=[
    [91,170,30],[241,92,27],[393,174,40],[578,135,24],[737,194,39],
    [923,103,32],[1124,211,37],[1272,86,29],[1328,67,23],[1456,63,14],[2451,172,30]
  ]
  const lights=['#ffa6a8','#ffe3ab','#83e4f9','#c69eea']
  for(const [center,span,peak] of groups){
    for(let pass=0;pass<2;pass++){
      let x=center-(span>>1)
      while(x<center+span/2){
        const scale=1-.7*Math.abs(x-center)/(span/2)
        const height=Math.round(3+peak*(.3+r()*.75)*scale*(pass?.61:1))
        const y=horizon-height
        const width=Math.floor(4+r()*(pass?10:7))
        const body=pass?'#34275d':r()>.48?'#573378':'#543a7c'
        const side=pass?'#423675':'#704884'
        const col=lights[Math.floor(r()*lights.length)]
        paint(c,body,x,y,width,height)
        paint(c,side,x+width-2,y,2,height)
        if(height>13&&r()>.49){
          paint(c,body,x+1,y-3,width-2,3)
          if(r()>.45)paint(c,col,x+1,y-3,width-2,1)
          if(height>18&&r()>.41){
            const mast=x+Math.floor(width*.5),top=y-4-Math.floor(r()*8)
            paint(c,body,mast,top,1,y-top)
            glow(c,mast,top,6,6,'#ff3856b0')
            paint(c,'#ff3767',mast-1,top,3,1)
            paint(c,'#ffdebd',mast,top,1,1)
          }
        }
        const strips=r()>.47
        for(let row=y+2;row<horizon-1;row+=3){
          if(strips){
            if(r()>.41)paint(c,col+(r()>.38?'cc':'7c'),x+1,row,width-3,1)
          }else for(let i=1;i<width-1;i+=2){
            if(r()>.46)paint(c,col+(r()>.46?'fa':'74'),x+i,row,1,1)
          }
        }
        x+=width-1+Math.floor(r()*3)
      }
    }
    for(let x=center-span/2;x<center+span/2;x+=2+r()*5){
      paint(c,lights[r()*4|0],x,horizon-2,1+r()*2,1)
    }
  }
}

function landmarks(c){
  const r=random(1307)
  for(const [x,y,accent] of [[398,591,'#ff9fc6'],[724,584,'#89e9ff'],[1144,597,'#ffc395']]){
    paint(c,'#3f3066',x-6,y+7,13,horizon-y-7)
    paint(c,'#563a7a',x-4,y+4,9,5)
    paint(c,'#42346d',x-2,y+1,5,6)
    paint(c,'#312457',x,y-10,1,15)
    for(let i=0;i<3;i++)paint(c,accent,x-i*2-2,y+i*3+1,5+i*4,1)
    for(let i=-5;i<=5;i+=2){
      if(Math.abs(i)===5)paint(c,accent+'a0',x+i,y+9,1,horizon-y-13)
      else for(let j=y+10;j<horizon-3;j+=3)if(r()>.41)paint(c,accent+'cc',x+i,j,1,1)
    }
    glow(c,x,y,16,9,accent+'60')
    glow(c,x,y-10,6,6,'#ff2657d0')
    paint(c,'#ffd2bb',x,y-10,1,1)
  }
  const road=632
  for(let i=0;i<22;i++){
    const y=road+Math.floor(i*.31)
    paint(c,haze,1755+i,y,1,horizon-y)
    paint(c,haze,1931-i,y,1,horizon-y)
  }
  for(let x=1755;x<1932;x++){
    const u=(x-1802)/84
    const lift=x<1802?(x-1755)/47:x>1886?(1932-x)/46:Math.abs(2*u-1)
    const rise=Math.round(2+15*lift**2)
    paint(c,'#42346c',x,road,1,2)
    paint(c,'#78528a',x,road-rise,1,1)
    if(x%5===2)paint(c,'#87598c',x,road-rise+1,1,rise-1)
    if(x%3===2)paint(c,'#ffb5a8',x,road-rise,1,1)
    if(x%5===0)paint(c,'#ffdfab',x,road,2,1)
    if(x%18===0)paint(c,'#52306f',x,road+2,2,horizon-road-2)
  }
  for(const x of [1802,1886]){
    paint(c,'#52316c',x-1,road-19,3,horizon-road+19)
    paint(c,'#9e6599',x+1,road-19,1,24)
    glow(c,x,road-19,6,6,'#ff315590')
    paint(c,'#ff4160',x-1,road-19,3,1)
    paint(c,'#ffe397',x,road-19,1,1)
  }
  paint(c,'#583c7e',2034,628,13,7)
  paint(c,'#a682b5',2043,618,4,13)
  paint(c,'#f7b4bd',2043,618,1,13)
  paint(c,'#7c3c79',2043,622,4,3)
  paint(c,'#563269',2042,615,6,4)
  paint(c,'#764178',2043,614,4,1)
  paint(c,'#593563',2044,613,2,1)
  paint(c,'#ffcfa8',2036,629,2,1)
  glow(c,2045,616,18,13,'#ffa495d0')
  glow(c,2045,616,8,6,'#ffe0b1d0')
  paint(c,'#ffda9888',2036,616,18,1)
  paint(c,'#fff7c0',2043,616,4,1)
}

export function moonPanorama(){
  const c=surface(w,w/2)
  sky(c)
  moon(c)
  clouds(c)
  mountains(c)
  skyline(c)
  landmarks(c)
  paint(c,haze,0,horizon,w,horizon)
  const map=texture(c,false)
  map.wrapS=T.RepeatWrapping
  return map
}
