import {distance,random} from '../world.js'
import {listPanel,row} from '../life/shop.js'
import {siteFor} from './sites.js'
import {calls,createCall} from './calls.js'

const dispatchOrder=['medic','push','fire']
const definition=id=>calls.find(item=>item.id===id)
const chainBonus=260
export function createEvents(game,notify=()=>{}){
  const {life,career}=game,s=career.save
  const rng=random(4703+s.day*113+s.rescue*211)
  const retired=[]
  let current=null,serial=0,wait=52,elapsed=0,last='',shift=0
  const say=(text,sound='menu')=>notify(text?{text,sound}:{sound})
  const active=()=>!!current?.accepted
  const busy=()=>!!(life.story?.running||life.story?.job||life.story?.group?.some(n=>n.hp>0)||
    life.league?.active||life.cab?.active||life.side?.active||life.vault?.active||career.active||career.results||game.taxi.current)
  const outdoors=()=>!life.room&&!life.activity&&!life.transition&&!game.p.swim&&game.p.kind!=='boat'
  const canStart=()=>outdoors()&&!busy()&&!game.traffic.heat
  function remove(c){
    if(c.car){c.car.active=false;game.removePark(c.car)}
    if(c.person)life.society.dismiss(c.person)
    if(c.bandit)life.society.dismiss(c.bandit)
  }
  function sweep(all=false,replace=''){
    for(let i=retired.length-1;i>=0;i--){
      const item=retired[i]
      if(!all&&item.c.id!==replace&&item.until>game.time&&distance(item.c,game.p)<65)continue
      remove(item.c)
      retired.splice(i,1)
    }
  }
  function retire(success){
    if(!current)return
    if(current.weapon&&s.weapon==='fists')life.combat.equip(current.weapon,true)
    game.p.extinguisher=game.p.pushing=false
    if(current.car)current.car.speed=0
    if(success)retired.push({c:current,until:game.time+9})
    else remove(current)
    current=null
    elapsed=0
    wait=46+rng()*47
  }
  function reset(){
    retire(false)
    sweep(true)
    shift=0
  }
  function abandon(text,linger=false){
    retire(linger)
    shift=0
    if(text)say(text,'lose')
  }
  function offer(id,ambient){
    const def=definition(id)
    if(!def)return false
    if(current?.id===id&&current.stage==='waiting')return true
    const site=siteFor(game,rng,ambient)
    if(!site)return false
    retire(false)
    sweep(false,id)
    last=id
    current=createCall(game,def,site,++serial,say)
    elapsed=0
    return true
  }
  function hint(){
    if(!active())return ''
    const lead=shift?'출동 '+shift+' / 3  ·  ':''
    return lead+current.hint
  }
  function accept(id,order=0){
    if(!canStart())return say('추격과 진행 중인 일을 마치고 거리에서 접수하세요')
    if(active())return
    if(order&&s.rescue<2)return say('도시 사건을 두 건 해결하면 구조반이 열립니다')
    if(!offer(id,false))return say('진입할 도로가 없어요. 가까운 큰길에서 다시 불러주세요')
    life.close()
    career.waypoint=null
    shift=order
    current.stage='accepted'
    current.accepted=true
    current.start?.()
    elapsed=0
    current.step(0)
    say((shift?'구조 무전  '+shift+'/3   ':'')+current.name,'station')
  }
  function finish(){
    const c=current
    if(!c||!c.accepted)return
    const done=shift===dispatchOrder.length
    const price=c.pay+(done?chainBonus:0)
    const reason=done?'구조반 완주 보너스 포함':c.name
    s.rescue++
    retire(true)
    life.money.earn(price,reason,done?4:2)
    if(shift&&!done){
      const next=shift+1
      shift=0
      accept(dispatchOrder[next-1],next)
    }else{
      shift=0
      if(s.rescue===2)say('휴대폰에 구조반 연속 출동이 열렸습니다','checkpoint')
    }
  }
  function prompt(){
    if(!current||!game.p.onFoot||!outdoors()||busy())return null
    if(!current.accepted){
      if(!canStart()||distance(game.p,current)>4.6)return null
      const pending=current
      return {key:'E',name:current.name+' · 도와주기',run:()=>{if(current===pending)accept(pending.id)}}
    }
    const c=current
    const request=c.interact?.()
    if(!request)return null
    return {key:'E',name:request.name,run:()=>{
      if(current!==c||c.done||c.failure)return
      request.run()
      if(c.done)finish()
    }}
  }
  function board(){
    const back=()=>life.panels.phone()
    let items
    if(active()){
      items=[
        row('현장으로 돌아가기',life.close,'$'+current.pay,hint()),
        row('접수 중단',()=>{life.close();abandon('출동을 취소했습니다')},'',shift?'연속 출동도 종료됩니다':'지금까지 번 보수는 유지됩니다'),
        row('휴대폰',back)
      ]
    }else{
      items=[]
      const ids=current?[current.id,...calls.filter(c=>c.id!==current.id).map(c=>c.id)]:calls.map(c=>c.id)
      for(const id of ids){
        const c=definition(id)
        items.push(row((current?.id===id?'현장 · ':'')+c.name,()=>accept(id),'$'+c.pay,c.hint))
      }
      const unlocked=s.rescue>=2
      const total=dispatchOrder.reduce((acc,id)=>acc+definition(id).pay,chainBonus)
      items.push(row('구조반 연속 출동',()=>accept(dispatchOrder[0],1),unlocked?'$'+total:'잠김',
        unlocked?'응급처치 → 차량 밀기 → 진압을 마치면 추가 $'+chainBonus:'도시 사건을 두 건 해결하세요'))
      items.push(row('휴대폰',back))
    }
    const desc=active()?hint():'해결 '+s.rescue+'건   ·   접수하면 현장까지 길을 안내합니다'
    life.open({...listPanel('애저 구조 무전',desc,items),back})
  }
  function tick(dt){
    sweep()
    if(!current){
      if(!canStart()||career.waypoint)return
      wait-=dt
      if(wait>0)return
      const pool=calls.filter(c=>c.id!==last)
      wait=12
      const id=pool[Math.floor(rng()*pool.length)].id
      if(offer(id,true))say('가까운 구조 요청  ·  '+current.name,'station')
      return
    }
    elapsed+=dt
    const c=current
    if(!active()){
      if(elapsed>86||distance(game.p,c)>160||!canStart()||c.car?.wreck||c.car?.burning)retire(false)
      return
    }
    if(busy()){abandon('다른 일을 시작해 구조 요청을 넘겼습니다');return}
    if(elapsed>215||distance(game.p,c)>355){abandon('현장에서 멀어져 다른 구조반이 인계받았습니다');return}
    c.step(dt)
    if(c.done)finish()
    else if(c.failure)abandon(c.failure,true)
  }
  return {tick,prompt,reset,board,
    get active(){return active()},
    get current(){return current},
    get instruction(){return hint()},
    get goal(){return active()?current.goal:null}
  }
}
