import {clamp} from '../world.js'
import {coastStart} from './era.js'

// Optional one-off departure cue for filming. Ask the normal steering model
// to take the bend. The player supplies all throttle and braking, with normal
// traffic, wheel slip, damage and police still in effect.
export function mergeControl(query,settings,game){
  if(!query.has('merge')||!settings.coastDrive||!query.has('take'))return
  let active=false
  settings.merging=true
  return function guide(input){
    const {p,life}=game
    if(!settings.merging||life.panel||life.activity||life.transition||life.capture)return
    if(input.turn||input.gas<0||input.hand||input.boost||p.onFoot||p.kind!=='comet'||
       p.z<58||p.z>coastStart.z+.2||p.burning||p.wreck||p.hp<100||p.speed<0||
       (active&&input.gas<=0)){
      settings.merging=false
      return
    }
    if(!active){
      if(input.gas<=0)return
      if(Math.hypot(p.x-coastStart.x,p.z-coastStart.z)>.2){settings.merging=false;return}
      active=true
    }
    if(p.speed<1.6)return
    const lead=clamp(p.speed*.48,4.15,14)
    const aim=Math.atan2(4.98-p.x,lead)
    input.turn=clamp(6*(aim-p.yaw-.09*p.steer),-1,1)
  }
}
