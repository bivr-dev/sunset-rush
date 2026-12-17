import {XS,ZS,distance} from '../world.js'
import {streetGuide} from '../traffic/navigation.js'
import {createDispatch} from './dispatch.js'
import {createBarricade,createAirUnit} from './patrol.js'
import {createIncidents} from './incidents.js'

export function createResponse(game,notify=()=>{}){
  const routes=streetGuide(XS,ZS,game.solids||[])
  const services=createDispatch(game,notify,routes)
  const barricade=createBarricade(game,notify,routes)
  const air=createAirUnit(game,notify)
  const incidents=createIncidents(game,notify)
  let concealed=false
  function conceal(){
    const {life,p,traffic}=game
    const seeking=traffic.searching&&!life.room&&life.sneaking&&Math.abs(p.speed)<1.5&&
      !life.shot&&!life.combat.attack&&(!life.lastCrime||game.time-life.lastCrime>1.5)
    const cover=seeking&&(game.field.collides(p,1.54)||
      game.cars.some(c=>c.active&&!c.burning&&c.kind!=='bike'&&Math.abs(c.speed)<1&&distance(p,c)<3.25))
    if(cover||concealed)life.hidden=!!cover
    concealed=!!cover
  }
  function tick(dt){
    conceal()
    services.tick(dt)
    barricade.tick(dt)
    air.tick(dt)
    incidents.tick(dt)
  }
  function reset(){
    if(concealed)game.life.hidden=false
    concealed=false
    services.reset()
    barricade.reset()
    air.reset()
    incidents.reset()
  }
  return {
    dispatch:services.dispatch,tick,reset,units:services.units,
    get concealed(){return concealed},
    get helicopter(){return air.helicopter},
    get roadblock(){return barricade.line},
    get status(){
      if(game.traffic.busted>.03)return '체포 위기'
      if(concealed)return '엄폐 은신'
      if(game.traffic.searching)return '수색 중'
      if(air.helicopter?.locked)return '헬기 추적'
      if(barricade.line)return '도로 봉쇄'
      if(game.traffic.heat)return '추격 중'
      if(services.units.some(u=>u.active&&u.lights))return '구조 출동'
      return ''
    }
  }
}
