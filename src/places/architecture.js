import {chalk,night,ink,sun,pink,ice,metal,rect,gradient,fade,type,sign,circle,rgba} from './studio.js'
import {random} from '../world.js'

const colors={
  store: [0xd9c3b4,0x7eabb7,0xffd1a0,0x4d6991],
  diner: [0x916283,0xffccae,0xf89883,0xba4060],
  arms: [0x614851,0x594454,0x80503f,0x4b3643],
  wear: [0xcb9198,0xbd8391,0xffb9ca,0x855d9a],
  arcade:[0x28234e,0x2a2353,0x503277,0x17182f],
  club: [0x28204e,0x211a48,0x69236b,0x160e2d],
  flat: [0xa95f56,0xc17660,0xe89678,0xb75c60],
  house: [0xc38063,0xdb9579,0x76abb8,0x3e7389],
  villa: [0xd6bbb4,0xd4afb2,0xffe8c2,0xb77956],
  dealer:[0x6c6c94,0x776f8b,0x8aacbf,0x282343],
  shop: [0x6e5a6e,0x65596b,0xb58779,0x3a4259],
  bank: [0xc8b4aa,0xceb3a6,0x91c3b8,0x384159],
  clinic:[0xb3d4d2,0xb8d4d8,0xafe0e0,0x6baac4],
  police:[0x7f8ba1,0x818697,0x8298b1,0x343e67]
}
export const homes=['flat','house','villa']
const skyline=['house','flat','villa','clinic','bank','diner','wear','dealer']

function cityThroughGlass(s,save,w,h){
  const hour=(save.clock??1080)/60
  const late=hour<5||hour>19
  const gold=hour>16||hour<8
  const sky=late?0x1c174f:gold?0xd85b93:0x47ade1
  const horizon=late?0x7b55a5:gold?0xffd379:0xc1f6fd
  const bay=late?0x211d57:gold?0x75467f:0x2475a9
  const moon=late?0xfbfffd:0xfff8a3
  return s.canvas(w,h,(c)=>{
    const r=random(7213)
    const sea=Math.floor(h*.55)
    const xSun=Math.floor(w*.705)
    gradient(c,w,sea+1,sky,horizon)
    fade(c,xSun,h*.28,h*.72,h*.72,moon,.64)
    circle(c,xSun,h*.27,h*.165,moon)
    for(let i=0;i<50;i++)rect(c,Math.floor(w*r()),Math.floor(r()*sea*.65),r()*45,1,rgba(moon,.26))
    if(late)for(let i=0;i<w*.3;i++)rect(c,Math.floor(w*r()),Math.floor(sea*r()*.72),1,1,moon)
    const drops=[]
    for(let x=0;x<w;){
      const bw=4+Math.floor(r()*9)
      const bh=4+Math.floor((r()*.32+.04)*h*(.58+.42*Math.cos(8.35*x/w+3.64)))
      rect(c,x,sea-bh,bw,bh,bay)
      for(let v=sea-bh+2;v<sea;v+=3)for(let u=x+1;u<x+bw-1;u+=3)
        if(r()>.54){
          const col=r()>.45?moon:0xff6592
          rect(c,u,v,2,1,col)
          drops.push([u,col])
        }
      if(bh>15&&r()<.38){
        rect(c,x+2,sea-bh-6,1,6,bay)
        rect(c,x+2,sea-bh-7,1,1,pink)
      }
      x+=bw+(r()<.4?1:0)
    }
    rect(c,0,sea,w,h-sea,bay)
    for(const [x,col] of drops)for(let i=0;i<3;i++)
      rect(c,x+Math.floor(r()*5)-2,sea+Math.floor(r()*(h-sea)*.73),1+Math.floor(r()*6),1,rgba(col,.4))
    for(let i=0;i<380;i++){
      const x=Math.floor(w*r()),y=sea+Math.floor(r()*(h-sea))
      rect(c,x,y,Math.floor(2+r()*8),1,rgba(Math.abs(x-xSun)<r()*h*.3?moon:horizon,r()*.68))
    }
    for(const edge of [1,-1]){
      c.save()
      c.translate(edge<0?w:0,0)
      c.scale(edge,1)
      const x=w*(edge<0?.088:.165)
      const y=h*(edge<0?.47:.27)
      const pine=late?0x17143c:gold?0x483157:0x236570
      for(let j=y;j<h;j++)rect(c,x+(j-y)*.19,j,3+(j-y)*.02,1,pine)
      for(let i=0;i<10;i++){
        const dx=14+r()*26, dy=6+r()*21
        for(let j=0;j<dx;j++){
          const t=j/dx,b=dy*(i%3===2?1.32:.75)
          const u=x+(i%2?1:-1)*j,v=y-b*(1-(t-1)**2)+t*t*31
          rect(c,u,v,2,2+4*(1-t),pine)
          if(j%3===0)rect(c,u,v,1,3+r()*6,pine)
        }
      }
      c.restore()
    }
    c.fillStyle='#fff6fb14'
    c.transform(1,0,-.58,1,0,0)
    for(let x=38;x<w+80;x+=92){
      c.fillRect(x,0,16,h)
      c.fillRect(x+20,0,4,h)
    }
    c.resetTransform()
    if(save.rain){
      rect(c,0,0,w,h,'#23125144')
      for(let i=0;i<w*.3;i++)rect(c,w*r(),h*r(),1,r()*9,rgba(chalk,.35))
    }
  })
}

