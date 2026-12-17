import {angleDelta,clamp,damp,distance} from '../world.js'
import {carState} from '../driving.js'
import {clear,repel} from './navigation.js'

const schedules=[
  [[146,218],[216,304],[259,267],[236,197],[197,158],[154,176]],
  [[252,-288],[217,-308],[215,-149],[204,-72],[249,22],[263,-66]],
  [[246,118],[259,56],[194,-8],[165,14],[174,87],[212,153]]
]
const fan=[0,.34,-.34,.70,-.70,1.07,-1.07,1.48,-1.48,1.96,-1.96,2.55,-2.55,Math.PI]
const colors=[0x58d98b,0xea4885,0x6691fc]
const point=([x,z])=>({x,z})
const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)

function safeTurn(unit,target,dist){
  const base=bearing(unit,target)
  let best=Infinity,yaw=base
  const r=Math.min(Math.max(7,unit.speed*1.22),dist,29)
  if(r<5)return yaw
  for(const a of fan){
    const angle=base+a
    const score=Math.abs(a)+.25*Math.abs(angleDelta(unit.yaw,angle))
    if(best<score)continue
    const dx=Math.sin(angle),dz=-Math.cos(angle)
    let open=true
    for(let ahead=3.8;ahead<r+2;ahead+=3.8){
      if(clear(unit.x+dx*ahead,unit.z+dz*ahead,2.73))continue
      open=false
      break
    }
    if(!open)continue
    best=score;yaw=angle
    if(a===0)break
  }
  return yaw
}

function sail(boat,goal,dt,boats,vmax,stay){
  const gap=distance(boat,goal)
  const yaw=safeTurn(boat,goal,gap)
  const turn=angleDelta(boat.yaw,yaw)
  boat.steer=damp(boat.steer,clamp(turn*1.9,-1,1),7.44,dt)
  boat.yaw+=boat.steer*dt*(boat.coastGuard?1.89:1.16)
  boat.heel=-.22*boat.steer*clamp(boat.speed/12)
  const target=Math.min(vmax,Math.max(0,gap-stay)*1.37)*(1-.89*clamp(Math.abs(turn)/1.58))
  boat.speed=damp(boat.speed,target,target>boat.speed?1.6:4.66,dt)
  boat.x+=Math.sin(boat.yaw)*boat.speed*dt
  boat.z-=Math.cos(boat.yaw)*boat.speed*dt
  repel(boat,boats,true)
}

