import {PI,TAU,clamp,elevation} from '../world.js'
import {floorAt} from './trace.js'
import {particleBatch} from './batch.js'
import {modernEffects} from '../modern/action/link.js'

const ivory=0xfffeed,lemon=0xffeb69,amber=0xffa632,orange=0xff561d,red=0xe02f27
const gold=0xe99835,magenta=0xfb4679,steel=0x635673,coal=0x291f36
const smoke=[0x392539,0x59405b,0x553341,0x705569]
const fire=[ivory,lemon,amber,orange,red]
function flicker(seed){
  let n=Math.imul(seed^(seed>>>16),0x7feb352d)
  n=Math.imul(n^(n>>>15),0x846ca68b)
  return ((n^(n>>>16))>>>0)/4294967296
}
function near(p,e){
  const dx=p.x-e.x,dz=p.z-e.z
  return dx*dx+dz*dz<95*95
}

function muzzle(fx,e){
  const {x,y,z,yaw,age:t}=e
  const s=Math.sin(yaw),c=Math.cos(yaw)
  const k=e.gun==='silver'?1.73:e.gun==='shotgun'?1.45:e.gun==='smg'?.79:1
  const glow=1-t/(.079*k)
  const floor=elevation(x,z)
  if(glow>0){
    const size=k*(.53+.47*glow)
    const dx=x+s*.13,dz=z-c*.13
    fx.light(x,floor,z,amber,4*size)
    fx.box(dx,y,dz,ivory,.18*size,.2*size,.19*size,t*24)
    fx.line(x,y,z,x+s*size*.68,y,z-c*size*.68,lemon,.08*size)
    for(let i=0;i<5;i++){
      const angle=TAU*i/5+e.id
      const side=size*Math.cos(angle)*.24
      const up=size*Math.sin(angle)*.24
      fx.line(dx,y,dz,dx+side*c+s*.23,y+up,dz+side*s-c*.23,i%2?ivory:amber,.046*size)
    }
  }
  if(t<.42){
    const r=.095+t*.39
    fx.box(x+s*t,y+.43*t,z-c*t,0xc5b4bf,r,r*.74,r,t*5,true)
  }
  // A spent shell ejects towards the shooter's right, then bounces once.
  if(e.enemy)return
  const side=.16+t*1.58,forward=-.48+t*.21
  const h=y+1.68*t-7.6*t*t-floor
  fx.box(x+c*side+s*forward,floor+Math.max(.025,h,-.19*h-.82*h*h),z+s*side-c*forward,
    e.gun==='shotgun'?red:gold,.046,.106,.046,t*18,false,'case')
}

function sparks(fx,e,n,size,metal){
  const {x,y,z,age:t,id}=e
  const life=1-t/e.life
  for(let i=0;i<n;i++){
    const angle=i*2.4+id
    const radius=(.34+flicker(i+id)*.85)*size*t
    const vx=Math.sin(angle)*radius,vz=Math.cos(angle)*radius
    const py=y+radius*1.1*Math.sin(3.7*i)-5.21*t*t
    const hue=metal?(i%3===0?ivory:i%2?lemon:orange):(i%3===0?magenta:i%2?ivory:amber)
    fx.line(x+vx,py,z+vz,x+vx*.65,py+(y-py)*.27,z+vz*.65,hue,.045*life)
  }
}

function trail(fx,e){
  const {x,y,z,age:t,tip}=e
  const fade=1-t/(e.scatter?.079:.114)
  if(fade>0){
    const dx=x-tip.x,dy=y-tip.y,dz=z-tip.z
    const tail=(1-fade)**.86
    fx.line(tip.x+tail*dx,tip.y+tail*dy,tip.z+tail*dz,x,y,z,
      e.enemy?magenta:e.scatter?lemon:ivory,(e.scatter?.022:.033)*Math.sqrt(fade))
  }
  if(e.hit==='miss')return
  const metal=e.hit==='car'||e.hit==='wall'
  if(metal&&t<.24){
    const r=(e.scatter?.075:.18)+t*.26
    fx.box(x,y+1.2*t,z,0xafa2a3,r,r,r,t*6,true)
  }
  sparks(fx,e,e.scatter?3:9,metal?4.82:2.4,metal)
}

