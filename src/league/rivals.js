import {angleDelta,clamp,damp,distance} from '../world.js'
import {drive} from '../driving.js'
import {lineAt} from './course.js'

export const rivals=[
  {name:'니코',kind:'classic',paint:0x20e4db,lane:-3.42,pace:.94,corner:13.6,reaction:.34,night:.06,rain:.91},
  {name:'세라',kind:'comet',paint:0xe6408e,lane:3.25,pace:1.05,corner:12.6,reaction:.44,night:-.06,rain:1.06},
  {name:'루카',kind:'sedan',paint:0xfab835,lane:0,pace:.89,corner:14.3,reaction:.17,night:.025,rain:.95}
]

function obstacleLine(game,car,path,preferred,corner){
  const choices=[preferred,0,-3.5,3.5,-6.56,6.56]
  const costs=choices.map(n=>Math.abs(n-preferred)*.5+Math.abs(n)*(corner?.67:.14))
  for(const other of game.cars){
    if(other===car||!other.active||Math.abs(other.x-car.x)>30||Math.abs(other.z-car.z)>30)continue
    const dx=other.x-path.x,dz=other.z-path.z
    const lead=dx*path.fx+dz*path.fz
    if(lead<.4||lead>29)continue
    const side=dz*path.fx-dx*path.fz
    if(Math.abs(side)>10)continue
    const ahead=other.speed*(Math.sin(other.yaw)*path.fx-Math.cos(other.yaw)*path.fz)
    if(lead>8&&ahead>car.speed+1)continue
    const risk=(31-lead)*.9
    for(let i=0;i<choices.length;i++){
      const gap=Math.abs(side-choices[i])
      if(gap<3.34)costs[i]+=risk*clamp((3.34-gap)/1.52)
    }
  }
  let best=0
  for(let i=1;i<choices.length;i++)if(costs[i]<costs[best])best=i
  return choices[best]
}

export function grip(car,wet,dt){
  if(wet<=0||car.height>0)return
  const velocity=clamp(Math.abs(car.speed)/18)
  car.slip-=car.steer*dt*.42*wet*velocity
  car.speed*=Math.exp(-.038*dt*wet*velocity*(.4+Math.abs(car.steer)))
}

export function commands(game,race,r,dt){
  const {course,player,wet}=race
  const {car,driver}=r
  if(race.elapsed<driver.reaction)return {gas:0,turn:0}
  const u=r.progress>=course.length?r.progress%course.length:r.progress
  const speed=Math.abs(car.speed)
  let toTurn=Infinity
  for(const gate of course.turns){
    const ahead=gate.s-u
    if(ahead>=-25){toTurn=Math.max(0,ahead);break}
  }
  const closing=toTurn<18
  const path=lineAt(course,u)
  const lane=obstacleLine(game,car,path,driver.lane,closing)
  r.offset=damp(r.offset,lane,5,dt)
  const lead=clamp(6.74+speed*.39,7,19)
  let target=lineAt(course,u+lead,r.offset)
  const gate=course.gates[r.passed%course.gates.length]
  const past=(car.x-gate.x)*gate.fx+(car.z-gate.z)*gate.fz
  const missed=past>4
  if(missed)target={x:gate.x-gate.fx*11,z:gate.z-gate.fz*11}

  const aim=Math.atan2(target.x-car.x,car.z-target.z)
  const error=angleDelta(car.yaw,aim)
  let turn=clamp(error*2.06,-1,1)
  const delta=player.progress-r.progress
  const chase=clamp(delta/86,-1,1)
  const night=game.career.save.clock>=1260||game.career.save.clock<300
  const bias=(night?driver.night:0)+chase*.10
  const pace=course.pace*(driver.pace+bias)*(1+wet*(driver.rain-1))
  const corner=driver.corner+race.index*.91+chase*.73-wet*.85
  let limit=Math.min(pace,Math.sqrt(corner**2+23*Math.max(0,toTurn-2)))
  if(Math.abs(error)>1.14||missed)limit=7
  if(r.reverse>0){
    r.reverse-=dt
    return {turn:-Math.sign(error||1),gas:-1}
  }
  r.stuck=speed<2.45&&race.elapsed>2?r.stuck+dt:0
  if(r.stuck>1.18){r.reverse=.87;r.stuck=0}
  const gas=clamp((limit-car.speed)*.64,-1,1)
  const boost=delta>28&&toTurn>57&&speed>10&&speed<pace-1&&Math.abs(error)<.22&&car.fuel>.26
  return {gas,turn,boost}
}

export function advanceRival(game,race,r,dt,notify){
  if(r.retired)return
  const c=r.car
  if(c.wreck||c.burning){r.retired=true;return}
  const input=r.finish?{gas:c.speed>.7?-1:0,turn:0}:commands(game,race,r,dt)
  drive(c,input,dt)
  grip(c,race.wet,dt)
  const contact=game.field.resolve(c,game.cars)
  r.cooldown-=dt
  if(contact.force>8&&r.cooldown<=0){
    r.cooldown=.61
    const other=contact.other
    if(other===game.p){
      const side=(c.x-other.x)*Math.cos(other.yaw)+(c.z-other.z)*Math.sin(other.yaw)
      other.slip-=Math.sign(side)*clamp(contact.force*.006,0,.14)
      other.speed+=clamp(contact.force*.05,0,1.1)
      game.view.shake=Math.max(game.view.shake||0,.14)
      game.life.combat.damageCar(c,contact.force*.38,c)
    }else game.life.combat.impact(c,contact.force,other)
    if(distance(c,game.p)<26)notify({sound:'hit'})
  }
}