function rug(s,room) {
  const {id}=room.place
  const color=room.theme.accent??room.place.color
  const [l,d]=room.theme.colors??colors[id]
  const wood=['flat','house','wear'].includes(id)
  const dance=id==='club'||id==='arcade'
  const h=384,w=Math.floor(h*room.place.width/(room.bounds.south-room.bounds.north))
  const back=room.bounds.north
  const scale=h/(room.bounds.south-back)
  return s.canvas(w,h,c=>{
    const r=s.rnd
    const grid=wood?82:id==='shop'||id==='dealer'?52:dance?29:23
    const tall=wood?12:grid
    rect(c,0,0,w,h,night)
    for(let v=0;v<h;v+=tall){
      const shift=wood?-Math.round(r()*grid):0
      for(let u=shift;u<w;u+=grid){
        rect(c,u,v,grid,tall,(Math.round(u/grid+v/tall)%2?d:l))
        rect(c,u,v,grid,tall,rgba(ink,r()*.085))
        rect(c,u,v,grid,1,rgba(ink,.19))
        rect(c,u,v,1,tall,rgba(ink,.19))
        rect(c,u+1,v+1,grid-1,1,rgba(chalk,.12))
        for(let j=0;j<4;j++)rect(c,Math.floor(u+3+r()*grid*.66),Math.floor(v+1+r()*(tall-2)),Math.floor(r()*(wood?18:6)),1,rgba(r()>.45?ink:chalk,.12))
        if(id==='arcade'){
          const col=[ice,pink,sun][Math.floor(r()*3)]
          rect(c,u+2,v+2,3,1,col)
          rect(c,u+2,v+2,1,3,col)
          for(let j=2;j<7;j++)rect(c,u+9+j,v+15-j,1,2,col)
        }
      }
    }
    if(id==='dealer'||id==='shop'){
      for(const side of [-1,1]){
        const left=w/2+side*2.45*scale
        rect(c,left,0,4,h,sun)
        rect(c,left+side*7,0,2,h,sun)
      }
    }
    for(const [i,x] of [.19,.47,.82].entries()){
      const tone=i===1?color:(dance?0x7642ff:0xffde98)
      fade(c,w*x,63,w*.24,h*.56,tone,.45)
      fade(c,w*x,152,w*.12,h*.66,tone,.32)
    }
    for(const u of [0,w])fade(c,u,h/2,scale*2.2,h*1.3,ink,.62)
    fade(c,w/2,0,w,scale,ink,.63)
    for(const o of room.fixtures){
      const x=w*.5+(o.x-o.w/2)*scale,z=(o.z-o.d/2-back)*scale
      for(const [wide,dy,al] of [[15,6,.14],[7,3,.19],[2,1,.29]]){
        c.save()
        c.fillStyle=rgba(0x190e31,al)
        c.beginPath()
        c.roundRect(x-wide,z-wide+dy,o.w*scale+2*wide,o.d*scale+2*wide,wide)
        c.fill()
        c.restore()
      }
    }
    const x=w*.5
    rect(c,x-53,h-55,106,55,ink)
    rect(c,x-51,h-53,102,51,color)
    rect(c,x-49,h-51,98,47,night)
    type(c,'EXIT',x,h-18,1,chalk)
    for(let i=-1;i<=1;i+=2)for(let j=0;j<10;j++)rect(c,x+i*(19+j),h-12-j,3,3,color)
  })
}

