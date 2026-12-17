import {angleDelta,clamp,damp,distance,isRoad} from '../world.js'
import {clearBlast} from '../action/trace.js'
import {responseVehicle} from './dispatch.js'

function roadLine(game,map,count){
  const p=game.p
  if(p.onFoot||p.speed<9||!isRoad(p.x,p.z))return
  const yaw=Math.round(p.yaw/(Math.PI/2))*(Math.PI/2)
  if(Math.abs(p.yaw-yaw)>.39)return
  const fx=Math.round(Math.sin(yaw)),fz=-Math.round(Math.cos(yaw))
  const side=((p.x-Math.round(p.x/96)*96)*(-fz)+(p.z-Math.round(p.z/96)*96)*fx)>=0?1:-1
  for(const distance of [72,83,61,95,53]){
    const x=fx?p.x+fx*distance:Math.round(p.x/96)*96
    const z=fz?p.z+fz*distance:Math.round(p.z/96)*96
    const axis=fx?x:z
    if(Math.abs(axis-Math.round(axis/96)*96)<17)continue
    const points=[]
    for(let i=0;i<count;i++){
      const offset=[-2.64,2.64,7.65*side][i]
      const point={x:x-fz*offset,z:z+fx*offset,yaw:yaw+Math.PI*.5*(i%2?1:-1)+(i%2?.14:-.13)}
      if(!isRoad(point.x,point.z)||!map.clear(point,point.x,point.z,2.7)||
        game.cars.some(c=>c.active&&Math.hypot(c.x-point.x,c.z-point.z)<6.1))break
      points.push(point)
    }
    if(points.length===count)return {x,z,yaw,points}
  }
}

export function createBarricade(game,notify,map){
  const units=Array.from({length:3},(_,i)=>responseVehicle(game,'barrier-'+i,'patrol'))
  for(const car of units){car.roadblock=true;car.paint=0xf8f5ec}
  let line=null,wait=0
  function reset(all=true){
    line=null
    wait=0
    for(const car of units){
      car.lights=false
      if(!all&&(car.wreck||car.burning))continue
      Object.assign(car,{active:false,wreck:false,burning:0,hp:100})
    }
  }
  function tick(dt){
    wait-=dt
    const {p,traffic}=game
    for(const car of units){
      if(car.wreck&&distance(p,car)>75)car.active=false
      if(car.wreck||car.burning)car.lights=false
    }
    if(line){
      if(!traffic.heat||distance(p,line)>115||!units.some(c=>c.active&&!c.wreck)){
        reset(false)
        wait=6
      }
      return
    }
    if(wait>0||traffic.heat<3||traffic.searching||units.some(c=>c.active))return
    wait=.72
    line=roadLine(game,map,traffic.heat>=5?3:2)
    if(!line)return
    for(let i=0;i<line.points.length;i++){
      const car=units[i]
      Object.assign(car,line.points[i],{active:true,lights:true,brake:true,wreck:false,hp:100,burning:0,steer:0,speed:0})
    }
    notify({text:'전방 도로 봉쇄 · 가장자리로 우회하세요',tone:'alert',sound:'siren',duration:2.15})
  }
  return {tick,reset,get line(){return line}}
}

export function createAirUnit(game,notify){
  const {traffic,life}=game
  let craft=null,rotor=0,cooldown=0,flight=0
  function reset(){craft=null;rotor=cooldown=flight=0}
  function tick(dt){
    const {p,time}=game
    if(traffic.heat<3){reset();return}
    cooldown-=dt
    if(cooldown>0)return
    const lead=traffic.lastSeen||p
    if(!craft){
      const a=lead.yaw+.43
      craft={
        x:lead.x+Math.sin(a)*49,z:lead.z-Math.cos(a)*49,y:24,yaw:a+Math.PI,
        beam:{x:lead.x,z:lead.z},locked:false
      }
      flight=0
    }
    const h=craft
    rotor-=dt
    flight+=dt
    const retiring=flight>24+traffic.heat*1.8
    const orbit=time*.35
    const radius=retiring?88:13.5
    const gx=lead.x+Math.sin(orbit)*radius,gz=lead.z-Math.cos(orbit)*radius
    const dx=gx-h.x,dz=gz-h.z
    const step=clamp(dt*(traffic.heat*2.7+20)/Math.max(.1,Math.hypot(dx,dz)),0,1)
    h.x+=dx*step;h.z+=dz*step
    let altitude=retiring?33:12.2+Math.sin(time*1.88)*.66
    for(const b of game.solids||[]){
      if(Math.abs(b.x-h.x)>b.w*.5+7||Math.abs(b.z-h.z)>b.d*.5+7)continue
      altitude=Math.max(altitude,(b.h??12)+3.9)
    }
    h.y=damp(h.y,altitude,altitude>h.y?9:2.1,dt)
    const aim=retiring?Math.atan2(dx,-dz):Math.atan2(lead.x-h.x,h.z-lead.z)
    h.yaw+=clamp(angleDelta(h.yaw,aim),-dt*2.62,dt*2.62)
    const scan=traffic.searching?9:1.2
    h.beam.x=damp(h.beam.x,lead.x+Math.sin(time*1.42)*scan,6.5,dt)
    h.beam.z=damp(h.beam.z,lead.z-Math.cos(time*1.17)*scan,6.5,dt)
    h.radius=traffic.searching?5.5:7.8
    h.light=!retiring&&distance(h,h.beam)<32&&clearBlast(game,h,h.beam)
    h.locked=h.light&&!life.hidden&&!life.room&&distance(p,h.beam)<h.radius&&clearBlast(game,h,p)
    if(rotor<=0&&distance(h,p)<64&&!life.room){
      rotor=.79
      notify({sound:'rotor'})
    }
    if(retiring&&distance(h,lead)>62){
      craft=null
      cooldown=12
    }
  }
  return {tick,reset,get helicopter(){return craft}}
}
