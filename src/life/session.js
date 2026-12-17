import {initCombat,createCombat,weapons} from '../action/index.js'
import {createSociety} from '../people/society.js'
import {distance,clamp,damp} from '../world.js'
import {createGame} from '../game.js'
import {lifeProfile,createEconomy,addresses,cash,clockText,rideNames} from './state.js'
import {createStory,pier} from './story.js'
import {createShop} from './shop.js'
import {createResponse} from '../response/index.js'
import {createPostcards} from '../postcards/index.js'
import {sights} from '../postcards/state.js'
import {createIsland} from '../island/index.js'
import {createVault} from '../vault/index.js'
import {createRange} from '../range/index.js'
import {countStamps,stamps,stampGoal} from './stamps.js'
import {createSide} from '../side/index.js'
import {createNeighborhood} from './neighborhood.js'
import {createCab} from '../dispatch/index.js'
import {createLeague} from '../league/index.js'
import {createEstate} from '../estate/index.js'
import {createEvents} from '../events/index.js'
import {islandAt,jetties,onDeck} from '../marine/chart.js'
import {createMarine} from '../marine/index.js'
import {createHockey} from '../hockey/index.js'
import {createMinigames} from './minigames.js'
import {createPanels} from './panels.js'

export function createSession(solids,notify,settings,lib){
  const raw=lib.data
  const s=lifeProfile(raw)
  initCombat(s,raw)
  const game=createGame(solids,notify,s,()=>save('auto'))
  const {career,traffic,view,owned}=game
  const say=(text,sound='menu',tone)=>notify({text,sound,tone})
  let awarded=countStamps(s),nextCount=0
  let wait=0,weather=0,ambience=0,justShot=0,committed=false
  const life=game.life={
    sights,room:null,hidden:false,panel:null,activity:null,started:false,eating:0,credits:false,
    uiTime:0,transition:null,settings,lib,say,crime,emergency,fall,saveManual,save,open,close,begin,tick,key,describe,prompt,
    setRaceSky(clock,rain){s.clock=clock;s.rain=rain;weather=0;climate(0,true)},
    get clean(){return settings.clean||!!life.postcards?.shooting||!!life.capture},
    get offshore(){
      const p=game.p
      return !!(p.x>60&&p.onFoot&&!p.swim&&!life.room&&(islandAt(p)||jetties.some(q=>q.x>120&&onDeck(p,q,.6))))
    },
    get paused(){return !!life.panel},
    get sneaking(){return !!(game.p.onFoot&&game.p.crouch&&!game.p.swim)},
    get goal(){return life.story?.goal},
    get activityDriver(){return life.activity?.type==='range'?life.range:life.activity?.type==='vault'?life.vault:life.activity?.type==='hockey'?life.hockey:life.mini},
    rideName:k=>rideNames[k],get shot(){return justShot>0}
  }
  life.society=createSociety(game,notify)
  life.people=life.society.people
  life.hurtNPC=life.society.hurtNPC
  life.combat=createCombat(game,ev=>{
    if(['pistol','shotgun','smg','silver'].includes(ev.sound))justShot=2
    notify(ev)
  })
  life.response=createResponse(game,notify)
  life.money=createEconomy(game,notify)
  life.story=createStory(game,notify)
  life.marine=createMarine(game,notify)
  life.island=createIsland(game,notify)
  life.shop=createShop(game,notify)
  life.estate=createEstate(game,notify)
  life.mini=createMinigames(game,notify)
  life.hockey=createHockey(game,notify)
  life.panels=createPanels(game,notify,settings,lib)
  life.events=createEvents(game,notify)
  life.league=createLeague(game,notify)
  life.cab=createCab(game,notify)
  life.postcards=createPostcards(game,notify)
  life.neighborhood=createNeighborhood(game,notify)
  life.side=createSide(game,notify)
  life.vault=createVault(game,notify)
  life.range=createRange(game,notify)
  const home=addresses[s.home]
  const initial=home||{x:-13.9,z:266.7,yaw:0}
  const point=s.position&&!game.field.collides(s.position,.55)?s.position:initial
  if(s.fleet[s.kind].hp>0&&point.driving&&!game.field.collides(point,1.6)){
    life.shop.assign(s.kind,point,true)
    game.mount(owned)
  }else{
    game.stand(point)
    const original=!s.position&&!home
    const parked=s.parked&&!game.field.collides(s.parked,1.05)&&distance(s.parked,point)>1.46?s.parked:null
    life.shop.assign(s.kind,parked||(original?{x:-9.95,z:270.45,yaw:.242}:life.shop.parkSpot(point)),true)
  }
  life.shop.restoreRoom(s.indoor)
  if(s.island.onShore&&!life.room)life.island?.restore()
  if(!life.room&&s.wanted)traffic.provoke(s.wanted)
  climate(0,true)
  if(lib.resume)begin()
  else life.panels.title()
  return game

  function open(panel,selection){
    life.panel=panel
    panel.selected=clamp(selection??panel.selected??0,0,Math.max(0,panel.items.length-1))
    panel.at=life.uiTime
    life.onPanel?.(true)
    if(life.started)notify({sound:'menu'})
  }
  function close(){
    life.panel=null
    life.onPanel?.(false)
  }
  function begin(){
    life.started=true
    life.began=life.uiTime
    close()
    view.snap=true
    if(!s.opened&&!s.stage)say('수리   “리오! 앞에 있는 웨이브로 와!”','station')
    if(lib.temporary)say('저장 공간을 사용할 수 없어 이번 플레이만 유지됩니다')
    save('auto')
  }
  function save(slot){
    if(!life.started||s.hp<=0||life.transition&&!committed)return false
    const p=game.p
    if(!p.swim&&p.kind!=='boat'&&p.x<=53&&!career.active&&!life.league?.active&&!life.cab?.riding){
      s.position={x:p.x,z:p.z,yaw:p.yaw,driving:p===owned&&!p.wreck&&!p.burning}
    }
    if(!career.active&&!life.league?.active&&owned.active&&!owned.loaner){
      s.parked={x:owned.x,z:owned.z,yaw:owned.yaw}
    }
    const room=life.room,job=life.story.job
    s.island.onShore=!!life.island?.ashore
    s.indoor=room&&room.place.id!=='garage'?{id:room.place.id,x:room.p.x,z:room.p.z,yaw:room.p.faceYaw}:null
    s.order=job?{from:job.origin.id,to:job.target.id,remaining:job.time,pay:job.pay}:null
    s.wanted=career.active||life.league?.active?0:traffic.heat
    life.shop.remember()
    s.savedAt=new Date().toISOString()
    wait=9
    const saved=lib.write(slot,s)
    if(saved)life.savedAt=life.uiTime
    return saved
  }
  function saveManual(){
    if(traffic.heat||life.story.running||game.career.active||life.league?.active||life.side?.active||life.vault?.active||life.events.active||life.cab.active||game.taxi.current)return say('진행 중인 추격이나 거리 임무를 마쳐 주세요')
    const ok=save('slot')
    if(ok){save('auto');close()}
    say(ok?'기록을 수동 보관함에 저장했습니다':'저장 공간을 확인해 주세요',ok?'coin':'lose')
  }
  function crime(level,source){
    if(life.transition)return
    traffic.provoke(Math.min(5,level),source)
    life.lastCrime=game.time
    life.hidden=false
    life.response?.report?.(source)
  }
  function emergency(type,pt){life.response?.dispatch(type,pt)}
  function fall(kind){
    if(life.transition)return
    const arrest=kind==='arrest'
    const fee=Math.min(s.balance,arrest?150:95)
    const place=arrest?addresses.police:addresses.clinic
    life.transition={kind,at:life.uiTime,fee,place}
    committed=false
    traffic.clear()
    game.forgetPursuit()
    life.story.cancel()
    life.response?.reset()
    life.events?.reset()
    life.side?.reset()
    life.vault?.reset()
    life.league?.reset()
    life.cab?.reset()
    life.society.clearEnemies()
    career.cancel()
    game.p.speed=0
    life.room=life.activity=null
    life.hidden=false
    life.money.pay(fee,arrest?'벌금':'구급 이송')
    if(arrest)s.busts++
    else s.deaths++
    notify({sound:'lose'})
  }
  function revive(){
    const t=life.transition
    if(!committed&&life.uiTime-t.at>=1.3){
      committed=true
      s.hp=100
      if(t.kind!=='arrest')s.armor=0
      life.money.advance(t.kind==='arrest'?180:120,false)
      life.combat.reset()
      game.stand({...t.place,yaw:t.place.yaw})
      save('auto')
    }
    if(life.uiTime-t.at>3.2)life.transition=null
  }
  function climate(dt,instant=false){
    const h=s.clock/60
    const dusk=clamp(Math.max((h-18.5)/1.6,(6.3-h)/1.4))
    const day=clamp(Math.min((h-6.2)/1.9,(17.4-h)/2.3))
    settings.dusk=instant?dusk:damp(settings.dusk,dusk,2.65,dt)
    settings.daylight=instant?day:damp(settings.daylight||0,day,2,dt)
    settings.night=dusk>.49
    settings.shower=s.rain
    settings.rain=instant?Number(s.rain):damp(settings.rain,Number(s.rain),1.04,dt)
    if(settings.rain<.002)settings.rain=0
    if(settings.dusk<.002)settings.dusk=0
  }
  function cycleTime(){
    const h=s.clock/60
    s.clock=h<6||h>=20?590:h<15?1055:1280
    say(clockText(s.clock)+'  ·  '+(s.clock===590?'해 뜬 해안':s.clock===1055?'붉은 노을':'네온의 밤'))
    save('auto')
  }
  function shower(){
    s.rain=!s.rain
    weather=0
    say(s.rain?'애저만에 소나기가 내립니다':'비가 그쳤습니다')
  }
  function friendly(range){
    const n=life.society.nearest(range)
    return n&&!n.alerted&&n.role==='civilian'&&!['negative','vault'].includes(n.tag)&&!['flee','call','defend','down'].includes(n.state)?n:null
  }
  function talk(n){return life.neighborhood.chat(n)}
  function prompt(){
    const p=game.p,room=life.room
    const special=life.vault?.prompt()||life.island?.prompt()
    if(special)return special
    if(room){
      const near=room.near
      if(!near)return null
      const mission=near.id==='counter'&&life.story.contact(room.place)
      return {key:'E',name:mission?.name||near.name,run:()=>life.shop.inside(near.id)}
    }
    const cab=life.cab.prompt()
    if(cab)return cab
    const quest=life.side?.prompt()||life.story.prompt()
    if(quest)return quest
    if(!p.onFoot)return {key:'E',name:p.kind==='boat'?'보트에서 내리기':'내리기',run:()=>game.action('KeyE')}
    const favor=life.neighborhood.hint()
    if(favor)return favor
    const door=life.shop.door()
    if(door)return door
    const event=life.events?.prompt()
    if(event)return event
    if(!p.swim&&!(p.x>44&&Math.abs(p.z-195)<4.2)&&(distance(p,pier)<8||p.x>46&&p.x<55&&Math.abs(p.z)>12&&distance(p,life.marine?.boat||pier)>7)){
      return {key:'E',name:'낚싯줄 던지기',run:()=>life.mini?.play('fish')}
    }
    const car=game.adjacent(),person=friendly(3.8)
    if(person?.friend&&s.stage===0&&!s.pickup&&!s.opened)return {key:'E',name:'수리와 대화',run:()=>talk(person)}
    if(car&&(!person||distance(p,car)<distance(p,person)+1.1||car.kind==='boat')){
      return {key:'E',name:(rideNames[car.kind]||'차량')+' 타기',run:()=>game.action('KeyE')}
    }
    if(person)return {key:'E',name:person.name+' · 대화',run:()=>talk(person)}
    if(car)return {key:'E',name:'차량 탑승',run:()=>game.action('KeyE')}
    return null
  }
  function boostHeal(){
    for(const k of ['kit','meal','burger','taco','soda'])if(s.items[k])return life.money.use(k)
    say('먹을 것과 구급 가방을 상점에서 구할 수 있어요')
  }
  function key(k,input={}){
    if(life.transition||life.capture)return
    if(life.activity){life.activityDriver.key(k);return}
    if(life.panel?.type==='postcards')return life.postcards.key(k)
    if(life.panel){life.panels.key(k);return}
    const p=game.p
    if(k==='KeyP'||k==='Escape')return life.panels.pause()
    if(k==='Tab'||k==='KeyO')return life.panels.phone()
    if(k==='KeyM')return life.panels.map()
    if(k==='Slash')return life.panels.passport(life.close)
    if(k==='Backquote')return life.neighborhood.paper()
    if(k==='Digit7')return life.side?.open()
    if(k==='Digit8')return life.postcards.camera()
    if(k==='Digit6')return life.cab.open()
    if(k==='Digit9')return life.cab.active?life.cab.open():life.league.open()
    if(k==='Digit0')return life.cab.active?life.cab.open():life.events.board()
    if(k==='KeyG')return boostHeal()
    if(k==='KeyY')return shower()
    if(k==='KeyN')return cycleTime()
    if(k==='KeyU')return life.panels.mute()
    if(k==='KeyF'){settings.clean=!settings.clean;return}
    if(life.cab.riding){
      if(k==='Space')return life.cab.skip()
      if(k==='Enter')return life.cab.open()
      if(!['KeyE','KeyV','KeyR'].includes(k))return
    }
    if(p.rollTime>0)return
    if(k==='Space'&&p.onFoot&&!life.room&&!p.swim&&!p.height&&!p.vy&&(input.aim||p.crouch||input.melee)){
      if(p.rollCooldown>0)return
      const turn=input.turn||0,gas=input.gas||0
      p.rollYaw=p.yaw+(turn||gas?Math.atan2(turn,gas):0)
      p.rollTime=.58
      p.rollCooldown=1.35
      notify({sound:'dodge'})
      return
    }
    if(k==='KeyE'){
      const option=prompt()
      if(option)option.run()
      else if(!life.room&&!p.swim)game.action('KeyE')
      return
    }
    if(life.room)return
    if(k==='KeyT'){
      const returnSea=p.swim||p.kind==='boat'||life.offshore
      const restartSea=returnSea&&life.story.running&&s.stage===6
      if(traffic.heat||(life.story.running&&!restartSea)||career.active||game.taxi.current||life.league.active||life.side?.active||life.vault?.active||life.cab.active)return say('추격이나 임무 중에는 견인할 수 없습니다')
      if(returnSea){
        if(restartSea)life.story.flush()
        if(!p.onFoot)p.speed=0
        game.stand({x:49,z:195,yaw:Math.PI/2})
        return say(restartSea?'선착장 복귀  ·  보트를 타면 첫 부표부터 다시 시작합니다':'선착장으로 돌아왔습니다')
      }
      if(p.onFoot){
        if(game.adjacent())return game.action('KeyE')
        return life.shop.flagVehicle(s.kind,false)
      }
      if(p.wreck||p.burning)return say('차에서 먼저 내리세요')
    }
    if(k==='Enter'){
      if(career.results)return career.clearResult()
      return life.panels.jobs()
    }
    if(k==='KeyR'){
      if(p.onFoot)return life.combat.reload()
      return life.panels.station()
    }
    if(k==='KeyQ'&&p.onFoot)return life.combat.cycle()
    if(p.onFoot){
      if(k==='KeyC'&&!p.swim){p.crouch=!p.crouch;return}
      if(/^Digit[1-5]$/.test(k)){
        if(!life.combat.equip(weapons[Number(k.slice(-1))-1].id))say(k==='Digit5'?'실버 릴 소총  ·  인디고 네거티브 3화 보상':'무기점에서 먼저 구입해 주세요')
        return
      }
      if(k==='KeyJ'||k==='KeyB')return
      if(k==='KeyV'){
        const n=friendly(4.8)
        if(n)talk(n)
        else say('대화할 시민 가까이 가세요')
        return
      }
    }
    if(k==='KeyH'){crime(traffic.heat+1,'horn');notify({sound:'horn'});return}
    if(k==='KeyJ'&&(life.story.running||life.story.job||life.events.active||life.league.active||life.side?.active||life.vault?.active))return say('배달이나 도주를 먼저 마치세요')
    game.action(k)
  }
  function tick(dt,input){
    life.uiTime+=dt
    if(life.panel)return
    if(life.transition){revive();return}
    if(life.capture){
      const age=life.uiTime-life.capture.at
      if(age>2.42){
        life.capture=null;view.snap=true
        if(life.banner)life.banner.at=life.uiTime
      }else return
    }
    if(life.credits){life.credits=false;life.finish?.();return}
    if(life.activity){life.activityDriver.tick(dt,input);return}
    s.played+=dt
    life.eating=Math.max(0,life.eating-dt)
    justShot=Math.max(0,justShot-dt)
    life.money.advance(dt*1.55)
    weather+=dt
    if(weather>(s.rain?68:172)+s.day%5*3)shower()
    climate(dt)
    life.vault?.tick(dt)
    if(life.transition||life.panel)return
    const w=career.waypoint
    if(w&&distance(game.p,w)<3.6)career.waypoint=null
    if(life.room){
      life.room.tick(dt,input)
      life.story.tick(dt)
    }else{
      game.tick(dt,life.cab.riding?life.cab.controls(dt):input)
      if(life.transition)return
      life.cab.tick(dt)
      life.marine?.tick(dt)
      life.combat.tick(dt,input)
      life.society.tick(dt)
      life.neighborhood.tick()
      life.response?.tick(dt)
      if(s.hp<=0){fall('death');return}
      life.side?.tick(dt)
      life.story.tick(dt)
      life.events?.tick(dt)
      life.league.tick(dt)
      if(game.p.wreck&&!game.p.onFoot){
        const p=game.p
        game.stand(life.shop.parkSpot(p,p))
        say('차량 파괴  ·  차고에서 복구 가능','hit','alert')
      }
      if(!game.p.onFoot&&game.p.burning&&game.time-ambience>2){
        ambience=game.time;say('엔진에 불이 붙었습니다  ·  E 로 내리세요','menu','alert')
      }
    }
    wait-=dt
    if(wait<=0)save('auto')
    nextCount-=dt
    if(nextCount<=0&&!traffic.heat&&!life.panel&&!life.transition){
      nextCount=.5
      const n=countStamps(s)
      if(n>awarded){
        const detail=n===stamps.length?'금색 도색 · 정비소 수리 무료':
          n>=stampGoal&&!s.owned.includes('solar')?'오토벨에서 솔라 96 수령 가능':n===1?'휴대폰에서 주민 수첩을 열어 보세요':'주민 수첩  ·  새 도장 '+n+' / '+stamps.length
        life.stamp={n,at:life.uiTime,detail}
        awarded=n
        notify({sound:'checkpoint'})
      }
    }
  }
  function describe(){
    const r=life.room,panel=life.panel,episode=life.side?.current
    const pt=position=>position&&{x:+position.x.toFixed(2),z:+position.z.toFixed(2),name:position.name}
    return {
      screen:panel?.type||life.activity?.type||life.transition?.kind||'play',
      store:lib.temporary?'temporary':'local',title:panel?.title,selected:panel?.selected,
      items:panel?.items.map(item=>item.name),room:r&&{id:r.place.id,...pt(r.p),near:r.near?.id},
      action:life.started?prompt()?.name:null,day:s.day,clock:clockText(s.clock),hp:s.hp,armor:s.armor,
      weapon:s.weapon,ammo:s.ammo,bag:s.items,bank:s.bank,profit:s.profit,rank:s.rank,owned:s.owned,properties:s.properties,
      businesses:s.businesses,outfit:s.outfit,stage:s.stage,pickup:s.pickup,chapter:life.story.chapter?.[0],
      quest:life.story.instruction,leg:life.story.leg,objective:pt(game.objective),personal:{...pt(game.owned),kind:s.kind,hp:game.owned.hp,burn:+(game.owned.burning||0).toFixed(2),wreck:!!game.owned.wreck},
      rolling:game.p.rollTime||0,rollWait:game.p.rollCooldown||0,crouch:life.sneaking,swim:!!game.p.swim,hidden:life.hidden,rideHP:game.p.hp,fire:game.p.burning,
      enemies:life.people.filter(n=>n.role!=='civilian'&&n.hp>0).map(n=>({...pt(n),role:n.role,hp:n.hp,alert:n.alerted})),
      talk:life.line?.text,citizens:life.people.filter(n=>n.role==='civilian'&&distance(n,game.p)<20).map(n=>({...pt(n),doing:n.activity,hp:n.hp})),
      tally:{deliveries:s.deliveries,escapes:s.escapes,deaths:s.deaths,arrests:s.busts,fish:s.fish,won:s.won,canyon:s.score,dj:s.rhythm,fares:s.rides,photos:s.found.length,clean:s.clean,caches:s.reefs.length},stamps:countStamps(s),range:s.range,island:life.island?.describe()||s.island,vault:life.vault?.describe()||s.vault,
      side:episode?{index:episode.index,phase:episode.phase,quiet:episode.quiet,alarm:episode.alarm,pulse:episode.lock?.green,witness:pt(episode.witness),clears:s.side.clears}:s.side,
      social:{helped:s.social.helped,hellos:s.social.hellos,errand:s.social.errand,claimed:s.journal.claimed,streak:s.social.streak},
      postcards:life.postcards.describe(),cab:life.cab.active&&{riding:life.cab.riding,ready:life.cab.current.ready,to:life.cab.current.destination.name,price:life.cab.current.fare,car:pt(life.cab.current.car),trip:life.cab.current.trip.reason},league:{course:life.league.race?.index,passed:life.league.race?.player.passed,wins:s.league.wins,rank:life.league.race?.order.indexOf(life.league.race.player)+1},
      order:life.story.job?.target?.id,fleet:s.fleet,decor:s.decor,
      responders:life.response.units.filter(u=>u.active).map(u=>({...pt(u),kind:u.kind,task:u.stage})),
      event:life.events?.current&&{...pt(life.events.current),active:life.events.active,task:life.events.instruction},rescue:s.rescue,photo:s.photo,hockey:s.hockey,activity:life.activityDriver?.describe?.(),response:life.response?.status,choice:s.routeChoice
    }
  }
}
