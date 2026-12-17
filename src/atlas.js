import {radioIsland} from './island/state.js'
import {glyph} from './life/pixels.js'
import {places} from './places/index.js'
import {surface,paint,polygon} from './art.js'
import {clamp,XS,ZS,TAU,PI,parks,distance,district} from './world.js'
import {gold,cream,magenta,mint,ink,letters,label} from './letter.js'

const west=-720,north=-550
const land={heights:'#75567e',market:'#965872',downtown:'#635d90',midtown:'#816382',harbor:'#57537a',ocean:'#a56487'}
const mapIcons={store:'shop',diner:'food',arms:'pistol',wear:'shirt',arcade:'game',club:'radio',dealer:'car',shop:'gear',
  flat:'home',house:'home',villa:'home',bank:'bank',clinic:'meds',police:'star',pier:'fish',slip:'boat',relay:'radio'}
export function citySymbol(place){
  return place.symbol||mapIcons[place.id]||'pin'
}
export function mapSign(c,point,x,y,r,marked=false){
  const color=marked?gold:point.tint||(point.color?'#'+point.color.toString(16).padStart(6,'0'):mint)
  dot(c,x,y+1.5,r+2,ink)
  dot(c,x,y,r,color)
  glyph(c,citySymbol(point),x,y,1.39*r,ink,ink,color)
}
export function roadMap(solids) {
  const c=surface(2000,2200)
  c.scale(2,2)
  c.translate(-west,-north)
  paint(c,'#211837',west,north,1000,1100)
  const water=c.createLinearGradient(40,0,215,0)
  water.addColorStop(0,'#32bcbd')
  water.addColorStop(1,'#1c6590')
  paint(c,water,55,north,240,1100)
  for(let j=-500;j<505;j+=6)for(let x=62;x<270;x+=17)paint(c,'#a9fffc35',x+(j%4)*3,j,7,1)
  paint(c,'#8fe6cc',52,-405,5,812)
  paint(c,'#f6be73',15,-403,39,806)
  paint(c,'#ba7b71',10,-401,10,802)
  paint(c,'#6d526d',-592,-399,602,798)
  paint(c,'#e6a074',19,-11,100,22)
  paint(c,'#e6a074',58,-27,50,19)
  for(const x of XS)for(const z of ZS) {
    if(x===0||z===384)continue
    paint(c,'#583951',x+10,z+10,76,76)
    const color=land[district(x+48,z+48)]
    paint(c,color,x+13,z+13,70,70)
  }
  for(const p of parks)paint(c,['park','plaza'].includes(p.type)?'#499882':'#a67377',p.x-32,p.z-32,64,64)
  for(const b of solids) {
    if(b.w<4||b.d<4)continue
    paint(c,'#291e426b',b.x-b.w/2-1,b.z-b.d/2+1,b.w,b.d)
    paint(c,b.h>18?'#24163977':'#3b244b55',b.x-b.w/2,b.z-b.d/2,b.w,b.d-2)
    paint(c,'#ffe7d528',b.x-b.w/2,b.z-b.d/2,b.w,1.2)
  }
  for(const sz of [23,17]){
    const col=sz===23?'#2c213f':'#ffe4bb'
    for(const x of XS)paint(c,col,x-sz/2,-384-sz/2,sz,768+sz)
    for(const z of ZS)paint(c,col,-576-sz/2,z-sz/2,576+sz,sz)
  }
  for(const x of XS)paint(c,'#db9c86',x-.5,-384,1,768)
  for(const z of ZS)paint(c,'#db9c86',-576,z-.5,576,1)
  for(let j=-367;j<377;j+=12)paint(c,'#fff9df91',43+Math.sin(j*.034)*1.3,j,3.4,1.43)
  for(const side of [-1,1]){
    paint(c,'#ffe2a6',49,195+side*4,20,2)
    paint(c,'#ffe2a6',64,195+side*4,2,6)
  }
  for(const [x,z] of [[177,-185],[183,-157],[161,-181],[190,-189]]){
    dot(c,x,z,6,'#a8f0c7')
    dot(c,x,z,4,'#ffcd86')
  }
  paint(c,'#ffd6a1',6,-4,105,8)
  for(const sz of [12,14]){
    for(const z of ZS)paint(c,sz===14?'#ffbc70':'#ffa264',-583,z-sz/2,9,sz)
  }
  return c.canvas
}

