import {visiblePastCars} from '../action/trace.js'
import {distance} from '../world.js'

const patrol=car=>car.active&&!car.wreck&&!car.burning&&car.lights
const officer=n=>n.active!==false&&n.hp>0&&!n.dead&&(n.role==='cop'||n.role==='swat')

export function createSearch(map,cars){
  let last=null,visible=false,close=false,lost=0,check=0
  function clear(){
    last=null
    visible=close=false
    lost=check=0
  }
  function report(point){
    if(!Number.isFinite(point?.x)||!Number.isFinite(point.z))return
    last={x:point.x,z:point.z,yaw:point.yaw||0,speed:0,onFoot:!!point.onFoot}
    lost=check=0
  }
  function update(dt,p,life,heat,parked){
    if(!last)report(p)
    const sneak=p.onFoot&&(p.crouch||life.sneaking)
    const hidden=life.room||life.hidden&&!life.response?.concealed
    check-=dt
    if(check<=0||hidden){
      close=visible=false
      if(!hidden){
        check=.08
        visible=!!life.response?.helicopter?.locked
        const test=(unit,driving)=>{
          const d=distance(unit,p)
          const max=driving?47+heat*5:32
          if(d>(sneak?driving?11.5:16:max))return
          // The dashboard and headlights face forwards. A nearby officer still
          // notices a suspect running directly behind the patrol car.
          const dot=Math.sin(unit.yaw)*(p.x-unit.x)-Math.cos(unit.yaw)*(p.z-unit.z)
          if(d>(sneak?3.1:9)&&dot<d*(sneak?.34:driving?-.31:-.69))return
          if(unit.coastGuard&&life.marine?.occluded?.(unit,p))return
          if(!map.clear(unit,p.x,p.z)||!visiblePastCars(unit,p,cars)||!visiblePastCars(unit,p,parked))return
          visible=true
          const range=unit.coastGuard?5.65:driving?p.onFoot?3.9:5.12:1.9
          if(Math.abs(p.speed)<(p.onFoot?2.15:5.5)&&d<range)close=true
        }
        for(const unit of cars)if(unit.kind==='patrol'&&patrol(unit))test(unit,true)
        for(const unit of parked)if((unit.roadblock||unit.coastGuard)&&patrol(unit))test(unit,true)
        for(const n of life.people||[])if(officer(n))test(n,false)
      }
    }
    if(visible){
      last.x=p.x;last.z=p.z;last.yaw=p.yaw;last.onFoot=!!p.onFoot
      lost=0
    }else lost+=dt
    return {visible,close,lead:visible?p:last,escapeSpeed:hidden||life.hidden?1.8:sneak?1.38:1}
  }
  function sector(unit,index){
    // Spread out from the last sighting. No branch reads the current player
    // coordinates once all observers have lost line of sight.
    if(lost<1.3||distance(unit,last)>22)return last
    const yaw=last.yaw+index*2.4+Math.floor((lost-1.3)/3.6)*1.9
    for(let i=0;i<4;i++){
      const a=yaw+i*Math.PI*.5
      const x=last.x+Math.sin(a)*13,z=last.z-Math.cos(a)*13
      if(map.inside(x,z)&&map.clear(last,x,z,2.15))return {x,z,yaw:a,speed:0}
    }
    return last
  }
  return {clear,report,update,sector,get last(){return last},get searching(){return lost>.36}}
}
