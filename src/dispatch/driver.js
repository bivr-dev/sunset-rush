import {angleDelta,clamp,damp,distance} from '../world.js'
import {signalPhase} from '../traffic.js'
import {sample,progress} from './route.js'

export function journey(path){
  return {path,s:0,time:0,signal:'',reason:'',entered:0,blocked:0,side:0,detour:0,stalled:0,yieldTime:0}
}

function clearCrossing(game,car,node){
  for(const other of game.cars){
    if(other===car||!other.active||distance(other,node)>18||Math.abs(other.speed)<1.2)continue
    if(other.steer<-.2&&Math.cos(other.yaw-car.yaw)<-.5)return false
    const crossing=node.d%2?Math.cos(other.yaw):Math.sin(other.yaw)
    if(Math.abs(crossing)<.62)continue
    const forward=Math.sin(other.yaw)*(node.x-other.x)-Math.cos(other.yaw)*(node.z-other.z)
    if(forward> -4)return false
  }
  return true
}

function opening(game,car,path,pos,sign,blocker,span){
  const lane=sign*3.48
  for(let next=3;next<span+4;next+=3){
    const spot=sample(path,pos+next,lane)
    if(game.field.collides(spot,1.5)||game.cars.some(c=>
      c!==car&&c!==blocker&&c.active&&distance(c,spot)<4.7))return false
    if(game.life.people.some(n=>n.active&&!n.dead&&distance(n,spot)<2.3))return false
  }
  return true
}

function traffic(game,car,t,dt,cap,inTurn){
  const {path,s}=t
  const dx=Math.sin(car.yaw),dz=-Math.cos(car.yaw)
  let gap=Infinity,lead=0,blocker=null,person=false
  function see(other,human){
    const x=other.x-car.x,z=other.z-car.z
    if(Math.abs(x)>34||Math.abs(z)>34)return
    const ahead=x*dx+z*dz
    if(ahead<=.12||ahead>33)return
    const side=z*dx-x*dz
    const along=human?0:Math.cos(car.yaw-other.yaw)
    const across=human?0:Math.sin(other.yaw-car.yaw)
    const width=human?1.49:2.07+Math.abs(across)*1.17
    if(Math.abs(side)>width){
      if(human||Math.abs(across)<.25||ahead>22)return
      const meet=Math.min(.99,ahead/Math.max(2.4,car.speed-other.speed*along))
      if(Math.abs(side+other.speed*across*meet)>width+.32)return
    }
    const space=ahead-(human?3.1:5.09)
    if(space>=gap)return
    if(inTurn&&ahead>10)return
    gap=space
    lead=human?0:Math.max(0,other.speed*along)
    blocker=other;person=human
  }
  for(const c of game.cars)if(c!==car&&c.active)see(c,false)
  for(const n of game.life.people)if(n.active!==false&&!n.dead&&n.hp>0)see(n,true)
  if(game.p.onFoot)see(game.p,true)
  if(!blocker){t.blocked=0;return cap}
  const slow=lead<1&&gap<9
  t.blocked=slow?t.blocked+dt:0
  if(!person&&slow&&t.blocked>2.1&&car.speed<.45&&gap<1.5){
    const rear={x:car.x-dx*4.9,z:car.z-dz*4.9}
    const clear=(!game.p.onFoot||distance(game.p,rear)>4)&&!game.cars.some(c=>c!==car&&c.active&&distance(c,rear)<5.5)&&
      !game.life.people.some(n=>n.active&&distance(n,rear)<4)&&!game.field.collides(rear,1.65)
    if(clear){t.yieldTime=1.36;t.blocked=0}
  }
  const stopped=!person&&lead<1&&gap<16&&Math.abs(blocker.speed)<.35
  if(stopped&&!inTurn&&s>2&&t.detour<=0&&path.length-s>gap+13&&(gap>4||t.blocked>1.2)){
    for(const sign of [-1,1]){
      if(opening(game,car,path,s,sign,blocker,gap+5)){
        t.detour=s+gap+11.2;t.direction=sign
        break
      }
    }
  }
  if(t.detour>0&&gap>1.1&&!person)return Math.min(cap,7.2)
  const limit=Math.sqrt(Math.max(0,lead**2+17*gap))
  if(limit<cap)t.reason=person?'보행자 양보':'앞차 대기'
  return Math.min(cap,limit)
}

export function driveCab(game,car,t,dt,pickup=false){
  const {path}=t
  t.time+=dt
  if(t.yieldTime>0){
    t.yieldTime=Math.max(0,t.yieldTime-dt)
    t.reason='교행 양보'
    return {turn:0,gas:t.yieldTime<.24?0:car.speed> -3.65?-1:0,hand:t.yieldTime<.24}
  }
  const s=t.s=progress(path,car,t.s)
  const left=(t.stopAt??path.length)-s
  const wet=game.life.settings.rain||0
  t.reason=''
  t.signal=''
  let cap=Math.min(pickup?9:19.2-2*wet,Math.sqrt(17*Math.max(0,left-.38)))
  let inTurn=false
  for(const node of path.lights){
    if(node.end+.18<s)continue
    const stop=node.s-s
    if(stop>45)break
    const color=signalPhase(game.time,node.x,node.z)
    const green=color===(node.d%2?'ew':'ns')
    if(!node.entered){
      t.signal=green?'green':color.startsWith('yellow')?'yellow':'red'
      const go=green&&clearCrossing(game,car,node)
      if(go&&stop<4.2){node.entered=true;t.entered++}
      if(!go){
        cap=Math.min(cap,Math.sqrt(17*Math.max(0,stop)))
        t.reason=green?'교차로 양보':'신호 대기'
      }
    }
    if(node.turn){
      cap=Math.min(cap,Math.sqrt(node.speed**2+16*Math.max(0,stop)))
      inTurn=stop<5
      if(!t.reason&&stop<16)t.reason=['직진','우회전','유턴','좌회전'][node.turn]
    }
    break
  }
  if(s>t.detour)t.detour=0
  cap=traffic(game,car,t,dt,cap,inTurn)
  const alternate=t.detour&&!inTurn&&left>9?3.48*t.direction:0
  t.side=damp(t.side,alternate,3.8,dt)
  const lead=Math.min(left,(inTurn?3.35:4.7)+Math.max(0,car.speed)*.32)
  const target=sample(path,s+lead,t.side)
  const aim=Math.atan2(target.x-car.x,car.z-target.z)
  const error=angleDelta(car.yaw,aim)
  const turn=clamp(error*2.55,-1,1)
  if(Math.abs(error)>1.3)cap=Math.min(cap,4.5)
  if(Math.abs(car.speed)<.6&&cap<.55)return {turn:0,gas:0,hand:true}
  return {turn,gas:clamp((cap-car.speed)*.56,-1,1)}
}
