import {clamp,distance,elevation,TAU} from '../world.js'
import {particleBatch} from '../action/batch.js'
import {floorAt} from '../action/trace.js'

const mint=0x4cffe4,yellow=0xffd340,cream=0xfffad9,pink=0xff417e
const ink=0x281c43,red=0xef3440,gray=0x91899f

function ring(fx,x,y,z,r,color,size,right){
  for(let i=0;i<28;i++){
    const a=TAU*i/28,b=TAU*(i+1)/28
    const ax=r*Math.cos(a),az=r*Math.sin(a),bx=r*Math.cos(b),bz=r*Math.sin(b)
    if(!right)fx.line(x+ax,y,z+az,x+bx,y,z+bz,color,size)
    else fx.line(x+right.x*ax,y+az,z+right.z*ax,x+right.x*bx,y+bz,z+right.z*bx,color,size)
  }
}

function heartbeat(fx,c,p){
  const n=c.person
  const angle=Math.atan2(n.x-p.x,p.z-n.z)
  const right={x:Math.cos(angle),z:Math.sin(angle)}
  const x=n.x+right.x*.91,y=floorAt(n)+1.27,z=n.z+right.z*.91
  const color=c.green?mint:yellow
  ring(fx,x,y,z,.52,cream,.033,right)
  ring(fx,x,y,z,.88-.72*c.beat,color,.068,right)
  fx.box(x,y,z,c.green?mint:pink,.14,.4,.14)
  fx.line(x-right.x*.2,y,z-right.z*.2,x+right.x*.2,y,z+right.z*.2,c.green?mint:pink,.14)
  for(let i=0;i<3;i++){
    const dx=right.x*(i-1)*.26,dz=right.z*(i-1)*.26
    fx.box(x+dx,y-.85,z+dz,i<c.pulses?mint:ink,.17)
  }
}
function cylinder(fx,x,y,z){
  fx.box(x,y,z,red,.31,.57,.31)
  fx.box(x,y-.27,z,ink,.33,.065,.33)
  fx.box(x,y+.34,z,gray,.11,.18,.11)
  fx.box(x,y+.43,z,ink,.31,.07,.13)
  fx.box(x,y+.08,z,cream,.32,.11,.32)
  fx.box(x+.144,y+.33,z,yellow,.12)
  fx.line(x-.05,y+.42,z,x-.23,y+.36,z,ink,.059)
  fx.line(x-.23,y+.36,z,x-.29,y-.1,z,ink,.079)
}
function foam(fx,c,p,time){
  const {tool,nozzle}=c
  if(c.stage!=='spray'){
    const floor=elevation(tool.x,tool.z)
    cylinder(fx,tool.x,floor+.42+.05*Math.sin(time*4),tool.z)
    ring(fx,tool.x,floor+.05,tool.z,.55,mint,.039)
    return
  }
  if(!p.extinguisher)return
  const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
  const x=p.x+dx*.28-dz*.48,z=p.z+dz*.28+dx*.48
  const y=floorAt(p)+(p.crouch?.63:1.01)
  cylinder(fx,x,y,z)
  const handX=p.x+dx*.53-dz*.1,handZ=p.z+dz*.53+dx*.1
  const tx=handX+dx*.18,tz=handZ+dz*.18,ty=y+.25
  fx.line(x,y+.35,z,handX,ty,handZ,ink,.076)
  fx.line(handX,ty,handZ,tx,ty,tz,gray,.126)
  if(!c.spraying)return
  const dy=elevation(nozzle.x,nozzle.z)+.9-ty
  for(let i=0;i<53;i++){
    const u=(i/53+time*1.8)%1,r=u*u*.68
    const a=i*2.417
    const px=tx+(nozzle.x-tx)*u+r*Math.sin(a)
    const pz=tz+(nozzle.z-tz)*u+r*Math.cos(a)
    const size=.06+.22*u
    fx.box(px,ty+dy*u+2.8*u*(1-u)+r*.74*Math.sin(i),pz,
      i%3?0xe3ffff:0x91e6ff,size,size,size,a,i%3!==0)
  }
}
function taxi(fx,c,time){
  const {site}=c
  const y=elevation(site.x,site.z)+.065
  for(const side of [-1,1]){
    const a=site.at(5.72,side*1.3),b=site.at(11.27,side*1.3)
    fx.line(a.x,y,a.z,b.x,y,b.z,mint,.085)
    const p=site.at(c.moved-2.43,side*.78)
    fx.box(p.x,y+.72,p.z,time%1<.5?yellow:red,.17,.13,.16)
  }
  for(const along of [5.72,11.27]){
    const a=site.at(along,-1.3),b=site.at(along,1.3)
    fx.line(a.x,y,a.z,b.x,y,b.z,mint,.085)
  }
  for(let j=0;j<3;j++){
    const f=c.moved+3+(time*1.6+j)%3
    if(f>11)continue
    const tip=site.at(f)
    for(const side of [-1,1]){
      const end=site.at(f-.39,side*.58)
      fx.line(tip.x,y,tip.z,end.x,y,end.z,cream,.1)
    }
  }
}

function pickup(fx,c,point,time){
  const {x,z}=point
  const ground=elevation(x,z)
  const y=ground+.48+Math.sin(time*2.7+x+z)*.11
  if(c.id==='film'){
    fx.box(x,y,z,yellow,.34,.45,.34)
    fx.box(x,y-.15,z,ink,.355,.075,.355)
    fx.box(x,y+.22,z,ink,.39,.09,.39)
    fx.box(x,y+.29,z,gray,.17,.082,.17)
    fx.box(x,y+.09,z,pink,.36,.067,.36)
  }else{
    fx.box(x,y,z,0xa53e31,.66,.42,.31)
    fx.box(x,y+.16,z,0xec8441,.69,.136,.35)
    fx.box(x,y+.32,z,ink,.23,.18,.093)
    fx.box(x,y+.033,z,yellow,.13,.16,.37)
  }
  ring(fx,x,ground+.057,z,.61,mint,.045)
  fx.light(x,ground,z,0x32ffcd,1.75)
}

export function createEventFX(scene,game){
  const fx=particleBatch(scene)
  return (time,dusk=0)=>{
    fx.begin()
    const c=game.life?.events?.current,p=game.p
    if(c&&!game.life.room&&distance(c,p)<90){
      if(!c.accepted){
        const d=clamp(distance(c,p)/22,1,2.2)
        const y=elevation(c.x,c.z)+2.4+.19*Math.sin(time*3)
        fx.box(c.x,y+.42*d,c.z,yellow,.2*d,.61*d,.2*d)
        fx.box(c.x,y-.085*d,c.z,yellow,.19*d)
        fx.light(c.x,elevation(c.x,c.z),c.z,0xff8e24,(4+dusk)*d)
      }
      if(c.stage==='care')heartbeat(fx,c,p)
      if(c.id==='fire')foam(fx,c,p,time)
      if(c.id==='push')taxi(fx,c,time)
      if(c.accepted&&c.items)for(const item of c.items)pickup(fx,c,item,time)
      if(c.id==='medic'&&c.stage!=='care'){
        const q=c.person,y=floorAt(q)+1.06+.18*Math.sin(time*3)
        fx.box(q.x,y,q.z,pink,.16,.61,.17)
        fx.box(q.x,y,q.z,pink,.61,.16,.17)
        fx.box(q.x,y,q.z,pink,.17,.16,.61)
      }
    }
    fx.flush()
  }
}
