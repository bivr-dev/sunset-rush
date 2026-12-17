import {carState,drive} from '../driving.js'
import {distance} from '../world.js'
import {row,listPanel} from '../life/shop.js'
import {cash} from '../life/state.js'
import {stops,nearestStop,plan,approach,sample,walkOff} from './route.js'
import {journey,driveCab} from './driver.js'
import {drawMeter} from './meter.js'

export {stops}
const districts=[
  ['상점 · 식당',['store','diner','arms','wear']],
  ['주택 · 공공시설',['flat','house','villa','bank','clinic','police']],
  ['자동차 · 나이트라이프',['dealer','shop','club','arcade']],
  ['해변 · 항구',['slip','pier','beach','dock']]
]
const drivers=['패티','올리','마누']
const standing={turn:0,gas:0,hand:true}
const discount=rank=>[10,25,50,100].filter(n=>rank>=n).length*5
export function price(meters,rank){
  const gross=6+Math.ceil(meters/24)
  return Math.floor(gross*(1-discount(rank)/100))
}
function meter(call){
  if(!call.boarded)return 0
  return Math.min(call.fare,price(call.trip.s,call.rank))
}

export function createCab(game,notify=()=>{}){
  const {life,career}=game,s=career.save
  let call=null,departing=null
  const say=(text,sound='menu')=>notify({text,sound})
  const panel=(title,desc,items,back=life.close)=>life.open({...listPanel(title,desc,items),back})
  const riding=()=>!!call?.boarded
  function busy(){
    if(game.traffic.heat)return '경찰을 따돌린 뒤 호출해 주세요'
    if(life.room||game.p.swim||!game.p.onFoot)return '밖으로 나와 도보로 호출하세요'
    if(life.events?.active||life.league?.active||life.side?.active||life.vault?.active||life.story.running||life.story.job||game.taxi.current||career.active||career.results)
      return '진행 중인 임무를 마친 뒤 호출하세요'
    return ''
  }
  function remove(car){
    game.removePark(car)
    car.active=false
  }
  function clearDeparture(){
    if(!departing)return
    remove(departing.car)
    departing=null
  }
  function release(c,pt,leave=false){
    if(game.p===c.car)game.stand(pt)
    if(leave&&!c.car.wreck&&!c.car.burning){
      clearDeparture()
      departing={car:c.car,time:0}
    }else remove(c.car)
    call=null
    career.waypoint=c.previous
  }
  function refund(c,amount){
    if(amount<=0)return
    s.balance=Math.min(9999999,s.balance+amount)
    life.money.record('옐로 캡 잔액 반환',amount)
  }
  function reset(){
    clearDeparture()
    if(!call)return
    if(call.boarded)refund(call,call.fare-meter(call))
    const d=Math.round(call.car.yaw/(Math.PI/2))
    release(call,walkOff(game,call.car,(d%4+4)%4))
  }
  function finish(skipped=false,early=false){
    const c=call
    if(!c?.boarded)return
    const {trip,car,to,destination}=c
    const due=early?meter(c):c.fare
    if(early)refund(c,c.fare-due)
    if(skipped)life.money.advance(Math.ceil((trip.path.length-trip.s)*.13),false)
    const dir=early?((Math.round(car.yaw/(Math.PI/2))%4+4)%4):to.d
    const pt=walkOff(game,skipped?to:car,dir,early?null:destination)
    const toward=Math.atan2(destination.x-pt.x,pt.z-destination.z)
    if(!early)pt.yaw=toward
    release(c,pt,!skipped)
    if(!early&&!c.previous&&distance(pt,destination)>3.45)career.waypoint=destination
    career.persist()
    say((early?'중도 하차':destination.name+' 도착')+'  ·  '+cash(due)+'  ·  6 택시 호출','door')
  }
  function skip(){
    if(!riding())return
    life.close()
    finish(true)
  }
  function cancel(){
    if(!call)return
    life.close()
    if(!riding()){reset();say('택시 호출 취소 · 요금 없음');return}
    const {trip,car}=call
    if(trip.stopAt)return
    const {s,path}=trip
    for(let at=s+Math.max(.2,car.speed**2/16+1.7);at<path.length-2;at+=1.5){
      const p=sample(path,at)
      const straight=Math.max(Math.abs(p.fx),Math.abs(p.fz))>.985
      const between=Math.max(Math.abs(p.x-Math.round(p.x/96)*96),Math.abs(p.z-Math.round(p.z/96)*96))
      if(straight&&between>18){
        trip.stopAt=at
        say('기사님이 안전한 길가에 세웁니다','station')
        return
      }
    }
    say('곧 목적지입니다')
  }
  function book(destination){
    if(call)return
    const reason=busy()
    if(reason)return say(reason)
    clearDeparture()
    const from=nearestStop(game,game.p)
    const to=nearestStop(game,destination)
    if(!from||!to)return say('큰길 가까이에서 다시 불러 주세요')
    if(distance(from,to)<10||distance(game.p,destination)<17)return say('가까운 거리입니다. 걸어갈 수 있어요')
    const route=plan(from,to)
    const rank=s.rank
    const fare=price(route.length,rank)
    if(fare>s.balance)return say('현금 '+cash(fare-s.balance)+' 부족 · 은행에서 출금하세요','lose')
    const origin=approach(game,from)
    if(!origin)return say('도로가 막혔습니다. 잠시 뒤 다시 호출하세요')
    const car=game.addPark(carState({id:'yellow-cab',active:true,kind:'taxi',paint:0xffbe27,
      x:origin.x,z:origin.z,yaw:origin.yaw,locked:true,cabDriver:true,hp:100}))
    const trip=journey(plan(origin,from))
    const driver=drivers[Math.floor(s.clock/120)%3]
    call={from,to,car,driver,destination,rank,fare,route,trip,boarded:false,ready:false,
      wait:0,previous:career.waypoint,goal:{...from.curb,name:'옐로 캡 승차장'}}
    career.waypoint=null
    life.close()
    say(driver+' 기사가 출발했습니다  ·  승차장으로 이동하세요','station')
  }
  function nearby(){
    return distance(game.p,call.goal)<5.5||distance(game.p,call.car)<5.9
  }
  function board(){
    if(!call?.ready||riding()||!nearby())return
    const c=call
    if(!life.money.pay(c.fare,'옐로 캡 · '+c.destination.name))return
    c.trip=journey(c.route)
    c.boarded=true
    c.goal={...c.to.curb,name:c.destination.name}
    game.mount(c.car)
    say(c.driver+'   “'+c.destination.name+'까지 모실게요.”','door')
  }
  function prompt(){
    if(!call)return null
    if(riding())return {key:'E',name:'중도 하차',run:cancel}
    if(call.ready&&nearby())return {key:'E',name:'옐로 캡 탑승 · '+cash(call.fare),run:board}
    return null
  }
  function browse(index){
    const [label,ids]=districts[index]
    const from=nearestStop(game,game.p)
    if(!from)return say('도로 가까이에서 호출하세요')
    const items=ids.map(id=>{
      const place=stops.find(p=>p.id===id),to=nearestStop(game,place)
      const close=!to||distance(from,to)<10||distance(game.p,place)<17
      const length=close?0:plan(from,to).length
      const walk=to?Math.round(distance(place,to.curb)):0
      const last=walk>10?' · 내린 뒤 도보 '+walk+'m':''
      const hint=close?'도보로 갈 수 있습니다.':'택시 '+Math.round(length)+'m'+last+'  ·  E 탑승  Space 건너뛰기'
      if(close)return row(place.name,()=>{life.close();life.story.go(place)},'길 안내',hint,'pin')
      return row(place.name,()=>book(place),cash(price(length,s.rank)),hint,'cab')
    })
    items.push(row('지역 목록',open))
    panel(label,'평판 할인 '+discount(s.rank)+'%  ·  탑승할 때 요금을 냅니다.',items,open)
  }
  function open(){
    if(call){
      const items=[row('계속 이용하기',life.close)]
      if(riding())items.push(row('목적지까지 건너뛰기',skip,cash(call.fare),'현재 요금을 유지하고 이동 시간을 보냅니다.'))
      items.push(row(riding()?'가까운 길가에 하차':'호출 취소',cancel,riding()?cash(meter(call)):'무료',
        riding()?'하차 시점의 미터 요금만 내고 차액을 돌려받습니다.':'탑승 전 취소는 무료입니다.'))
      return panel('옐로 캡 · '+call.driver,call.destination.name,items)
    }
    const reason=busy()
    if(reason)return say(reason)
    const items=districts.map(([label,ids],i)=>row(label,()=>browse(i),ids.length+'곳',
      ids.map(id=>stops.find(p=>p.id===id).name).join(' · '),'cab'))
    items.push(row('돌아가기',life.close))
    panel('옐로 캡 호출','6 빠른 호출  ·  행선지 선택  ·  평판 할인 '+discount(s.rank)+'%',items)
  }
  function controls(dt){
    if(!riding())return standing
    return driveCab(game,call.car,call.trip,dt)
  }
  function depart(dt){
    if(!departing)return
    const {car}=departing
    departing.time+=dt
    if(departing.time>5.2||car.wreck||car.burning){clearDeparture();return}
    const f={x:Math.sin(car.yaw),z:-Math.cos(car.yaw)}
    const point={x:car.x+5*f.x,z:car.z+5*f.z}
    if(game.cars.some(c=>c!==car&&c.active&&distance(point,c)<4.3)||distance(point,game.p)<3||
      game.field.collides(point,1.93)){car.speed=0;return}
    drive(car,{turn:0,gas:departing.time>.8&&car.speed<7?1:0},dt)
    game.field.resolve(car,game.cars)
  }
  function tick(dt){
    depart(dt)
    if(!call)return
    const {car,trip}=call
    if(game.traffic.heat||car.wreck||car.burning||!car.active||riding()&&game.p!==car||
       !riding()&&(!game.p.onFoot||life.room||life.events?.active||life.league?.active||life.story.running)){
      reset();say('택시 운행이 중단됐습니다','lose');return
    }
    if(!riding()){
      if(call.ready){
        call.wait+=dt
        if(call.wait>85||distance(game.p,call.goal)>128){reset();say('기다리던 택시가 떠났습니다')}
        return
      }
      const input=driveCab(game,car,trip,dt,true)
      drive(car,input,dt)
      game.field.resolve(car,game.cars)
      if((distance(car,call.from)<1.5||trip.blocked>2&&distance(car,call.from)<8)&&Math.abs(car.speed)<.73){
        car.speed=car.steer=car.slip=0
        call.ready=true
        call.goal={...walkOff(game,car,call.from.d),name:'옐로 캡 승차장'}
        say(call.driver+'   “여기예요! 노란 지붕등 보이시죠?”','horn')
      }else if(trip.time>35){reset();say('도로가 막혀 배차가 취소됐습니다')}
      return
    }
    const left=(trip.stopAt??trip.path.length)-trip.s
    if(left<1.6&&Math.abs(car.speed)<.6){finish(false,!!trip.stopAt);return}
    if(!trip.spoke&&!trip.stopAt&&trip.time>8&&left>64&&Math.abs(car.speed)>7){
      const story=call.destination.id==='dock'?'서쪽 부두에 도착하면 컨테이너가 보일 거예요.':
        life.settings.rain>.5?'비 오는 날은 모퉁이에서 두 번 멈춥니다.':
        life.settings.night?'이 시간이면 미라지에 불이 들어오죠.':
        car.x> -20?'해안도로에서 보면 관람차가 참 예뻐요.':'라디오에서 신청곡이 나올 때가 됐는데.'
      say(call.driver+'   “'+story+'”','station')
      trip.spoke=true
    }
    trip.stalled=car.speed<.36&&trip.reason!=='신호 대기'?trip.stalled+dt:0
    if(trip.stalled>14&&!trip.warned){trip.warned=true;say('정체 중  ·  Space로 이동 건너뛰기 가능')}
  }
  return {open,tick,controls,prompt,skip,cancel,reset,
    draw(ctx,w,h){if(call)drawMeter(ctx,call,w,h,meter(call))},
    get active(){return !!call},
    get riding(){return riding()},
    get current(){return call},
    get goal(){return call?.goal||null},
    get instruction(){
      if(!call)return ''
      if(!riding())return call.ready?(nearby()?call.destination.name+'  ·  6 예약 관리':'승차장 가까이 이동하세요'):'승차장에서 택시 기다리기  ·  '+Math.ceil(distance(call.car,call.from))+'m'
      if(call.trip.stopAt)return '가까운 길가에 하차 중'
      const next=call.trip.path.lights.find(l=>!l.entered)
      const info=next?['직진','우회전','유턴','좌회전'][next.turn]+' '+Math.ceil(Math.max(0,next.s-call.trip.s))+'m':'목적지 접근'
      return call.destination.name+'  ·  '+(call.trip.reason||info)
    }}
}
