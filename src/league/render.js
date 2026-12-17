import {Batch} from '../art.js'
import {particleBatch} from '../action/batch.js'
import {distance,elevation} from '../world.js'

const ink=0x201334,mint=0x46ffe1,pink=0xff4988,gold=0xffd851,ice=0xfff6d9
const sides=[-1,1]

function arch(scene,finish){
  const b=new Batch(),trim=finish?pink:mint
  for(const s of sides){
    const x=s*10.8
    b.box(x,.42,0,1.1,.89,1.87,ink)
    b.box(x,.84,0,1.05,.21,1.84,trim)
    b.box(x,3.71,0,.78,5.64,.88,0x3b235a)
    b.box(x,3.76,.46,.31,5.74,.12,trim)
    b.box(x-.39*s,3.76,0,.09,5.55,.28,ice)
    for(let i=0;i<8;i++)b.box(x,1.17+i*.68,.44,.83,.115,.09,ink)
    b.tube([x,4.24,0],[s*8.42,6.1,0],.18,.18,0x71448d)
    for(let i=0;i<3;i++){
      const z=2.85+i*3.5
      b.box(x,.13,z,.61,.18,.61,ink)
      b.tube([x,.2,z],[x,.93,z],.24,.055,0xff733e,6)
      b.tube([x,.49,z],[x,.66,z],.176,.135,ice,6)
    }
  }
  b.box(0,6.5,0,22.45,2.01,.71,ink)
  b.box(0,7.5,0,22.6,.15,.86,trim)
  b.box(0,5.51,0,22.6,.15,.86,trim)
  for(const s of sides)for(let i=0;i<7;i++){
    const x=s*(10.21-i*.72)
    for(let j=0;j<3;j++)if((i+j)%2===0)b.box(x,5.95+j*.55,.37,.72,.55,.047,finish?ice:0x8c679c)
  }
  if(finish){
    for(let i=0;i<18;i++)for(let j=0;j<2;j++)b.ground(i*1.04-8.84,.049,j*1.04-.52,1.04,1.04,(i+j)%2?ice:ink)
    for(let i=0;i<21;i++)for(let j=0;j<3;j++)if((i+j)%2)b.box(i*.54-5.4,5.95+j*.55,.37,.54,.55,.047,ice)
  }else{
    for(const s of sides)b.ground(s*6.18,.047,0,6.8,.22,mint)
  }
  const model=b.mesh()
  model.visible=false
  scene.add(model)
  return model
}

function lights(fx,g,time,countdown){
  const {x,z,fx:dx,fz:dz,turn,finish}=g
  const pulse=(Math.sin(time*8)+1)*.5
  const color=finish?pink:turn?gold:mint
  const line=(sx,sy,sd,tx,ty,td,tint,size)=>fx.line(
    x-sx*dz+sd*dx,sy,z+sx*dx+sd*dz,
    x-tx*dz+td*dx,ty,z+tx*dx+td*dz,tint,size)
  for(const s of sides){
    fx.light(x-s*10.6*dz,.01,z+s*10.6*dx,finish?pink:mint,8+pulse*3)
    fx.light(x-s*4.8*dz,.01,z+s*4.8*dx,color,7+pulse*3.5)
  }
  if(finish&&countdown>0){
    for(let i=0;i<3;i++){
      const col=i<4-Math.ceil(countdown)?0xff2948:0x4b284a
      const at=(i-1)*1.64
      line(at-.6,6.45,-.58,at+.6,6.45,-.58,col,1.29)
      fx.light(x-at*dz,.01,z+at*dx,col,5)
    }
  }
  if(finish)return
  for(let i=-2;i<=2;i++){
    const at=i*2.07
    const tint=(i*turn+2+Math.floor(time*7))%5===0?ice:color
    for(const s of sides){
      if(turn)line(at-.52*turn,6.51+.64*s,-.49,at+.52*turn,6.51,-.49,tint,.27)
      else line(at+.61*s,5.99,-.48,at,7,-.48,tint,.28)
    }
  }
  for(let i=0;i<3;i++)for(const s of sides){
    const depth=-(i*5+6)
    line(s*1.57,.081,depth-1.3,0,.081,depth,color,.156)
  }
}

