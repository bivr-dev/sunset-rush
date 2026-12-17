import {XS,ZS,TAU,parks,clamp,location as zone} from '../../world.js'
import {surface} from '../../art.js'
import {mapLayer} from '../../atlas.js'
import {stroke,path,copy,glow,aqua,snow,shadow} from './draw.js'

const suburbs={'Ocean Drive':'오션 드라이브','Port Indigo':'인디고 항','Coral Heights':'코럴 하이츠',
  'Downtown':'다운타운','Midtown':'미드타운','Las Palmas':'라스 팔마스',
  'Starlight Pier':'스타라이트 부두','Sunset Beach':'선셋 비치'}

function atlasFor(solids){
  const c=surface(1600,1760)
  c.scale(1.6,1.6)
  c.translate(720,550)
  function box(x,z,w,d,color,edge){
    c.fillStyle=color
    c.fillRect(x,z,w,d)
    if(edge){c.strokeStyle=edge;c.lineWidth=.82;c.strokeRect(x,z,w,d)}
  }
  box(-720,-550,1000,1100,'#08131f')
  box(48,-550,232,1100,'#0a344d')
  c.save()
  c.beginPath()
  c.rect(49,-550,232,1100)
  c.clip()
  for(let z=-750;z<=620;z+=9)stroke(c,'#0e4359',.8,[50,z],[280,z+133])
  c.restore()
  box(12,-402,41,803,'#233744','#3e6473')
  box(17,-11,99,22,'#28405d','#57bdda')
  box(58,-28,51,21,'#2a4d63','#496983')
  box(-593,-401,606,802,'#102437')
  for(const lot of parks)box(lot.x-33,lot.z-33,66,66,'#104044','#246960')
  for(const building of solids){
    const {x,z,w,d,h}=building
    if(w<3.5||d<3.5)continue
    box(x-w/2,z-d/2,w,d,h>20?'#244460':'#193448','#34627c')
  }
  for(const [size,col] of [[21,'#437087'],[18,'#182b42'],[14,'#38586b'],[1.1,'#75a8b8']]){
    for(const x of XS)box(x-size/2,-384-size/2,size,768+size,col)
    for(const z of ZS)box(-576-size/2,z-size/2,576+size,size,col)
  }
  box(24,-4,85,8,'#4d7990')
  for(const s of [-1,1])box(49,195+s*4,20,2,'#58a9b6')
  for(const [x,z] of [[177,-185],[183,-157],[161,-181],[190,-189]])box(x-5,z-5,10,10,'#338087')
  return c.canvas
}
function rim(c,r,from,to,col,width){
  c.beginPath()
  c.arc(0,0,r,from,to)
  c.strokeStyle=col
  c.lineWidth=width
  c.stroke()
}

export function createMap(solids){
  const atlas=atlasFor(solids)
  return (c,game,x,y,r,heading)=>{
    const {p,traffic}=game
    const scale=(r-3)/(p.onFoot?65:93+clamp(Math.abs(p.speed)/52)*33)
    c.save()
    c.translate(x,y)
    const heat=traffic.heat?Math.sin(game.time*6)>0?'#ff465b':'#5ca1ff':aqua
    glow(c,'#020717dd',6)
    c.fillStyle=shadow
    c.beginPath()
    c.arc(0,0,r+6,0,TAU)
    c.fill()
    c.shadowBlur=0
    c.save()
    c.beginPath()
    c.arc(0,0,r-3,0,TAU)
    c.clip()
    mapLayer(c,atlas,game,{x:0,y:0,w:r*2,h:r*2},scale,p,heading,true,{digital:true})
    const glowCone=c.createLinearGradient(0,1,0,-r*.9)
    glowCone.addColorStop(0,'#5dfbfe59')
    glowCone.addColorStop(1,'#5dfbfe00')
    path(c,[[0,0],[-.52*r,-r],[.52*r,-r]],glowCone)
    const fall=c.createRadialGradient(0,0,r*.62,0,0,r)
    fall.addColorStop(0,'#03122100');fall.addColorStop(1,'#00172b70')
    c.fillStyle=fall
    c.fillRect(-r,-r,r*2,r*2)
    c.save()
    c.rotate(p.yaw-heading)
    glow(c,'#45f6ff99',5)
    path(c,[[0,-15],[-10.5,11],[0,6],[10.5,11]],'#8afbff','#061729',2.5)
    path(c,[[0,-9],[-4,5],[0,3],[4,5]],snow)
    c.restore()
    c.restore()
    rim(c,r-2,0,TAU,'#75d6eb95',1)
    rim(c,r+4,0,TAU,'#70d8e457',1)
    for(let i=0;i<60;i++){
      const a=i*TAU/60-heading
      rim(c,r+1,a-.006,a+.006,i%5?'#7ebccd83':'#f1f9fa',i%5?2:4)
    }
    for(const a of [-.98,-.22,.69,1.67,2.7,3.45]){
      rim(c,r+6,a,a+.34,heat,2.28)
    }
    c.save()
    c.rotate(-heading)
    c.translate(0,-r)
    c.rotate(heading)
    path(c,[[-11,0],[0,-13],[11,0],[0,13]],'#0c1c2e',heat,1.4)
    copy(c,'N',0,1,13,snow,'center',800)
    c.restore()
    const district=zone(p.x,p.z)
    glow(c,'#030817',4)
    copy(c,suburbs[district]||district,0,r+32,18.4,snow,'center',780,2*r+35)
    c.restore()
  }
}
