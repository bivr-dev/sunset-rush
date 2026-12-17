import {SPAWN,point as pt,PI,distance} from './world.js'
import {savedLap,startLap} from './lap.js'

export const jobs=[
  {
    id:'pier', title:'부두의 첫 방송', kind:'delivery', district:'OCEAN DRIVE',
    text:'DJ 노바가 부두에서 기다려요. 오션 드라이브를 따라가다 대관람차 앞에서 우회전하세요.',
    goal:'노란 표식을 따라 부두까지 배달', start:SPAWN,
    stops:[pt(2.5,180),pt(2.5,75),pt(0,0),pt(75,0)], limit:58, reward:600
  },{
    id:'race',title:'코럴 그랑프리',kind:'race',district:'DOWNTOWN',
    text:'푸른 잔상은 노바의 주행 기록입니다. 한 바퀴를 완주한 뒤에는 자신의 최고 기록과 겨뤄 보세요.',
    goal:'도심 순환 코스 완주',start:{x:-93.5,z:130,yaw:0},
    stops:[pt(-96,0),pt(-96,-192),pt(-288,-192),pt(-384,-192),pt(-384,96),pt(-192,96),pt(-96,96)],limit:89,reward:1200
  },{
    id:'stunt',title:'서프 라디오',kind:'stunt',district:'SUNSET BEACH',
    text:'바닷가에 놓인 두 경사대를 모두 뛰어넘어 보세요. 중앙의 줄무늬를 향해 시속 50km 이상으로 달리세요.',
    goal:'해변에서 경사대 2회 점프',start:{x:32,z:237,yaw:0},
    stops:[pt(32,135),pt(32,-133)],limit:41,reward:850
  },{
    id:'escape',title:'사라진 주파수',kind:'escape',district:'PORT INDIGO',
    text:'순찰차 두 대가 따라붙었어요. 항만 끝까지 가면 막다른 길입니다. 교차로에서 꺾고 직선에서 니트로를 쓰세요.',
    goal:'교차로를 돌아 추격에서 탈출',start:{x:-338,z:285.5,yaw:-PI/2},
    stops:[],limit:65,heat:2,reward:1100
  },{
    id:'cinema',title:'영사실까지 뛰어!',kind:'foot',district:'CORAL HEIGHTS',
    text:'자동차 극장에 테이프를 전달하세요. 마지막 표식 근처에서 속도를 줄이고 차에서 내려 직접 가져다주세요.',
    goal:'극장에 도착한 뒤 걸어서 전달',start:{x:-150,z:-194.5,yaw:-PI/2},
    stops:[pt(-288,-192),pt(-480,-192),pt(-480,-240),pt(-528,-248)],limit:67,reward:950
  },{
    id:'finale',title:'마지막 생방송',kind:'race',district:'LAS PALMAS',
    text:'폐국 전 마지막 송출입니다. 항만에서 경찰을 피해 시장과 분수 공원을 거쳐 해안 방송국까지 달리세요.',
    goal:'경찰을 피해 방송국까지 질주',start:{x:-383,z:355,yaw:0},
    stops:[pt(-384,192),pt(-480,192),pt(-480,0),pt(-288,0),pt(-288,-192),pt(-192,-192),pt(-192,-144),pt(-144,-144),pt(-96,-144),pt(-96,-96),pt(0,-96),pt(0,-292)],limit:130,heat:2,reward:2100
  }
]
export const tapes=[
  [2.5,213,'솔라나 호텔'],[96,1,'스타라이트 부두'],[32,-318,'북쪽 해변'],[32,365,'등대'],
  [-144,-144,'분수 공원'],[-336,-48,'스케이트 광장'],[-432,322,'화물항'],[-528,-248,'자동차 극장'],
  [-482,-335,'코럴 하이츠'],[-574,53,'서쪽 시장'],[-192,242,'루프 스튜디오'],[-288,-46,'도심 극장']
].map(([x,z,name],index)=>({x,z,name,index}))
export const catalog=[
  {kind:'comet',price:0}, {kind:'sedan',price:350}, {kind:'classic',price:900},
  {kind:'van',price:500}, {kind:'taxi',price:750}, {kind:'patrol',price:0}
]
export const paints=[0xff343f,0x19cdb5,0xfacd2b,0xff589f,0x7651e7,0x4883f2,0xfff3d9,0x353352]
export function profile(data={}) {
  const safeInt=(v,max,fallback)=>Number.isInteger(v)&&v>=0&&v<=max?v:fallback
  const list=(key,item)=>Array.isArray(data?.[key])&&data[key].includes(item)
  const found=tapes.map(t=>t.index).filter(i=>list('tapes',i))
  const owned=catalog.filter(({kind,price})=>kind==='comet'||(price>0?list('owned',kind):found.length===tapes.length)).map(v=>v.kind)
  const best={}
  for(const {id,limit} of jobs)if(Number.isFinite(data?.best?.[id])&&data.best[id]>0&&data.best[id]<=limit)best[id]=data.best[id]
  return {balance:safeInt(data?.balance,9999999,1250),best,owned,tapes:found,lap:savedLap(data?.lap,best.race),
    kind:owned.includes(data?.kind)?data.kind:'comet',paint:paints.includes(data?.paint)?data.paint:paints[0],
    combo:safeInt(data?.combo,999999,0),rides:safeInt(data?.rides,999999,0),
    escapes:safeInt(data?.escapes,999999,0),record:safeInt(data?.record,5,0)}
}
export function createCareer(save,notify,store){
  const remaining=tapes.filter(item=>!save.tapes.includes(item.index))
  let active=null,waypoint=null,results=null
  const persist=()=>store(save)
  const deposit=(amount,name='주행 보너스')=>{
    const before=save.balance
    save.balance=Math.min(9999999,Math.max(0,before+amount))
    if(save.log){
      const time=save.day+'일 '+[Math.floor(save.clock/60),Math.floor(save.clock)%60].map(n=>String(n).padStart(2,'0')).join(':')
      save.log.unshift({name,value:save.balance-before,time})
      save.log.length=Math.min(20,save.log.length)
    }
    persist()
  }
  function finish(won,reason){
    if(!active)return
    const {job,elapsed}=active
    const completed=won&&!save.best[job.id]&&jobs.every(other=>other===job||save.best[other.id])
    const record=won&&(!save.best[job.id]||elapsed<save.best[job.id])
    if(record){
      save.best[job.id]=elapsed
      if(active.trial)save.lap=active.trial.recorded
    }
    if(won)deposit(job.reward,job.title||job.name||'거리 도전')
    results={job,won,elapsed,reason,record,completed,age:0,
      rival:won&&active.trial?{name:active.trial.name,delta:elapsed-active.trial.target}:null}
    active=null
    notify({sound:won?'win':'lose',result:results})
  }
  function start(index,car) {
    const job=jobs[index]
    active={job,next:0,elapsed:0,started:!!job.heat}
    if(job.id==='race')active.trial=startLap(job.start,car,save.lap)
    results=waypoint=null
    notify({sound:'checkpoint',text:job.goal,duration:3,call:{id:job.id,leg:0}})
    return job
  }
  function step(p,dt,justEscaped,launch) {
    if(results && (results.age+=dt)>7)results=null
    for(let i=remaining.length-1;i>=0;i--){
      const item=remaining[i]
      if(distance(p,item)>3.4)continue
      remaining.splice(i,1)
      save.tapes.push(item.index)
      if(!remaining.length)save.owned.push('patrol')
      deposit(180,'카세트 발견')
      notify({text:remaining.length?'카세트 '+save.tapes.length+' / '+tapes.length+'    +$180':'전곡 수집! 인터셉터 해금',sound:'tape'})
    }
    if(waypoint && distance(p,waypoint)<6){
      waypoint=null
      notify({sound:'checkpoint',text:'목적지에 도착했습니다'})
    }
    if(!active)return
    const {job,next}=active
    if(Math.abs(p.speed)>1)active.started=true
    if(!active.started)return
    active.elapsed+=dt
    active.trial?.step(p,active.elapsed)
    if(active.elapsed>=job.limit){finish(false,'시간 초과');return}
    if(job.kind==='escape'){
      if(justEscaped)finish(true)
      return
    }
    const target=job.stops[next]
    const walking=job.kind==='foot' && next===job.stops.length-1
    const close=distance(p,target)<(walking?4:12)
    if(walking&&!p.onFoot&&close&&!active.reminded){
      active.reminded=true
      notify({sound:'menu',text:'차를 세우고 내려서 전달하세요'})
    }
    if(job.kind==='stunt'){
      if(launch&&distance(launch,target)<6)active.jumping=true
      if(!active.jumping||p.height>0)return
      active.jumping=false
    }else if(!close || (walking?!p.onFoot:p.onFoot))return
    active.trial?.gate(p,next,active.elapsed)
    active.next++
    if(active.next===job.stops.length)finish(true)
    else notify({sound:'checkpoint',checkpoint:true,call:{id:job.id,leg:active.next}})
  }
  function escape(level){
    save.escapes++
    save.record=Math.max(save.record,level)
    deposit(200*level,'추격 탈출')
    notify({text:'따돌리기 성공    +$'+200*level,sound:'escape'})
  }
  function arrest() {
    const fee=Math.min(save.balance,150)
    deposit(-fee)
    if(active)finish(false,'경찰에 검거됐습니다')
    else notify({text:'검거   ·   벌금 $'+fee,sound:'lose',tone:'alert',duration:3.3})
  }
  return {save,start,step,escape,arrest,deposit,remaining,persist,
    get goal(){return active?.job.stops[active.next]||null},
    get active(){return active},get results(){return results},
    get waypoint(){return waypoint},set waypoint(pos){waypoint=pos},
    clearResult(){results=null},
    cancel(){active=results=waypoint=null},
    suggested(p){
      const here=jobs.findIndex(j=>distance(j.start,p)<15)
      if(here>=0&&!save.best[jobs[here].id])return here
      const unsolved=jobs.findIndex(j=>!save.best[j.id])
      return unsolved<0?Math.max(0,here):unsolved
    }
  }
}