// The far-side boards stay visible while a driver is under the gantry.
function corner(fx,g,time){
  const {x,z,fx:dx,fz:dz,turn}=g
  const cx=x+29*dx,cz=z+29*dz
  const axial=(sx,y,tx,h,tint,size,inset=0)=>fx.line(
    cx-sx*dz-inset*dx,y,cz+sx*dx-inset*dz,
    cx-tx*dz-inset*dx,h,cz+tx*dx-inset*dz,tint,size)
  for(const s of sides){
    axial(5*s,.1,5*s,1.71,ink,.21)
    fx.light(cx-5*s*dz,.12,cz+5*s*dx,gold,5)
  }
  axial(-6.75,2.24,6.75,2.24,ink,1.93)
  for(let i=-3;i<=3;i++)for(const s of sides){
    const a=i*1.85
    const active=(i*turn+3-Math.floor(time*9)%7)===0
    axial(a-.45*turn,2.24+s*.73,a+.51*turn,2.24,active?ice:gold,.35,1)
  }
}

function racer(fx,r,p,time,wet){
  const car=r.car
  if(r.retired||distance(car,p)>104)return
  const {x,z,paint}=car
  const dx=Math.sin(car.yaw),dz=-Math.cos(car.yaw)
  const y=elevation(x,z)+(car.height||0)
  const marker=y+2.51+.1*Math.sin(time*5+car.x*.03)
  const sideX=Math.cos(p.yaw),sideZ=Math.sin(p.yaw)
  for(const s of sides){
    const ox=x+s*sideX*.51,oz=z+s*sideZ*.51
    fx.line(ox,marker+.41,oz,x,marker,z,ink,.31)
    fx.line(ox-sideZ*.13,marker+.41,oz+sideX*.13,x-sideZ*.13,marker,z+sideX*.13,paint,.21)
    const tx=x-s*.73*dz-dx*2.23,tz=z+s*.73*dx-dz*2.23
    if(car.boost){
      const len=1.48+Math.sin(time*74+s)*.36
      fx.line(tx,y+.46,tz,tx-dx*len,y+.41,tz-dz*len,0x31d4ff,.22)
      fx.line(tx,y+.48,tz,tx-dx*len*.58,y+.47,tz-dz*len,ice,.26)
    }
    if(wet>.15&&car.speed>8)for(let i=0;i<6;i++){
      const t=(time*3.9+i*.171)%1,spread=t*.43*s
      fx.box(tx-dx*t*3.2-dz*spread,y+.2+.46*t,tz-dz*t*3.2+dx*spread,0x9da3c0,.16*wet,.12,.24,t*3,true)
    }
  }
  fx.light(x,.02,z,paint,6.35)
}

export function createLeagueFX(scene,game){
  const gate=arch(scene,false),finish=arch(scene,true),fx=particleBatch(scene)
  function show(mesh,g,time,countdown=0){
    if(distance(g,game.p)>217)return
    mesh.visible=true
    mesh.position.set(g.x,0,g.z)
    mesh.rotation.y=-g.yaw
    lights(fx,g,time,countdown)
  }
  return time=>{
    const race=game.life.league.race
    gate.visible=finish.visible=false
    fx.begin()
    if(race){
      const {course,player,opponents,countdown}=race
      const n=course.gates.length
      const current=course.gates[player.passed%n]
      if(!current.finish)show(gate,current,time)
      if(current.finish||player.passed===0)show(finish,course.gates.at(-1),time,countdown)
      const last=player.passed?course.gates[(player.passed-1)%n]:null
      for(const g of [last,current])if(g?.turn&&distance(g,game.p)<105)corner(fx,g,time)
      for(const r of opponents)racer(fx,r,game.p,time,race.wet)
    }
    fx.flush()
  }
}