function swing(fx,e){
  const u=e.age/e.life
  const dir=e.combo%2?1:-1
  const angle=e.yaw+dir*(2*u-.95),cy=e.y-.08
  const r=e.combo===3?1.34:1.02
  const color=e.enemy?magenta:e.combo===3?lemon:ivory
  for(let i=0;i<6;i++){
    const a=angle-.16*i*dir,b=angle-.16*(i+1)*dir
    const h=cy+(u-.5)*(e.combo===3?.54:-.16)
    const step=e.combo===3?-.04:.012
    fx.line(e.x+Math.sin(a)*r,h+i*step,e.z-Math.cos(a)*r,
      e.x+Math.sin(b)*r,h+(i+1)*step,e.z-Math.cos(b)*r,
      color,(6-i)*.008*(1-u))
  }
}

function fumes(fx,x,y,z,time,strength,steam=false){
  const n=steam?13:11
  for(let i=0;i<n;i++){
    const u=steam?time:(time*.41+i/n)%1
    const a=i*2.39
    const size=strength*(steam?.64:.91)*(.53+.64*u)*Math.sin(PI*u)**.55
    if(size<=.006)continue
    const d=strength*(.25+u*(steam?1.57:.38))
    const color=steam?0xd3d2d1:smoke[i%4]
    fx.box(x+d*Math.sin(a)+u*u*2.34,y+u*strength*(steam?2.5:5.3),z+d*Math.cos(a),
      color,size,size*.88,size,u*2.38+a,true)
  }
}

function engine(fx,car,time){
  const bike=car.kind==='bike',burning=car.burning
  const heat=burning?1:car.wreck?clamp(1-(time-(car.wreckAt??-20))/19):car.hp<=35?.56:0
  if(heat<=0)return
  const d=bike?.24:car.wreck?.8:1.21
  const x=car.x+Math.sin(car.yaw)*d,z=car.z-Math.cos(car.yaw)*d
  const ground=floorAt(car),y=ground+(bike?.58:.89)
  const t=time+(car.x%5+car.z%5)+12
  const k=(bike?.72:1)*heat
  fumes(fx,x,y+(burning?.71:0),z,t,k)
  if(!burning)return
  const pulse=Math.sin(t*29)*.06+.98
  fx.light(x,ground,z,orange,(6.65+Math.sin(t*11)*.42)*k)
  for(let i=0;i<26;i++){
    const a=i*2.39
    const u=(t*(1.04+flicker(i)*.81)+i/26)%1
    const spread=(1-u*.27)*(.16+.74*flicker(i+4))*k
    const dx=x+Math.cos(a)*spread+u*u*.41
    const dz=z+Math.sin(a)*spread
    const py=y+u*(1.54+.83*Math.sin(i))*pulse*k
    const r=k*(.19+.32*flicker(i+11))*(1-u**1.68)
    const hue=fire[Math.floor(u*4.95)]
    fx.box(dx,py,dz,hue,r,r*1.59,r,t*3+i)
  }
  for(let i=0;i<12;i++){
    const u=(t*1.35+i*.24)%1
    const a=i*2.36
    fx.box(x+Math.cos(a)*(.41+u)+u*u*1.35,y+u*3*k,z+Math.sin(a)*.86,
      i%2?lemon:orange,.037,.14*(1-u),.03,i,false,'ember')
  }
}

