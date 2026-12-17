import {distance} from '../world.js'
import {cash,rideNames} from '../life/state.js'
import {row,listPanel} from '../life/shop.js'
import {initVault} from './state.js'
import {cost,grade,move,startMaze,updateMaze,limit} from './maze.js'
import {bank,contract,launch,release,report,payout} from './delivery.js'
import {actionAt,drawMaze,drawDelivery} from './pixels.js'

const round=t=>Math.round(100*t)/100
export function createVault(game,notify=()=>{}){
  const {life,career,traffic}=game,s=career.save
  const history=s.vault||initVault(s,s)
  const say=(text,sound='menu',tone)=>notify({text,sound,tone})
  const title='블랙핀 증거 금고'
  const atBank=()=>life.room?.place.id==='bank'
  const atPanel=()=>atBank()&&life.room.near?.id==='vault'
  const activity=()=>life.activity?.type==='vault'?life.activity:null
  let job=null
  const help='WASD나 방향키로 별 1, 2, 3을 모으고 초승달로 가세요. 산호에 닿으면 2초가 줄어요.'
  function openList(name,desc,items,back=life.close,type='list',plan=null){
    const person=plan?{id:'vault-'+plan.who,name:plan.who,skin:plan.skin}:undefined
    life.open({...listPanel(name,desc,items,type),back,person})
  }
  function blocked(){
    if(s.stage<3)return '본편 3장에서 수리를 구출하면 의뢰가 열립니다'
    if(traffic.heat)return '경찰을 따돌리고 오세요'
    if(life.story.running||life.story.job||life.story.group.some(n=>n.hp>0)||life.side?.active||
      life.cab?.active||life.events?.active||life.league?.active||career.active||career.results||game.taxi.current)
      return '진행 중인 일을 먼저 마쳐 주세요'
  }
  function stop(){
    if(!activity())return
    life.activity=null
    life.onPanel?.(false)
  }
  function reset(){
    if(!job)return
    stop()
    release(game,job)
    job=null
  }
  function cancel(){
    if(!job)return
    reset()
    life.close()
    say('금고 의뢰 중단  ·  애저 은행에서 다시 도전하세요','lose')
  }
  function guide(){
    if(job)return progress()
    if(atPanel())return open()
    const stats=history.clears?'완료 '+history.clears+'회  ·  최고 보상 '+cash(history.best)+'  ·  최단 '+history.fastest+'초':
      s.stage<3?'본편 3장에서 수리를 구출하면 열립니다.':'왼쪽 뒤편의 큰 금고 앞에서 E를 누르세요.'
    const next=contract(s)
    const msg=atBank()?'입구에서 왼쪽으로 가면 뒤편 벽에 큰 금고가 있습니다.':'애저 은행의 왼쪽 뒤편 금고에서 증거를 찾아 연락책에게 건네세요.'
    const route=()=>atBank()?life.close():life.story.go(bank)
    openList(title,stats,[row(atBank()?'금고 위치 확인':'애저 은행 길 안내',route,atBank()?'왼쪽 뒤편':'지도',msg,'bank'),
      row('다음 연락책  ·  '+next.who,()=>info(guide),next.goal.name,next.story+'  ·  '+next.branch,'faces'),
      row('도주 요령',()=>info(guide),'',help,'game'),row('돌아가기',life.close)])
  }
  function info(back){
    openList('도주 요령','빠르게 퍼즐을 풀고 추격을 벗어난 뒤 연락책에게 직접 건네세요.',[
      row('별 세 개와 달',back,'45초',help,'star'),
      row('수배 단계',back,'1~3단계','12초 이내 1단계, 25초 이내 2단계, 그 이상은 헬기가 뜹니다.'),
      row('차량 도주',back,'+$100','개인 차량으로 20m 넘게 달리고 손상 없이 인계하세요. 검문선은 바깥 차선으로 우회하세요.','car'),
      row('도보 은신',back,'+$65','시야를 끊고 건물이나 세워 둔 차 바로 옆에서 C로 몸을 낮춰 기다리세요.'),
      row('집 앞 접선',back,'+$95','집을 보유하면 현관 앞으로 접선 장소를 바꿀 수 있습니다.','home'),
      row('돌아가기',back)
    ],back)
  }
  function dispatch(){
    if(!atPanel()||job)return
    if(!game.owned.active||game.owned.wreck||game.owned.burning||game.owned.hp<=0||s.kind==='boat')
      return say('차고에서 도로용 차량을 준비해 주세요')
    if(distance(game.owned,bank)>5.1){
      life.shop.remember()
      life.shop.assign(s.kind,life.shop.parkSpot(bank,game.owned),true)
      career.persist()
    }
    say(rideNames[s.kind]+'  ·  은행 앞에 대기 중','door')
    open()
  }
  function open(){
    if(job)return progress()
    if(!atPanel())return guide()
    const why=blocked()
    if(why)return say(why)
    const plan=contract(s),home=s.properties.length&&contract(s,true)
    const ready=game.owned.active&&!game.owned.wreck&&distance(game.owned,bank)<=5.1
    const items=[
      row('금고 열기  ·  '+plan.who,()=>begin(plan),cash(plan.reward),plan.goal.name+'  ·  '+plan.story,'parcel'),
      row('개인 차량 준비',dispatch,ready?'대기 중':rideNames[s.kind],'현재 차량을 은행 앞으로 부릅니다. 준비한 차량의 튜닝과 내구도가 유지됩니다.','car')
    ]
    if(home)items.push(row(home.goal.name+'에서 접선',()=>begin(home),cash(home.reward),'내 집 앞으로 접선 장소를 옮깁니다. 운송료에 $95가 포함됩니다.','home'))
    items.push(row('퍼즐과 도주 요령',()=>info(open),'',help,'game'),row('나중에 하기',life.close))
    openList(title,plan.branch+' '+plan.who+'  ·  운송 '+plan.limit+'초',items)
  }
  function begin(plan){
    if(job||!atPanel())return
    const why=blocked()
    if(why)return say(why)
    life.close()
    life.events?.reset()
    job={phase:'puzzle',plan,elapsed:0,puzzle:0,heat:0,blocks:[],cover:0,travel:0,carHP:game.owned.hp,
      dented:false,contact:null,previous:career.waypoint===bank?null:career.waypoint}
    career.waypoint=null
    const a=life.activity=startMaze(history.runs)
    a.wait=true;a.animation=0;a.locked=0
    history.runs++
    life.onPanel?.(true)
    notify({sound:'station'})
  }
  function progress(){
    if(!job)return
    const choices=[row('계속하기',life.close),row('의뢰 중단',cancel,'','보상을 포기합니다. 이미 시작된 수배는 유지됩니다.')]
    openList(title,instruction(),choices)
  }
  function failPuzzle(){
    const old=job.plan
    reset()
    notify({sound:'lose'})
    openList('금고가 닫혔습니다','다음에는 산호를 피해 별과 달에 닿아 보세요.',[
      row('다시 도전',()=>begin(old)),row('다른 의뢰 보기',open),row('돌아가기',life.close)
    ],life.close,'talk')
  }
  function success(a){
    job.puzzle=round(cost(a))
    job.heat=grade(cost(a))
    job.phase='exit'
    stop()
    notify({sound:'win'})
    const {plan,puzzle,heat}=job
    const details=plan.who+'의 의뢰  ·  '+plan.story+'.'
    openList('금고 개방  ·  '+puzzle+'초',details+' 은행을 나가면 수배 '+heat+'단계로 추격이 시작됩니다.',[
      row('증거 챙기기  ·  '+plan.goal.name,life.close),
      row('의뢰 중단',cancel)
    ],life.close,'talk',plan)
  }
  function outcome(a,result){
    if(!result)return
    if(result==='timeout'||cost(a)>=limit)return failPuzzle()
    if(result==='win')return success(a)
    if(result==='locked')a.locked=.78
    notify({sound:result==='star'?'checkpoint':result==='hit'?'djMiss':'menu'})
  }
  function key(k){
    const a=activity()
    if(!a)return
    if(k==='Escape'||k==='KeyP')return cancel()
    const result=move(a,k)
    if(!result)return
    a.wait=false
    a.repeat=.32
    outcome(a,result)
  }
  function pointer(x,y,w,h){
    const a=activity()
    if(a)key(actionAt(a,x,y,w,h))
  }
  function finish(){
    if(!job||job.phase!=='deliver'||traffic.heat||!game.p.onFoot||distance(job.contact,game.p)>3.8)return
    const {bonuses,amount,rep}=payout(job)
    const total=round(job.elapsed+job.puzzle),plan=job.plan
    history.clears++
    if(job.heat===1)history.fast++
    history.fastest=Math.min(history.fastest||Infinity,total)
    history.best=Math.max(amount,history.best)
    history.earned+=amount
    reset()
    life.money.earn(amount,'블랙핀 증거 운반',rep)
    const text=s.routeChoice==='public'?'신문사에도 원본이 들어갔어요. 다음 호를 기다려요.':
      s.routeChoice==='private'?'자료는 법률팀 금고로 넘어갔습니다. 약속대로 비밀은 지키죠.':
      '이제 사라진 기록을 복원할 수 있어요. 다음 자료도 잘 부탁해요.'
    const breakdown=bonuses.map(([name,v])=>name+' +'+cash(v)).join('  ·  ')
    openList(plan.who+'  ·  인계 완료  '+cash(amount),text+'  '+breakdown,[
      row('자유 탐험  ·  '+total+'초',life.close),row('다음 금고 길 안내',()=>life.story.go(bank))
    ],life.close,'talk',plan)
  }
  function prompt(){
    if(!job||life.room||!job.contact||!game.p.onFoot||game.p.swim)return null
    if(distance(job.contact,game.p)>3.7){
      const car=game.adjacent()
      if(car)return {key:'E',name:(rideNames[car.kind]||'차량')+' 타기',run:()=>game.action('KeyE')}
      return null
    }
    const heat=traffic.heat>0
    return {key:'E',name:heat?'수배 중  ·  인계 보류':job.plan.who+'에게 증거 전달',run:heat?()=>say('경찰을 따돌린 뒤 돌아오세요'):finish}
  }
  function tick(dt,input){
    if(!job)return
    const a=activity()
    if(a){
      a.animation+=dt
      a.locked=Math.max(0,a.locked-dt)
      if(!a.wait)outcome(a,updateMaze(a,dt,input))
      return
    }
    if(job.phase==='puzzle')return reset()
    if(job.phase==='exit'){
      if(life.room)return
      launch(game,job)
      say('수배 '+job.heat+'단계  ·  시야를 끊고 '+job.plan.goal.name+'에서 접선하세요','siren','alert')
      return
    }
    const chased=job.phase==='chase'
    report(game,job,dt)
    if(job.elapsed>=job.plan.limit){
      reset()
      say('접선 시간이 지났습니다  ·  애저 은행에서 재도전하세요','lose')
    }else if(chased&&!traffic.heat)say('추격을 끊었습니다  ·  '+job.plan.who+'에게 증거를 전하세요','checkpoint')
  }
  function instruction(){
    if(!job)return ''
    if(job.phase==='exit')return '은행 입구까지 걸어가 E로 나가기'
    if(job.phase==='chase')return traffic.searching?'수색 중  ·  건물 옆에서 C로 은신':'경찰 시야에서 벗어나세요'
    return job.plan.goal.name+'에서 '+job.plan.who+'에게 증거 전달'
  }
  function describe(){
    if(!job)return null
    const a=activity()
    return {phase:job.phase,level:job.heat,contact:job.plan.who,goal:job.plan.goal,remaining:round(job.plan.limit-job.elapsed),
      amount:job.plan.reward,cover:round(job.cover),travel:round(job.travel),checkpoint:job.blocks.filter(o=>o.active).length,
      puzzle:a?{grid:a.grid,x:a.x,y:a.y,found:a.found,time:round(cost(a)),grade:grade(cost(a)),hits:a.collisions}:job.puzzle}
  }
  return {open,guide,tick,key,pointer,reset,cancel,prompt,describe,
    draw(c,w,h){const a=activity();if(a)drawMaze(c,a,w,h)},
    hud(c,w,h){drawDelivery(c,job,game,w,h)},
    get active(){return !!job},get title(){return title},
    get current(){return job},get instruction(){return instruction()},
    get goal(){return job?(job.phase==='exit'?bank:job.plan.goal):null}
  }
}
