import {clamp,distance} from '../world.js'
import {carState} from '../driving.js'
import {berth,slipway,jetties,islands,onDeck,promenade} from './chart.js'
import {occluded,throttle,walkWater,repel} from './navigation.js'
import {shipping} from './shipping.js'

const loaner=0xff6954
const bikes=[
  {x:-10.52,z:236,yaw:.231,paint:0xff3b60},
  {x:26.5,z:191,yaw:.62,paint:0x2bdad0}
]

function landfall(car){
  for(const d of jetties){
    const x=clamp(car.x,d.x-d.w*.5+.52,d.x+d.w*.5-.52)
    const z=clamp(car.z,d.z-d.d*.5+.52,d.z+d.d*.5-.52)
    if(Math.hypot(x-car.x,z-car.z)<5.37)return {x,z,y:d.y}
  }
  for(const isle of islands){
    const r=distance(isle,car)
    if(r<isle.r+4.24){
      const k=(isle.r-1.04)/(r||1)
      return {x:isle.x+(car.x-isle.x)*k,z:isle.z+(car.z-isle.z)*k,y:.234}
    }
  }
  if(car.x<59.78&&!onDeck(car,promenade,3.44))return {x:54.32,z:car.z,y:.035}
  if(car.x<122&&Math.abs(car.z)<3.2)return {x:116.12,z:0,y:.13}
}

export function createMarine(game,notify=()=>{}){
  const save=game.career.save
  save.reefs??=[]
  const boat=game.addPark(carState({id:'ship',kind:'boat',...berth,paint:loaner,active:true,hp:100}))
  const boats=[boat]
  const parked=bikes.map((b,i)=>game.addPark(carState({id:'mako-'+i,kind:'bike',...b,active:true,hp:100})))
  const fleet=shipping(game,notify,boats)
  let impactDelay=0,lastShore=-5,alert=0,atEdge=false

  function launch(paint){
    const owned=save.fleet?.boat
    const personal=paint!=null&&owned!=null&&owned.hp>0
    game.life?.combat?.repair?.(boat)
    Object.assign(boat,carState({id:'ship',kind:'boat',...berth,paint:personal?paint:loaner,
      personal,active:true,hp:personal?owned.hp:100,tune:personal?owned.tune:0,heel:0,
      empty:false,locked:false,wreck:false,burning:0}))
    return boat
  }
  if(save.fleet?.boat?.hp>0)launch(save.fleet.boat.paint)

  function drive(p,input,dt){
    const old=p.boost
    throttle(p,input,dt)
    if(!old&&p.boost)notify({sound:'boost'})
  }
  function boundary(p){
    if(p.kind==='boat'){
      const {force,other}=repel(p,boats)
      if(force>5&&impactDelay<=0){
        impactDelay=.81
        game.view.shake=clamp(force*.023)
        game.life?.combat?.impact?.(p,force,other)
        if(other?.sailor&&force>11)game.life?.crime?.(other.coastGuard?3:1,p)
        notify({sound:'hit'})
      }
      return true
    }
    if(!p.onFoot)return false
    const swam=p.swim
    let handled=p.x>49.13&&walkWater(p,boats)
    if(!handled){
      p.groundY=undefined
      p.swim=false
    }
    if(!swam&&p.swim&&game.time-lastShore>1.8){
      lastShore=game.time
      notify({sound:'splash'})
    }
    return handled
  }

  function disembark(){
    const car=game.p
    if(car.kind!=='boat')return false
    if(Math.abs(car.speed)>7&&!car.burning){
      notify({text:'스페이스로 보트를 멈춘 뒤 내리세요',sound:'menu'})
      return false
    }
    let spot=landfall(car)
    if(!spot){
      spot={x:car.x+2.49*Math.cos(car.yaw),z:car.z+2.49*Math.sin(car.yaw),swim:true}
    }
    car.speed=car.steer=car.slip=car.heel=0
    car.boost=car.brake=false
    game.stand({...spot,yaw:car.yaw})
    boundary(game.p)
    notify({sound:game.p.swim?'splash':'door'})
    return true
  }

  function tick(dt){
    fleet.tick(dt)
    game.life?.island?.tick(dt)
    impactDelay-=dt
    alert-=dt
    const p=game.p
    if(p.onFoot&&!p.swim&&distance(p,slipway)<5.78&&!boat.burning&&
      (distance(boat,berth)>8.27||boat.wreck)){
      if(boat.personal&&save.fleet?.boat){
        save.fleet.boat.hp=boat.wreck?0:Math.round(boat.hp??100)
      }
      launch(boat.personal?boat.paint:null)
      notify({text:'선착장에 스키퍼가 준비됐습니다',sound:'door'})
    }
    if(p.x>55){
      const edge=p.x>269||Math.abs(p.z)>383
      if(edge&&!atEdge&&alert<0){
        notify({text:'항로 끝  ·  부표 안쪽으로 돌아가세요',sound:'menu'})
        alert=7
      }
      atEdge=edge
      if(p.onFoot&&!p.swim){
        for(const [i,o] of islands.entries()){
          if(!o.cache||save.reefs.includes(i)||distance(p,o.cache)>1.93)continue
          save.reefs.push(i)
          game.life.money.earn(o.cache.amount,o.name+'  ·  표류 금고',3)
        }
      }
    }
  }
  return {boat,boats,parked,drive,boundary,tick,disembark,launch,occluded,units:fleet.units}
}