export function dot(c,x,y,r,fill,edge,width=2){
  c.beginPath()
  c.arc(x,y,r,0,TAU)
  c.fillStyle=fill
  c.fill()
  if(edge){
    c.lineWidth=width
    c.strokeStyle=edge
    c.stroke()
  }
}
export function playerArrow(c,x,y,turn,size){
  c.save()
  c.translate(x,y)
  c.rotate(turn)
  c.scale(size,size)
  polygon(c,ink,[[0,-16],[-13,13],[0,8],[13,13]])
  polygon(c,cream,[[0,-12],[-10,10],[0,6],[10,10]])
  polygon(c,magenta,[[0,-6],[-5,6],[0,4],[5,6]])
  c.restore()
}
export function icon(c,kind,x,y,k=1) {
  c.save()
  c.translate(Math.round(x),Math.round(y))
  c.scale(k,k)
  if(kind==='tape'){
    c.rotate(-.17)
    paint(c,ink,-9,-6,18,13)
    paint(c,magenta,-7,-5,14,10)
    paint(c,cream,-6,-4,12,5)
    paint(c,ink,-5,-3,3,3)
    paint(c,ink,2,-3,3,3)
    paint(c,ink,-4,3,8,2)
  }else if(kind==='cop') {
    dot(c,0,0,6,ink)
    paint(c,'#ff354b',-4,-3,4,6)
    paint(c,'#61ccff',0,-3,4,6)
  }else if(kind==='car'){
    paint(c,ink,-9,-3,18,10)
    paint(c,ink,-6,-6,12,3)
    paint(c,mint,-7,-1,14,5)
    paint(c,mint,-4,-4,8,4)
    paint(c,'#195570',-3,-3,6,2)
    paint(c,cream,-6,0,3,2)
    paint(c,cream,3,0,3,2)
  }else if(kind==='flag'){
    paint(c,ink,-7,-8,3,17)
    paint(c,ink,-5,-8,14,11)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2===0)paint(c,cream,-4+i*3,-7+3*j,3,3)
  }else{
    c.rotate(PI/4)
    paint(c,ink,-7,-7,14,14)
    paint(c,gold,-5,-5,10,10)
    paint(c,ink,-2,-2,4,4)
  }
  c.restore()
}
export function mapLayer(c,atlas,game,rect,scale,center,turn,radar=false,options={}) {
  const {p,time,traffic,objective,waypoint}=game
  const {x,y,w,h}=rect
  const a=Math.cos(turn),b=Math.sin(turn)
  function project(pt) {
    const dx=(pt.x-center.x)*scale,dz=(pt.z-center.z)*scale
    return [x+(a*dx+b*dz),y+(a*dz-b*dx)]
  }
  c.save()
  c.translate(x,y)
  c.rotate(-turn)
  c.scale(scale,scale)
  c.translate(-center.x,-center.z)
  c.imageSmoothingEnabled=true
  c.drawImage(atlas,west,north,1000,1100)
  if(game.career.save.island?.seen){
    const {x:sx,z:sz,r}=radioIsland
    dot(c,sx,sz,r+4,'#69cecc','#56aecc')
    dot(c,sx,sz,r,'#f2bc84','#4dbed0')
    dot(c,sx,sz,r-6,'#68a274','#f2bc84')
    paint(c,'#d5b495',sx-27,sz-15,17,3)
    paint(c,'#7d5569',sx-4,sz-6,8,5)
    if(radar)glyph(c,'radio',sx,sz,8,mint,cream,ink,true)
  }
  const path=options.path||game.route
  if(path?.length){
    const draw=(size,color)=>{
      c.beginPath()
      c.moveTo(p.x,p.z)
      for(const pt of path)c.lineTo(pt.x,pt.z)
      c.lineWidth=size/scale
      c.lineJoin='round'
      c.strokeStyle=color
      c.stroke()
    }
    draw(6,ink)
    draw(3.4,options.digital?'#d2ff69':'#ffcd3f')
  }
  c.restore()
  if(options.base)return
  const inside=(u,v)=>!radar||Math.hypot(u-x,v-y)<w/2+10
  if(radar)for(const place of places){
    const [u,v]=project(place)
    if(Math.hypot(u-x,v-y)<w/2-3&&Math.hypot(u-x,v-y)>13.5&&distance(place,objective||waypoint||p)>5)mapSign(c,place,u,v,8.65)
  }
  for(const item of game.tapes||[]){
    const [u,v]=project(item)
    if(inside(u,v))icon(c,'tape',u,v,radar?.86:1)
  }
  if(!radar||!objective)for(const job of game.jobs||[]){
    const [u,v]=project(job.start)
    if(inside(u,v))icon(c,'flag',u,v,radar?.9:1.15)
  }
  for(const car of traffic.cars){
    if(car.active&&car.kind==='patrol'){
      const [u,v]=project(car)
      if(inside(u,v))icon(c,'cop',u,v,1+Math.sin(time*11)*.15)
    }
  }
  if(p.onFoot){
    const [u,v]=project(game.lastRide?.active?game.lastRide:game.owned)
    if(inside(u,v))icon(c,'car',u,v,1)
  }
  if(game.life){
    for(const npc of game.life.people||[]){
      if(npc.role==='civilian'||!npc.hp)continue
      const [u,v]=project(npc)
      if(inside(u,v))dot(c,u,v,npc.alerted?5:3,npc.role==='gang'?magenta:'#50adff',ink,1.8)
    }
    for(const pt of [game.life.response?.helicopter,game.life.response?.roadblock,game.life.events?.current]){
      if(!pt)continue
      const [u,v]=project(pt)
      if(inside(u,v))dot(c,u,v,7,pt===game.life.events?.current?mint:magenta,cream,2)
    }
  }
  const ghost=game.career?.active?.trial?.ghost
  if(ghost){
    const [u,v]=project(ghost)
    if(inside(u,v))dot(c,u,v,6,mint,ink,2)
  }
  const goal=objective||waypoint
  if(goal){
    const [u,v]=project(goal)
    const n=radar?Math.min(1,(w/2-9)/Math.hypot(u-x,v-y)):1
    const cx=x+(u-x)*n,cy=y+(v-y)*n
    dot(c,cx,cy,11+2*Math.sin(time*5),'#ffde374a',cream,1)
    icon(c,'target',cx,cy,1.1)
  }
  if(!options.digital)playerArrow(c,...project(p),p.yaw-turn,radar?1:1.19)
}
export function radar(c,atlas,game,x,y,r,heading) {
  dot(c,x,y+3,r+6,ink)
  dot(c,x,y,r+2,cream,ink,5)
  dot(c,x,y,r,ink)
  c.save()
  c.beginPath()
  c.arc(x,y,r-3,0,TAU)
  c.clip()
  const center={x:game.p.x,z:game.p.z}
  const scale=(r-3)/(game.p.onFoot?65:93+clamp(Math.abs(game.p.speed)/52)*33)
  mapLayer(c,atlas,game,{x,y,w:2*r,h:2*r},scale,center,heading,true)
  c.restore()
  const u=x-Math.sin(heading)*r,v=y-Math.cos(heading)*r
  dot(c,u,v,11,ink)
  letters(c,'N',u,v-5,1.5,cream,{align:'center'})
}
