import {clamp} from '../world.js'
const bound=(n,max=999999)=>Number.isSafeInteger(n)?clamp(n,0,max):0
const neighbor=id=>typeof id==='string'&&/^person-[0-9]{1,3}$/.test(id)
export const levels=[
  ['새 얼굴',0,'식당과 편의점에서 특급 배달을 받을 수 있습니다.'],
  ['단골',10,'옐로 캡 요금 5% 할인 · 특급 배달 기본료 10% 추가'],
  ['동네 해결사',25,'택시 10% 할인 · 배달료 20% 추가 · 차체 수리 20% 할인'],
  ['거리의 스타',50,'택시 15% 할인 · 배달료 30% 추가 · 엔진 튜닝 25% 할인'],
  ['애저의 전설',100,'택시 20% 할인 · 배달료 40% 추가 · 사업 정산 20% 추가']
]
export const level=s=>levels.filter(([,score])=>score<=s.rank).length-1
export const dailyGoals={
  gossip:['다른 시민 두 명과 대화',2,65,s=>s.social.hellos],
  gift:['이웃 심부름 마치기',1,150,s=>s.social.helped],
  order:['배달 완료',1,115,s=>s.deliveries],
  catch:['물고기 낚기',1,150,s=>s.fish],
  aid:['도시 사건 해결',1,190,s=>s.rescue],
  stage:['공연·낚시·오락기 성공',1,95,s=>s.won],
  taxi:['택시 승객 데려다주기',1,240,s=>s.rides],
  run:['경찰 추격을 따돌리기',1,175,s=>s.escapes],
  race:['미드나이트 컵 입상',1,275,s=>s.league.podiums]
}
const week=[
  ['order','gossip','gift'],['catch','stage','aid'],['gossip','aid','taxi'],
  ['order','race','run'],['catch','gift','order'],['stage','taxi','race'],['aid','run','gift']
]
export function initCity(s,raw){
  const q=raw.social||{},friends={}
  for(const [key,v] of Object.entries(q.friends||{})){
    if(!neighbor(key)||!v||typeof v!=='object')continue
    friends[key]={day:bound(v.day,s.day),met:bound(v.met,s.day),count:bound(v.count,9999)}
  }
  const e=q.errand
  const valid=e&&neighbor(e.who)&&['soda','burger','kit','meal','taco'].includes(e.item)&&
    Number.isFinite(e.x)&&Number.isFinite(e.z)&&Math.abs(e.z)<398&&e.x>-589&&e.x<118
  const errand=valid?{who:e.who,item:e.item,x:e.x,z:e.z,track:e.track!==false}:null
  s.social={friends,hellos:bound(q.hellos),helped:bound(q.helped),errand,streak:bound(q.streak,9999),last:bound(q.last,s.day)}
  s.journal=null
  if(raw.journal?.day===s.day){
    const {claimed,base}=raw.journal
    s.journal={day:s.day,claimed:[0,1,2].filter(n=>Array.isArray(claimed)&&claimed.includes(n)),
      base:week[(s.day-1)%7].map((key,i)=>bound(base?.[i],dailyGoals[key][3](s)))}
  }
  today(s)
}
export function today(s){
  const keys=week[(s.day-1)%7]
  if(s.journal?.day!==s.day){
    const base=keys.map(id=>dailyGoals[id][3](s))
    s.journal={day:s.day,claimed:[],base}
  }
  return keys
}
export function challenges(s){
  return today(s).map((key,i)=>{
    const [name,need,fee,read]=dailyGoals[key]
    const count=clamp(read(s)-s.journal.base[i],0,need)
    return {key,name,need,fee,count,met:count===need,claimed:s.journal.claimed.includes(i)}
  })
}
