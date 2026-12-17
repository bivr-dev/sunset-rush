import {sunsetGold,rewardPaint,countStamps,stampGoal} from './stamps.js'
import {unpackParts} from '../tuning.js'
import {profile,paints} from '../career.js'
import {clamp} from '../world.js'
import {initPostcards} from '../postcards/state.js'
import {initIsland} from '../island/state.js'
import {initRange} from '../range/state.js'
import {initVault} from '../vault/state.js'
import {initHockey} from '../hockey/state.js'
import {initSide} from '../side/state.js'
import {initCity,level,today} from './citydata.js'
import {initLeague} from '../league/state.js'
import {initDecor} from '../estate/state.js'
import {places} from '../places/index.js'

export const addresses=Object.fromEntries(places.map(place=>[place.id,place]))
export const homes={flat:1350,house:4100,villa:9800}
export const firms={arcade:{price:2100,yield:185},club:{price:4600,yield:460},diner:{price:3200,yield:290},store:{price:1800,yield:150}}
export const styles=[
  [0,'팜 드라이브',0,0x13c6c6],[7,'시걸스 96',85,0xdf3255],[8,'블랙 피스톤',160,0x2d263f],
  [9,'딥 블루',120,0x2476cf],[10,'스톰 체이서',145,0xffbd2a],[11,'문라이트',220,0x984ad3],
  [12,'아이보리 재킷',360,0xffedcc],[13,'나이트워치',490,0x34635a]
]
export const food={
 soda:['라임 소다',12,12],burger:['더블버거',30,32],taco:['생선 타코',22,25],meal:['오늘의 정식',52,65],kit:['구급 가방',68,52]
}
export const rideNames={sedan:'팔로마',classic:'말리부 72',van:'서프 밴',taxi:'옐로 캡',comet:'코멧 GT',patrol:'인터셉터',bike:'마코 650',boat:'스키퍼',solar:'솔라 96'}
export const ridePrices={sedan:420,bike:680,taxi:750,van:860,classic:1150,comet:2300,boat:1680,patrol:0,solar:0}
const int=(n,low,high,fallback=low)=>Number.isFinite(n)?clamp(Math.floor(n),low,high):fallback
const own=(o,key)=>Object.prototype.hasOwnProperty.call(o,key)
const list=(val,choices)=>choices.filter(x=>Array.isArray(val)&&val.includes(x))
export const clockText=minutes=>[Math.floor(minutes/60)%24,Math.floor(minutes)%60].map(v=>String(v).padStart(2,'0')).join(':')
export const cash=n=>'$'+Math.round(n).toLocaleString('en-US')
export function lifeProfile(source){
  const raw=source?.version===2?source:{}
  const s=profile(raw)
  s.version=2
  initLeague(s,raw)
  initSide(s,raw)
  initHockey(s,raw)
  const colors=[...paints,sunsetGold,rewardPaint]
  if(s.league.wins.every(n=>n>0))colors.push(0xc0ff39)
  s.owned=list(raw.owned,Object.keys(ridePrices)).filter(k=>k!=='patrol'||s.tapes.length===12)
  if(!s.owned.includes('sedan'))s.owned.unshift('sedan')
  if(s.tapes.length===12&&!s.owned.includes('patrol'))s.owned.push('patrol')
  s.kind=s.owned.includes(raw.kind)&&raw.kind!=='boat'?raw.kind:'sedan'
  s.paint=colors.includes(raw.paint)?raw.paint:paints[1]
  s.fleet={}
  for(const k of s.owned){
    const v=raw.fleet?.[k]||{}
    s.fleet[k]={...unpackParts(v,k),paint:colors.includes(v.paint)?v.paint:s.paint,tune:int(v.tune,0,3),hp:int(v.hp,0,100,100)}
  }
  s.balance=int(raw.balance,0,9999999,140)
  s.bank=int(raw.bank,0,9999999,90)
  s.day=int(raw.day,1,9999)
  initIsland(s,raw)
  initVault(s,raw)
  initRange(s,raw)
  s.clock=Number.isFinite(raw.clock)?clamp(raw.clock,0,1439.999):1055
  s.rain=!!raw.rain
  s.played=int(raw.played,0,999999999)
  s.businessMinutes=int(raw.businessMinutes,0,119)
  s.properties=list(raw.properties,Object.keys(homes))
  initDecor(s,raw)
  s.businesses=list(raw.businesses,Object.keys(firms))
  s.profit=int(raw.profit,0,999999)
  s.wardrobe=list(raw.wardrobe,styles.map(([i])=>i))
  if(!s.wardrobe.includes(0))s.wardrobe.unshift(0)
  s.outfit=s.wardrobe.includes(raw.outfit)?raw.outfit:0
  s.items=Object.fromEntries(Object.keys(food).map(k=>[k,int(raw.items?.[k],0,30,k==='soda'?1:0)]))
  s.stage=int(raw.stage,0,8)
  s.routeChoice=['public','private'].includes(raw.routeChoice)?raw.routeChoice:null
  s.storyOn=raw.storyOn!==false
  s.opened=!!raw.opened
  s.pickup=!!raw.pickup
  s.intel=!!raw.intel
  s.letter=int(raw.letter,0,99)
  s.rank=int(raw.rank,0,99999)
  s.reefs=list(raw.reefs,[0,1])
  initPostcards(s,raw)
  if(typeof raw.film==='string'&&raw.film.startsWith('data:image/jpeg;base64,')&&raw.film.length<180000)s.film=raw.film
  s.log=(Array.isArray(raw.log)?raw.log:[]).filter(e=>typeof e?.name==='string'&&e.name.length<52&&Number.isFinite(e.value)&&typeof e.time==='string').slice(0,20)
  for(const k of ['fish','deliveries','rescue','busts','deaths','won','score','rhythm','clean','hours','photo'])s[k]=int(raw[k],0,999999)
  s.savedAt=typeof raw.savedAt==='string'?raw.savedAt.slice(0,30):''
  const car=raw.parked
  if(car&&Number.isFinite(car.x)&&Number.isFinite(car.z)&&Number.isFinite(car.yaw)&&car.x>=-588&&car.x<=115&&Math.abs(car.z)<397){
    s.parked={x:car.x,z:car.z,yaw:car.yaw}
  }
  const inside=raw.indoor
  if(inside&&own(addresses,inside.id)&&Number.isFinite(inside.x)&&Number.isFinite(inside.z)&&Number.isFinite(inside.yaw)){
    s.indoor={id:inside.id,x:inside.x,z:inside.z,yaw:inside.yaw}
  }
  s.wanted=int(raw.wanted,0,5)
  const order=raw.order
  if(order&&['store','diner'].includes(order.from)&&own(addresses,order.to)&&Number.isFinite(order.remaining)&&Number.isFinite(order.pay)){
    s.order={from:order.from,to:order.to,remaining:clamp(order.remaining,0,200),pay:int(order.pay,90,1800)}
  }
  const point=raw.position
  if(point&&Number.isFinite(point.x)&&Number.isFinite(point.z)&&Number.isFinite(point.yaw)&&point.x>=-588&&point.x<=53&&Math.abs(point.z)<396){
    s.position={x:point.x,z:point.z,yaw:point.yaw,driving:!!point.driving}
  }
  initCity(s,raw)
  if(s.owned.includes('solar')&&countStamps(s)<stampGoal){
    s.owned=s.owned.filter(k=>k!=='solar')
    delete s.fleet.solar
    if(s.kind==='solar'){s.kind='sedan';s.paint=s.fleet.sedan.paint}
  }
  s.home=own(homes,raw.home)&&s.properties.includes(raw.home)?raw.home:null
  return s
}

