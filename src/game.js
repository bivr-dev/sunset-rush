import {XS,ZS,PI,SPAWN,clamp,damp,distance,angleDelta,snapToRoad,random,LIMITS} from './world.js'
import {collisionField} from './collision.js'
import {createTraffic} from './traffic.js'
import {drive,carState,fleet} from './driving.js'
import {createCareer,jobs,catalog,paints,profile} from './career.js'
import {route} from './route.js'
import {stunt,walkRamp} from './stunts.js'
import {createTaxi} from './taxi.js'
import {createBonus} from './bonus.js'

function sideStreets(field) {
  const cars=[]
  const colors=[0x8538be,0x21c6be,0xff6b48,0x4b8fed,0xf3ac2a,0xed5a8b,0xffefdb]
  const r=random(74)
  for(const x of XS)for(const z of ZS.slice(0,-1)){
    const first=x===0&&z===192
    if(!first&&r()<.51)continue
    const side=x===0||r()>.44?-1:1
    const pt={x:x+side*11.35,z:first?246:z+31+Math.round(r()*33)}
    if (field.collides(pt,1.32) || field.collides({...pt,z:pt.z-1.9},1.32) || field.collides({...pt,z:pt.z+1.9},1.32))continue
    const kind=first?'classic':['sedan','classic','van','comet','taxi'][r()*5|0]
    const paint=first?0x19cdb5:colors[colors.length*r()|0]
    cars.push(carState({...pt,kind,paint,yaw:side<0?PI:0,id:'park-'+cars.length,active:true}))
  }
  return cars
}