function walls(s,room,save){
  const {id,width:w,brand}=room.place
  const color=room.theme.accent??room.place.color
  const {box,panel,glow}=s
  const [, ,base,trim]=room.theme.colors??colors[id]
  const z=room.bounds.north
  const isHome=homes.includes(id)
  const artDeco=['bank','villa','dealer','clinic'].includes(id)
  box(0,0,z-.1,w+.3,6.6,.2,base)
  box(0,0,z+.035,w,1.17,.089,trim)
  if(isHome){
    // The wide furnishing preview sees above the picture windows.
    box(0,6.6,z-.1,w+.3,5.1,.2,base)
    box(0,4.97,z+1.39,w,.16,2.78,trim)
  }
  for(const sd of [-1,1]){
    box(sd*w/2,0,1,.19,6.6,13.18,base)
    if(isHome)box(sd*w/2,6.6,1,.19,5.1,13.18,base)
    box(sd*(w/2-.08),0,1,.12,1.25,13,trim)
    box(sd*(w/2-.111),1.18,1,.15,.11,13,color)
    box(sd*(w/2-.146),.03,1,.13,.18,13,ink)
    box(sd*(w/2-.106),3.73,1,.12,.28,13,trim)
    box(sd*(w/2-.138),3.69,1,.09,.07,13,color)
    for(const pz of [-3.75,.15,3.7]){
      box(sd*(w/2-.15),0,pz,.23,5.4,.31,trim)
      box(sd*(w/2-.27),2.18,pz,.11,1.36,.16,night)
      box(sd*(w/2-.35),2.28,pz,.14,1.16,.09,artDeco?sun:color)
      glow(sd*(w/2-.44),2.91,pz,color,1.7,1.88)
    }
  }
  box(0,.03,z+.08,w,.19,.09,ink)
  box(0,1.13,z+.08,w,.12,.18,color)
  const glass=skyline.includes(id)
  if(glass){
    panel(cityThroughGlass(s,save,540,120),0,1.19,z+.067,w-.43,2.95)
    for(let i=-3;i<=3;i++)box(w/7*i,1.18,z+.11,.101,3.12,.1,ink)
    for(const y of [1.16,3.55,4.14])box(0,y,z+.11,w,.072,.155,night)
    if(isHome)for(const sd of [-1,1]){
      for(let j=0;j<7;j++)box(sd*(w/2-.29-.101*j),.32,z+.18+.038*(j%2),.115,3.93,.17,j%2?trim:base)
    }
  }else{
    for(let i=-Math.floor(w*1.4);i<=Math.floor(w*1.4);i++)
      box(i*.344,1.22,z+.03,.019,2.68,.069,trim)
  }
  for(const y of [3.96,4.23,4.32])box(0,y,z+.18,w,y===3.96?.25:.074,.31,y===3.96?trim:color)
  box(0,4.48,z+1.42,w,.45,2.84,night)
  box(0,4.46,z+2.8,w,.06,.09,trim)
  for(const sd of [-1,1])box(sd*w*.29,4.443,z+2.84,w*.26,.046,.121,chalk)
  if(!isHome){
    const height=id==='club'?1.29:1.1
    const size=id==='store'||id==='arms'?3.72:4.56
    box(0,2.57,z+.23,size,height,.335,ink)
    panel(sign(s,brand,color),0,2.59,z+.415,size-.08,height-.04)
    glow(0,3.17,z+.55,color,6.3,.59)
    for(const sd of [-1,1])box(sd*2.39,1.25,z+.18,.061,2.68,.23,color)
  }
}

export function buildShell(s,room,save){
  const {south,north}=room.bounds
  const {width}=room.place
  const color=room.theme.accent??room.place.color
  s.floor(rug(s,room),0,0,(south+north)/2,width,south-north)
  const apron=s.canvas(384,96,(c,w,h)=>{
    gradient(c,w,h,0x3c3252,0x18142c)
    for(let y=2;y<h;y+=16){
      for(let x=0;x<w;x+=28)rect(c,x+(y%3)*7,y,1,16,ink)
      rect(c,0,y,w,1,ink)
    }
    fade(c,w*.5,3,42,54,color,.51)
    for(const x of [0,w])fade(c,x,0,w*.47,84,ink,.94)
  })
  s.floor(apron,0,0,south+1.5,width,3)
  for(const sd of [-1,1]){
    const w=width/2-1.31
    const px=sd*(w*.5+1.31)
    s.box(px,.02,south+.11,w,.12,.21,ink)
    s.box(px,.14,south+.11,w,.012,.038,color)
  }
  s.box(0,0,south+.084,2.62,.013,.156,metal)
  walls(s,room,save)
}