export function createEconomy(game,notify){
  const s=game.career.save
  const persist=game.career.persist
  const say=(text,sound='coin')=>notify({text,sound})
  function record(name,value){
    s.log.unshift({name,value,time:s.day+'일 '+clockText(s.clock)})
    s.log.length=Math.min(20,s.log.length)
  }
  function pay(amount,name){
    if(!Number.isSafeInteger(amount)||amount<0)return false
    if(s.balance<amount){
      say('현금 '+cash(amount-s.balance)+' 부족 · 휴대폰 은행에서 출금하세요','lose')
      return false
    }
    s.balance-=amount
    if(amount)record(name,-amount)
    return true
  }
  function earn(amount,name,rep=0){
    if(!Number.isSafeInteger(amount)||amount<0)return
    s.rank+=rep
    game.career.deposit(amount,name)
    say(name+'  +'+cash(amount)+(rep?'    평판 +'+rep:''),'win')
  }
  function transfer(amount){
    if(!Number.isSafeInteger(amount)||!amount||amount>s.balance||-amount>s.bank||s.balance-amount>9999999||s.bank+amount>9999999){
      say('이체할 잔액을 확인하세요','lose');return false
    }
    s.bank+=amount
    s.balance-=amount
    record(amount>0?'은행에 입금':'은행에서 출금',-amount)
    say(cash(Math.abs(amount))+(amount>0?' 입금 완료':' 출금 완료'))
    persist()
    return true
  }
  function use(k){
    if(!food[k]||!s.items[k]){say('가방에 없습니다','menu');return false}
    if(s.hp>=100){say('체력이 가득 찼습니다','menu');return false}
    const gained=Math.min(100-s.hp,food[k][2])
    s.hp+=gained;s.items[k]--
    game.life.eating=1.1
    game.life.foodItem=k
    say(food[k][0]+'    체력 +'+Math.round(gained),'eat')
    persist()
    return true
  }
  function advance(minutes,passive=true){
    s.clock+=minutes
    s.day+=Math.floor(s.clock/1440)
    s.clock%=1440
    if(s.social&&s.journal?.day!==s.day)today(s)
    if(!passive)return
    s.businessMinutes+=minutes
    const cycles=Math.floor(s.businessMinutes/120)
    if(cycles>0){
      s.businessMinutes%=120
      const value=cycles*s.businesses.reduce((sum,k)=>sum+firms[k].yield,0)
      if(value){
        const income=Math.min(level(s)>=4?Math.round(value*1.2):value,9999999-s.bank)
        s.bank+=income
        s.profit+=income
        record('사업 정산 · 은행',income)
        say('사업 매출 '+cash(income)+' 자동 입금')
        persist()
      }
    }
  }
  return {pay,earn,record,use,advance,transfer}
}

export function library(manual,tour=false,take=false){
  const prefix=take?'sunset-rush-take-v3-':tour?'sunset-rush-coast-v3-':'sunset-rush-azure-v2-'
  let temporary=false,replacing=false
  function read(slot){
    if(manual)return null
    try{
      const raw=JSON.parse((take?sessionStorage:localStorage).getItem(prefix+slot))
      return raw?.version===2?raw:null
    }catch(e){if(!(e instanceof SyntaxError))temporary=true;return null}
  }
  function write(slot,raw){
    if(manual||replacing)return false
    try{
      const storage=take?sessionStorage:localStorage
      storage.setItem(prefix+slot,JSON.stringify(raw))
      temporary=false
      return true
    }catch{temporary=true;return false}
  }
  const data=read('auto')
  let resume=false
  if(!manual)try{
    resume=sessionStorage.getItem(prefix+'reload')==='play'
    sessionStorage.removeItem(prefix+'reload')
  }catch{temporary=true}
  function replace(raw){
    if(!raw||!write('auto',raw))return false
    replacing=true
    try{sessionStorage.setItem(prefix+'reload','play')}catch{}
    location.reload()
    return true
  }
  return {read,write,data,resume,replace,get temporary(){return temporary}}
}