export function createGame(solids,notify=()=>{},save=profile(),store=()=>{}) {
  const career=createCareer(save,notify,store)
  const field=collisionField(solids)
  const taxi=createTaxi(career,field,notify)
  const bonus=createBonus(career,notify)
  const traffic=createTraffic({xs:XS,zs:ZS,solids})
  const owned=carState({...SPAWN,paint:save.paint,kind:save.kind})
  owned.id='rio'
  owned.active=true
  const parking=[owned,...sideStreets(field)]
  const cars=[...traffic.cars,...parking]
  const view={style:0,orbit:0,tilt:0,shake:0}
  let player=owned,lastRide=owned, time=0, impactCooldown=0, runningSteps=0
  let lastHeat=0, fast=0, pursuitTime=0
  let path=[], pathGoal, pathX, pathZ
  function currentRoute(){
    const goal=core.objective||career.waypoint
    if(goal&&(goal.x>53||player.x>53))return [goal]
    if(!goal)return []
    if(goal!==pathGoal||player.x!==pathX||player.z!==pathZ){
      path=route(player,goal,solids)
      pathGoal=goal;pathX=player.x;pathZ=player.z
    }
    return path
  }
  const sound=name=>notify({sound:name})
  function say(text,sfx='menu',tone='aqua'){notify({text,sound:sfx,tone})}
  function adjacent() {
    if(!player.onFoot)return null
    let gap=4.3, nearest=null
    for(const car of cars){
      if(!car.active || car.kind==='ambulance'||car.kind==='firetruck'||car.wreck||car.burning||car.locked|| car.kind==='patrol'&&traffic.cars.includes(car)|| Math.abs(car.speed)>4)continue
      const d=distance(car,player)
      if(d<gap||(!nearest&&car.kind==='boat'&&d<(Math.abs(player.z-195)<3.5&&player.x>48.7?8.95:6.8))){gap=d;nearest=car}
    }
    return nearest
  }
  function exitPoint(car) {
    for(const [x,z] of [[-1.9,.1],[1.9,.1],[-1.95,1.27],[1.95,1.27],[0,3.16],[0,-3.16]]) {
      const pt={x:car.x+Math.cos(car.yaw)*x-Math.sin(car.yaw)*z,z:car.z+Math.cos(car.yaw)*z+Math.sin(car.yaw)*x}
      if(field.collides(pt,.55)||cars.some(c=>c!==car && c.active && distance(pt,c)<2.43))continue
      if(pt.x<LIMITS.west+.5 || pt.x>(Math.abs(pt.z)<10?LIMITS.pier:LIMITS.east)-.5 ||Math.abs(pt.z)>398)continue
      return pt
    }
  }
  function switchMode(){
    if(player.height>.2)return
    if(!player.onFoot) {
      if(player.kind==='boat')return core.life?.marine?.disembark()
      if(Math.abs(player.speed)>7)return say('속도를 줄이면 내릴 수 있어요')
      const spot=exitPoint(player)
      if(!spot)return say('문 옆에 공간이 필요해요')
      Object.assign(player,{speed:0,steer:0,brake:false,boost:false,drifting:false,slip:0})
      lastRide=player
      player={...spot,id:'walker',onFoot:true,yaw:lastRide.yaw,faceYaw:lastRide.yaw,height:0,vy:0,speed:0}
      sound('door')
    }else{
      const next=adjacent()
      if(!next)return say('멈춰 있는 차 가까이에서 타세요')
      if(traffic.cars.includes(next)){
        next.active=false
        player=carState({...next,id:'ride-'+next.id,active:true})
        parking.push(player)
        cars.push(player)
        traffic.provoke(Math.max(1,traffic.heat))
        say('주행 중인 차를 타서 경찰이 출동했습니다','chase','alert')
      }else{
        player=next
        say(core.life?.rideName?.(player.kind)||fleet[player.kind].name,'door')
      }
      lastRide=player
    }
    view.orbit=0;view.tilt=0
  }
  function walk(dt,p,input) {
    if(p.rollCooldown>0)p.rollCooldown=Math.max(0,p.rollCooldown-dt)
    if(p.swim)p.rollTime=0
    if(p.rollTime>0){
      const phase=1-(p.rollTime-dt*.5)/.58
      p.speed=8.8*Math.sqrt(Math.max(0,Math.sin(Math.PI*phase)))
      p.x+=Math.sin(p.rollYaw)*p.speed*dt
      p.z-=Math.cos(p.rollYaw)*p.speed*dt
      p.faceYaw=p.rollYaw
      p.rollTime=Math.max(0,p.rollTime-dt)
      walkRamp(p)
      if(!p.rollTime){p.speed=0;sound('land')}
      return
    }
    const moving=input.turn||input.gas
    p.yaw+=(input.look||0)*dt*2.3
    const angle=p.yaw+Math.atan2(input.turn,input.gas)
    const pace=p.swim?(input.boost?5.65:3.75):p.crouch?2.95:input.aim?3.2:input.boost?8.2:4.5
    p.speed=damp(p.speed,moving?pace*Math.min(1,Math.hypot(input.turn,input.gas)):0,16,dt)
    if(input.aim||input.fire||input.melee)p.faceYaw=p.yaw
    else if(moving)p.faceYaw+=angleDelta(p.faceYaw,angle)*(1-Math.exp(-20*dt))
    const dir=moving?angle:p.faceYaw
    p.x+=Math.sin(dir)*p.speed*dt
    p.z-=Math.cos(dir)*p.speed*dt
    if(p.swim)return
    walkRamp(p)
    if(p.vy||p.height) {
      p.vy-=19*dt
      p.height+=p.vy*dt
      if(p.height<=0) {
        p.height=p.vy=0
        sound('land')
      }
    }else{
      runningSteps+=dt*p.speed
      if(runningSteps>(p.speed>5?2.15:1.45)){runningSteps=0;sound('step')}
    }
  }
  function relocate(point) {
    bonus.reset()
    if(career.active?.jumping)career.active.jumping=false
    if(taxi.current)taxi.cancel()
    const actor=player.onFoot?lastRide:player
    const spot=point||safeReturn(actor)
    player=actor
    Object.assign(actor,carState({x:spot.x,z:spot.z,yaw:spot.yaw||0,paint:actor.paint,kind:actor.kind}),{empty:false,rampHeight:0})
    Object.assign(view,{snap:true,orbit:0,tilt:0,shake:0})
    fast=0
  }
  function safeReturn(actor) {
    const road=snapToRoad(player.x,player.z)
    const dx=Math.sin(road.yaw),dz=-Math.cos(road.yaw)
    for(const d of [0,7,-7,14,-14,21,-21,28,-28]) {
      const pt={x:road.x+dx*d,z:road.z+dz*d,yaw:road.yaw}
      if(pt.x<XS[0]||pt.x>6||Math.abs(pt.z)>389||field.collides(pt,2))continue
      if(!cars.some(c=>c!==actor&&c.active&&distance(c,pt)<6))return pt
    }
    return road
  }
  function startJob(index) {
    if(!jobs[index]||traffic.heat||career.active||taxi.current)return false
    const job=career.start(index,player.onFoot?lastRide.kind:player.kind)
    traffic.clear()
    relocate(job.start)
    if(job.heat)traffic.provoke(job.heat)
    lastHeat=0
    return true
  }
  function equip(kind,paint) {
    if(traffic.heat||career.active||taxi.current)return false
    const item=catalog.find(it=>it.kind===kind)
    if(!item || !paints.includes(paint))return false
    if(!save.owned.includes(kind)){
      if(kind==='patrol'||save.balance<item.price)return false
      save.owned.push(kind)
      save.balance-=item.price
    }
    const actor=player.onFoot?lastRide:player
    if(player.onFoot)relocate()
    actor.kind=save.kind=kind
    actor.paint=save.paint=paint
    actor.fuel=1
    actor.empty=false
    career.persist()
    say(fleet[kind].name+'  출고 완료','coin')
    return true
  }
  function action(k){
    if(k==='KeyJ'){
      if(taxi.current)return taxi.cancel()
      if(player.kind!=='taxi')return say('차고에서 옐로 캡을 선택하세요')
      if(traffic.heat||career.active)return say('추격이나 임무가 끝나면 영업할 수 있어요')
      return taxi.request(player)
    }
    if(k==='Enter'&&!career.active){
      if(taxi.current)return say('먼저 승객을 목적지까지 데려다주세요')
      if(career.results){career.clearResult();return}
      if(traffic.heat)return say('추격을 따돌리고 임무를 시작하세요')
      startJob(career.suggested(player))
    }
    if(k==='KeyE')switchMode()
    if(k==='KeyT'){
      relocate()
      say('가까운 도로로 돌아왔습니다')
    }
    if(k==='KeyV' && !player.onFoot){
      view.style=(view.style+1)%3
      say(['추적 카메라','높은 카메라','범퍼 카메라'][view.style])
    }
    if(k==='KeyH'){
      traffic.provoke(traffic.heat+1)
      sound('horn')
    }
    if(k==='KeyB')sound('horn')
    if(k==='Space' && player.onFoot && !player.swim && !player.height && !player.vy){
      player.vy=6.65
      sound('jump')
    }
  }
  function tick(dt,input) {
    time+=dt
    impactCooldown-=dt
    view.rear=!player.onFoot&&input.rear
    const p=player
    if(p.onFoot)walk(dt,p,input)
    else if(p.wreck){p.speed=0;p.boost=false;p.drifting=false}
    else if(p.kind==='boat')core.life?.marine?.drive(p,input,dt)
    else{
      const boosting=p.boost
      drive(p,core.life?.league?.grid?{gas:0,turn:0,boost:false,hand:false}:input,dt)
      if(!boosting&&p.boost)sound('boost')
    }
    const launch=!p.swim&&p.kind!=='boat'&&!p.wreck&&stunt(p)
    if(launch)sound('jump')
    if(p.air>0&&p.height<=0){
      const airtime=p.air
      p.air=0
      sound('land')
      view.shake=.44
      if(airtime>.75 && career.active?.job.kind!=='stunt'){
        const prize=Math.round(airtime*10)*5
        career.deposit(prize)
        say('점프  '+airtime.toFixed(1)+'초    +$'+prize,'coin')
      }
    }
    traffic.step(dt,p,parking,core.life)
    const water=core.life?.marine?.boundary?.(p,dt)
    const impact=water||p.kind==='boat'?{force:0}:field.resolve(p,cars)
    let force=0
    if(impactCooldown<=0 && impact.force>5){
      force=impact.force
      const other=impact.other
      impactCooldown=.7
      view.shake=clamp(impact.force*.021)
      sound('hit')
      if(!p.onFoot)core.life?.combat?.impact(p,force,other)
      else if(other)core.life?.combat?.damage(Math.min(45,force*1.4),other)
      if(other?.kind&&!other.leagueRacer&&!core.life?.cab?.riding&&impact.force>13)traffic.provoke(traffic.heat+1)
    }
    if(!traffic.heat) {
      fast=!core.life?.league?.active&&!core.life?.cab?.riding&&p.speed>39?fast+dt:0
      if(fast>1.85){traffic.provoke(1);fast=0}
    }
    if(traffic.heat){
      if(!lastHeat){say('경찰 추격 시작','chase','alert');pursuitTime=0}
      pursuitTime+=dt
    }else if(lastHeat){
      career.escape(lastHeat)
    }
    if(traffic.busted>=1){
      if(core.life)core.life.fall('arrest')
      else {traffic.clear();relocate(SPAWN);career.arrest()}
    }else{
      bonus.tick(player,traffic.cars,dt,impact.force,career.active||career.results||taxi.current)
      career.step(player,dt,!traffic.heat&&lastHeat>0,launch)
      if(career.results?.completed&&career.results.age===0)traffic.clear()
      taxi.tick(player,dt,force)
    }
    lastHeat=traffic.heat
  }
  const snapshot=()=>({
    mode:player.onFoot?'foot':'drive',screen:'play',
    x:+player.x.toFixed(2),z:+player.z.toFixed(2),
    direction:'north is -z, east is +x',yaw:player.yaw,
    height:+player.height.toFixed(2),speed:+player.speed.toFixed(2),kmh:Math.round(Math.abs(player.speed)*3.6),
    cash:save.balance,tapes:save.tapes,records:save.best,waypoint:career.waypoint,
    mission:career.active&&{id:career.active.job.id,step:career.active.next+1,time:+career.active.elapsed.toFixed(2),target:career.goal},
    ghost:career.active?.trial&&{name:career.active.trial.name,target:career.active.trial.target,delta:career.active.trial.delta?.value},
    result:career.results?.won,car:player.kind,closeCar:adjacent()?.kind,heat:traffic.heat,
    bonus:bonus.display,record:save.combo,rides:save.rides,fare:taxi.current&&{target:taxi.current.stop.name,boarded:taxi.current.boarded,
      remaining:Math.round(distance(taxi.current.stop,player)),tip:taxi.current.extra},
    escape:+traffic.escape.toFixed(2),busted:+traffic.busted.toFixed(2)
  })
  function stand(pt) {
    if(!player.onFoot){lastRide=player;player.speed=0;player.boost=player.drifting=false}
    const yaw=pt.yaw||0
    player={x:pt.x,z:pt.z,id:'walker',onFoot:true,yaw,faceYaw:yaw,speed:0,height:0,vy:0,swim:!!pt.swim}
    Object.assign(view,{snap:true,orbit:0,tilt:0})
  }
  function mount(car){
    if(!car.active||car.wreck)return
    lastRide=player=car
    Object.assign(view,{snap:true,orbit:0,tilt:0})
  }
  function addPark(car){
    if(!parking.includes(car))parking.push(car)
    if(!cars.includes(car))cars.push(car)
    return car
  }
  function removePark(car){
    if(player===car||!parking.includes(car))return false
    parking.splice(parking.indexOf(car),1)
    if(cars.includes(car))cars.splice(cars.indexOf(car),1)
    if(lastRide===car)lastRide=owned
    return true
  }
  const core={forgetPursuit(){lastHeat=0;fast=0},field,traffic,cars,view,tick,walk,action,adjacent,relocate,snapshot,career,startJob,equip,jobs,taxi,bonus,stand,mount,addPark,removePark,parking,owned,solids,
    get balance(){return save.balance},get tapes(){return career.remaining},
    get objective(){return career.goal||taxi.current?.stop||(!career.active&&!career.waypoint?core.life?.goal:null)},get waypoint(){return career.waypoint},
    get route(){return currentRoute()},
    get p(){return player},get time(){return time},get lastRide(){return lastRide},get pursuitTime(){return pursuitTime}}
  return core
}