function detonate(fx,e){
  const {x,y,z,age:t,id}=e
  const floor=y-1
  if(t<.81){
    const u=t/.81
    const radius=clamp(t*7)**.48*(1-u**2)*2.77
    fx.light(x,floor,z,amber,17*(1-u))
    for(let i=0;i<113;i++){
      const a=i*2.37+id,d=radius*Math.sqrt(flicker(i))
      const lift=u*(2+3*flicker(i+6))
      const size=radius*(.13+.27*flicker(i+91))
      const shade=clamp(u*.67+d*.107+.29*Math.sin(i))
      fx.box(x+d*Math.sin(a),y+lift+d*.43*Math.sin(2*i),z+d*Math.cos(a),
        fire[Math.floor(shade*4.9)],size,size*1.28,size,i+t*4)
    }
    for(let i=0;i<49;i++){
      const a=i*2.377+id,d=clamp(t*4)**.71*(2+3.2*flicker(i))
      const dx=d*Math.sin(a),dz=d*Math.cos(a)
      const dy=d*(.27+.68*flicker(i+78))-t*t*2.4
      fx.line(x+dx*.85,y+dy*.85,z+dz*.85,x+dx,y+dy,z+dz,i%3?lemon:orange,.082*(1-u))
    }
    // A broken shock ring skims the asphalt before the debris hits it.
    if(t<.51){
      const d=8.55*(1-(1-t/.51)**2)
      const width=.184*(1-t/.51)
      const h=floor+.095+t*.26
      for(let i=0;i<30;i++){
        const a=i*TAU/30,b=a+.163
        fx.line(x+Math.sin(a)*d,h,z+Math.cos(a)*d,x+Math.sin(b)*d,h,z+Math.cos(b)*d,
          i%3?amber:lemon,width,'shock')
      }
    }
  }
  for(let i=0;i<33;i++){
    const a=i*2.4+id
    const speed=1.68+flicker(i+101)*6.58,vy=3.28+flicker(i+202)*8.85
    const bounce=(vy+Math.sqrt(vy*vy+37.6))/18.8
    const dt=t-bounce
    const h=dt<0?1+vy*t-9.4*t*t:vy*.36*dt-9.4*dt*dt
    if(h<0)continue
    const size=(.077+.177*flicker(i+307))*(1-t/e.life)
    const d=speed*(dt<0?t:bounce+dt*.43)
    fx.box(x+d*Math.sin(a),floor+h,z+d*Math.cos(a),i%6===0?orange:i%3===0?steel:coal,
      size,size*1.51,size*.58,i+t*6,false,'shard')
  }
  if(t<.12)return
  for(let i=0;i<32;i++){
    const u=clamp((t-.12)/(e.life-.12))
    const a=i*2.397
    const scale=clamp((t-.12)*3)
    const d=scale*(1+flicker(i)*2.34+u)
    const size=(.72+flicker(i+13)*1.62)*(1-u*u)*scale
    fx.box(x+d*Math.sin(a)+u*u*3.51,y+d*flicker(i+49)+u*7.82,z+d*Math.cos(a),smoke[i%4],
      size,size*.94,size,i+u*2,true)
  }
}

export function createActionFX(scene,game){
  const original=particleBatch(scene)
  function paint(time){
    const fx=modernEffects(scene)||original
    if(fx!==original){original.begin();original.flush()}
    fx.begin()
    if(!game.life?.room){
      for(const e of game.life?.combat?.effects||[]){
        if(e.type==='hurt'||!near(game.p,e))continue
        fx.event?.(e)
        if(e.type==='flash')muzzle(fx,e)
        if(e.type==='tracer')trail(fx,e)
        if(e.type==='swing')swing(fx,e)
        if(e.type==='impact')sparks(fx,e,16,6.65,true)
        if(e.type==='hit'&&e.combo)sparks(fx,e,e.combo===3?19:12,3.8,e.car)
        if(e.type==='steam')fumes(fx,e.x,e.y,e.z,e.age/e.life,1,true)
        if(e.type==='blast')detonate(fx,e)
      }
      for(const car of game.cars){
        if(!car.active||!near(game.p,car))continue
        fx.event?.(car)
        engine(fx,car,time)
      }
    }
    fx.flush()
  }
  paint.dispose=original.dispose
  return paint
}
