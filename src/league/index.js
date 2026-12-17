import {carState,fleet} from '../driving.js'
import {distance} from '../world.js'
import {listPanel,row} from '../life/shop.js'
import {initLeague} from './state.js'
import {advance,compare,courses,racer} from './course.js'
import {rivals,advanceRival,grip} from './rivals.js'
import {standings,timeText} from './hud.js'

export {courses}

const prizes=[1,.58,.32,.14]
const slots=[[2.9,10],[-2.9,3],[2.9,3],[-2.9,10]]
function gridAt(game,course,rental){
  for(const offset of [0,7,-6,13,-13,18,-19]){
    const spots=slots.map(([x,z])=>({x:course.start.x+x,z:course.start.z+z+offset,yaw:0}))
    if(spots.every(p=>!game.field.collides(p,2.4)&&game.cars.every(c=>
      !c.active||!rental&&c===game.owned||distance(p,c)>5.3)))return spots
  }
}
function stop(car){
  if(!car||car.onFoot)return
  car.speed=car.slip=car.steer=0
  car.boost=car.drifting=car.brake=false
}

export function createLeague(game,notify=()=>{}){
  const {life,career}=game,s=career.save
  if(!s.league)initLeague(s,s)
  const {league:stats}=s
  const close=()=>life.close()
  const say=(text,sound='menu')=>notify({text,sound})
  const rankCar=c=>c&&fleet[c.kind]&&c.kind!=='boat'&&c.kind!=='bike'&&c.active&&!c.wreck&&!c.burning&&(c.hp??100)>0
  let race=null

  function returnRental(car){
    if(game.p===car){
      const pt=life.shop.parkSpot(car,car)
      game.stand(pt)
    }
    game.removePark(car)
    car.active=false
  }
  function reset(){
    if(!race)return
    const {player,opponents}=race
    race=null
    for(const r of opponents){
      game.removePark(r.car)
      r.car.active=false
    }
    if(player.car.leagueRental)returnRental(player.car)
    else stop(player.car)
  }
  function cancel(){
    if(!race)return
    reset()
    close()
    say('레이스 중단 · 대회 메뉴에서 다시 참가할 수 있어요')
  }
  function eligible(index){
    if(index&&stats.wins[index-1]===0){say('앞 코스에서 1위로 골인하면 열립니다');return false}
    if(game.traffic.heat){say('경찰을 따돌린 뒤 참가하세요');return false}
    if(life.room||game.p.swim||game.p.kind==='boat'){say('도로로 나와 참가하세요');return false}
    if(life.events?.active||life.cab?.active||life.side?.active||life.vault?.active||life.story?.running||life.story?.job||career.active||career.results||game.taxi.current){
      say('진행 중인 일을 먼저 마치세요')
      return false
    }
    return true
  }
  function launch(index,rental){
    if(race||!eligible(index))return
    const course=courses[index]
    if(!rental&&!rankCar(game.owned)){say('개인차를 수리하거나 대회 차량을 대여하세요');return}
    const grid=gridAt(game,course,rental)
    if(!grid){close();say('출발선에 차량이 많습니다. 잠시 뒤 다시 시도하세요');return}
    life.story.flush()
    life.events?.reset()
    stop(game.p)
    close()
    career.waypoint=null
    life.setRaceSky(course.clock,course.rain)
    const car=rental?
      game.addPark(carState({...grid[0],active:true,id:'cup-loan',leagueRental:true,kind:course.loan,paint:0x31d4f5,hp:100})):
      game.owned
    Object.assign(car,carState(grid[0]),{empty:false,rampHeight:0})
    game.mount(car)
    const player=racer(car,'리오')
    const opponents=rivals.map((driver,i)=>{
      const c=game.addPark(carState({...grid[i+1],active:true,id:'cup-'+i,kind:driver.kind,
        paint:driver.paint,locked:true,leagueRacer:true,hp:100}))
      return racer(c,driver.name,driver)
    })
    const order=[...opponents,player]
    for(const entry of order)advance(course,entry,0)
    order.sort(compare)
    race={index,course,player,opponents,order,elapsed:0,countdown:3,wet:Number(s.rain),
      flash:0,split:'',cars:opponents.map(r=>r.car)}
    stats.starts++
    career.persist()
    notify({sound:'station'})
  }
  function choose(index){
    if(!eligible(index))return
    const course=courses[index]
    const options=[]
    if(rankCar(game.owned))options.push(row('개인차 · '+fleet[game.owned.kind].name,
      ()=>launch(index,false),Math.round(game.owned.hp??100)+'%','개인차의 튜닝과 내구도가 그대로 적용됩니다.'))
    options.push(row('대회차 · '+fleet[course.loan].name,()=>launch(index,true),'무료 대여','도착 또는 중단 시 자동으로 반납합니다.'))
    options.push(row('코스 목록',open))
    const note=course.rain?'젖은 노면에서 일찍 감속하세요.':'직선에서 Shift로 니트로를 쓰세요.'
    life.open({...listPanel(course.name,course.sky+'  ·  출발선으로 이동합니다. '+note,options),back:open})
  }
  function open(){
    if(race){
      life.open({...listPanel('미드나이트 컵',race.course.name,[
        row('계속 달리기',close),row('레이스 중단',cancel)
      ]),back:close})
      return
    }
    const rows=courses.map((c,i)=>{
      const locked=i>0&&!stats.wins[i-1]
      const best=stats.best[i]
      const summary=c.sky+' · '+Math.round(c.length*c.laps)+'m · '+c.laps+'바퀴'
      const record=best?' · 최고 '+timeText(best)+' · '+stats.wins[i]+'승':''
      return row(c.name,()=>choose(i),locked?'잠김':'$'+c.reward,
        locked?courses[i-1].name+' 우승으로 해금':summary+record,'race')
    })
    rows.push(row('돌아가기',close))
    const trophy=stats.wins.every(n=>n>0)?'정비소에서 라임 펄 도색 이용 가능':'전 코스 우승 보상 · 라임 펄 도색'
    life.open({...listPanel('미드나이트 컵',trophy,rows),back:close})
  }
  function result(reason){
    const {player,course,index,order,elapsed}=race
    const place=order.indexOf(player)
    const win=!reason&&place===0,first=win&&!stats.wins[index]
    const rental=!!player.car.leagueRental
    const record=!reason&&(!stats.best[index]||elapsed<stats.best[index]-.005)
    const bonus=record&&stats.best[index]?100:0
    const prize=reason?0:Math.round(course.reward*prizes[place])+bonus
    if(record)stats.best[index]=Math.round(elapsed*100)/100
    if(win)stats.wins[index]++
    if(!reason&&place<3)stats.podiums++
    const title=reason?'레이스 종료':(place+1)+'위  ·  '+timeText(elapsed)+(record?'  신기록':'')
    const unlocked=first?(index<2?courses[index+1].name+' 해금':'라임 펄 도색 해금'):''
    const detail=reason||['상금 $'+prize,bonus?'개인 기록 보너스 포함':'',unlocked].filter(Boolean).join('   ·   ')
    reset()
    if(prize)life.money.earn(prize,course.name+' '+(place+1)+'위',win?4:1)
    else notify({sound:'lose'})
    const options=[]
    if(game.traffic.heat){
      options.push(row('경찰 추격에서 벗어나기',close,'수배 중','경찰을 따돌리면 9로 다시 참가할 수 있습니다.'))
    }else{
      if(win&&index<2)options.push(row('다음 코스 · '+courses[index+1].name,()=>choose(index+1)))
      options.push(row('다시 도전',()=>launch(index,rental||!rankCar(game.owned)),course.name,
        '개인 최고 기록을 다시 깨면 상금에 $100가 추가됩니다.'))
      options.push(row('코스 목록',open),row('자유 주행',close))
    }
    life.open({...listPanel(title,detail,options),back:close})
  }
  function tick(dt){
    if(!race)return
    const {course,player,opponents,order}=race
    if(game.p!==player.car){reset();say('차에서 내려 레이스를 종료했습니다');return}
    if(player.car.wreck||player.car.burning){reset();say('차량 화재 · 레이스 중단','lose');return}
    if(race.countdown>0){
      const n=Math.ceil(race.countdown)
      race.countdown=Math.max(0,race.countdown-dt)
      if(race.countdown<1e-7)race.countdown=0
      stop(player.car)
      if(Math.ceil(race.countdown)!==n)notify({sound:race.countdown?'menu':'boost'})
      return
    }
    race.elapsed+=dt
    race.flash=Math.max(0,race.flash-dt)
    race.wet=life.settings?.rain??Number(s.rain)
    grip(player.car,race.wet,dt)
    for(const r of opponents){
      advanceRival(game,race,r,dt,notify)
      advance(course,r,race.elapsed)
    }
    if(advance(course,player,race.elapsed)){
      race.flash=.95
      race.split=player.passed%course.gates.length===0?'랩 기록  '+timeText(player.lapTime):
        '관문  '+player.passed+' / '+course.gates.length*course.laps
      notify({sound:'checkpoint'})
    }
    order.sort(compare)
    if(player.finish)result()
    else if(race.elapsed>course.limit)result('제한 시간을 넘겼습니다')
  }

  return {open,tick,cancel,reset,
    get race(){return race},
    get active(){return !!race},
    get grid(){return race?.countdown>0},
    get cars(){return race?.cars||[]},
    get goal(){return race?race.course.gates[race.player.passed%race.course.gates.length]:null},
    get instruction(){
      if(!race)return ''
      const {course,player,order}=race
      if(race.countdown)return 'W 가속  S 제동  Shift 니트로'
      const n=course.gates.length,lap=1+Math.floor(player.passed/n),gate=course.gates[player.passed%n]
      const standing=(order.indexOf(player)+1)+'위  ·  '+lap+'/'+course.laps+'랩  ·  '
      const last=player.passed?course.gates[(player.passed-1)%n]:null
      if(last?.turn&&distance(game.p,last)<22&&race.flash>0)return standing+'지금 '+last.name
      const name=gate.finish&&lap<course.laps?'다음 랩':gate.name
      const gap=distance(game.p,gate)
      const brake=gate.turn&&game.p.speed>22&&gap<game.p.speed**2/35
      return standing+name+' '+Math.round(gap)+'m'+(brake?'  ·  S 감속':'')
    },
    draw(ctx,w,h){standings(ctx,race,w,h,game.traffic.heat)}
  }
}