export function shipping(game,notify,boats){
  const {traffic}=game
  function vessel(id,paint,coastGuard,x,z){
    const b=game.addPark(carState({kind:'boat',id,x,z,yaw:0,paint,active:!coastGuard,coastGuard,
      sailor:true,lights:false,hp:100,locked:true}))
    boats.push(b)
    return b
  }
  const cruises=schedules.map((tour,i)=>{
    const [x,z]=tour[0]
    const boat=vessel('tour-'+i,colors[i],false,x,z)
    boat.yaw=bearing(boat,point(tour[1]))
    boat.skin=[24,5,4][i]
    return {tour,boat,index:1,pace:8.2+i*1.45}
  })
  const units=[0,1].map(i=>vessel('cutter-'+i,0x2f5d99,true,236,-222+i*11))
  let sweep=0,buzz=0
  function deploy(unit,target,index){
    for(const a of fan){
      const yaw=(target.yaw||0)+(index?1:-1)*1.35+a
      const x=target.x+Math.sin(yaw)*40,z=target.z-Math.cos(yaw)*40
      if(!clear(x,z,6.5)||boats.some(o=>o.active&&Math.hypot(o.x-x,o.z-z)<12))continue
      game.life?.combat?.repair?.(unit)
      Object.assign(unit,{x,z,speed:9,active:true,lights:true,wreck:false,burning:0,hp:100,skin:14,loss:0})
      unit.yaw=bearing(unit,target)
      if(!index)notify({text:'해경 고속정 출동  ·  시야에서 벗어나세요',tone:'alert',sound:'chase'})
      return
    }
  }
  function tick(dt){
    const p=game.p
    sweep+=dt
    buzz=Math.max(0,buzz-dt)
    for(const cruise of cruises){
      const {tour,boat,pace}=cruise
      if(boat.wreck||boat.burning){
        boat.speed=0
        if(boat.wreck&&distance(p,boat)>113&&game.time-(boat.wreckAt||0)>50)game.life?.combat?.repair?.(boat)
        continue
      }
      let goal=point(tour[cruise.index])
      if(distance(boat,goal)<13){
        cruise.index=(cruise.index+1)%tour.length
        goal=point(tour[cruise.index])
      }
      const gap=distance(boat,p)
      // Look ahead along both courses instead of waiting for hulls to touch.
      const lead=(p.swim?p.faceYaw:p.yaw)+(p.slip||0)
      const vx=Math.sin(lead)*p.speed-Math.sin(boat.yaw)*boat.speed
      const vz=-Math.cos(lead)*p.speed+Math.cos(boat.yaw)*boat.speed
      const dx=p.x-boat.x,dz=p.z-boat.z
      const soon=clamp(-(dx*vx+dz*vz)/(vx*vx+vz*vz||1),0,2.6)
      const avoid=gap<52&&Math.hypot(dx+vx*soon,dz+vz*soon)<10
      if(avoid){
        const side=dx*Math.cos(lead)+dz*Math.sin(lead)>0?-1:1
        goal={x:boat.x+Math.cos(lead)*14*side,z:boat.z+Math.sin(lead)*14*side}
      }
      const near=gap<17&&Math.abs(angleDelta(boat.yaw,bearing(boat,p)))<.77
      if(near&&buzz<=0){
        buzz=5.5
        notify({sound:'horn'})
      }
      sail(boat,goal,dt,boats,near&&!avoid?Math.min(2,Math.max(0,gap-8)):pace,0)
    }
    // While searching, both deployment and helm decisions only use the last report.
    const target=traffic.searching?traffic.lastSeen:p
    const atSea=target&&target.x>=53
    for(const [i,unit] of units.entries()){
      if(unit.burning||unit.wreck){
        unit.speed=0
        unit.lights=false
        if(unit.wreck&&distance(p,unit)>75&&game.time-(unit.wreckAt||0)>11){
          unit.active=false
          game.life?.combat?.repair?.(unit)
        }
        continue
      }
      if(!atSea||traffic.heat<(i?4:2)){
        if(!unit.active)continue
        unit.lights=false
        if(distance(unit,p)>99)unit.active=false
        else sail(unit,{x:264,z:i?352:-325},dt,boats,15,0)
        continue
      }
      if(!unit.active)deploy(unit,target,i)
      if(!unit.active)continue
      unit.lights=true
      const gap=distance(unit,target)
      const course=target.yaw||0
      const advance=traffic.searching?0:(target.speed||0)*clamp((gap-7)/26)*(i?1.1:.4)
      const lead={x:target.x+Math.sin(course)*advance,z:target.z-Math.cos(course)*advance}
      if(traffic.searching&&gap<23){
        const yaw=i*Math.PI+sweep*.41
        lead.x+=14*Math.cos(yaw)
        lead.z+=14*Math.sin(yaw)
      }
      const crossing=(unit.z>10&&lead.z<0||unit.z<-13&&lead.z>0)
      if(crossing&&unit.x<124&&lead.x<124){
        lead.x=126
        lead.z=unit.z>10?16:-32
      }
      const max=traffic.searching?14.5:22.8+traffic.heat*1.42
      sail(unit,lead,dt,boats,max,target.onFoot?2.96:3.72)
      if(!traffic.searching&&gap>141)unit.active=false
    }
  }
  return {tick,units,cruises}
}
