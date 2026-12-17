import {addresses as a,cash} from './state.js'
import {actionNames} from './tips.js'
import {level} from './citydata.js'
import {distance,PI} from '../world.js'

const beach={name:'선셋 비치 · 구조대 초소',x:33,z:307}
const record={name:'12번 창고 · 송장',x:-432,z:322}
export const pier={name:'스타라이트 부두 · 낚시',x:99,z:5}
export const slip={name:'애저만 선착장',x:51,z:195}
export const relay={name:'폐등대 · 중계기',x:177,z:-185}
export const stops=[
  {x:2.5,z:192,name:'오션 드라이브'},
  {x:2.5,z:96,name:'해안 검문소'},
  {x:0,z:0,name:'별빛 교차로'}
]
const seaRoute=[{x:93,z:148,name:'주황 부표 1'}, {x:141,z:45,name:'주황 부표 2'},{x:155,z:-63,name:'주황 부표 3'},relay]
export const chapters=[
  ['라임 소다 두 병','수리','야간 배달','웨이브 편의점 계산대에 들러 솔라나 식당으로 소포를 배달하세요.',400],
  ['테이프 뒷면','마라','항만의 단서','하버 무기점에서 마라를 만나 방어할 장비를 준비하세요.',160],
  ['모래 위의 발자국','마라','구조대 습격','선셋 비치에서 수리를 쫓는 블랙핀 조직원들을 막으세요.',680],
  ['뒤로 감은 노래','DJ 노바','클럽 미라지','디제이 부스에서 드럼에 맞춰 숨겨진 항만 주소를 해독하세요.',580],
  ['컨테이너 12','수리','항만 잠입','남쪽 도로에서 빈틈을 찾아 12번 컨테이너의 송장을 촬영하세요.',850],
  ['국도 96','DJ 노바','도주','오션 드라이브의 송신 게이트 3곳을 통과하고 추적을 끊어 내세요.',1150],
  ['바다에 남은 목소리','마라','해상 추적','선착장에서 보트에 타고 주황색 부표를 따라 중계기를 수리하세요.',1550],
  ['누구의 주파수인가','DJ 노바','마지막 송출','클럽 미라지에서 애저만의 미래를 결정하세요.',2300]
]
const jobStops=['diner','wear','arcade','store','clinic','club','bank','shop','dealer','police']
function dialogue(speaker,text,confirm,run,extra=[]){
  return {type:'talk',title:speaker,desc:text,items:[{name:confirm,run},...extra]}
}

export function createStory(game,notify){
  const {life,career,traffic}=game, s=career.save
  const say=(text,sound='menu')=>notify({text,sound})
  let group=[],seen=false,leg=0,running=false,passed=false,job=null
  if(s.order)job={origin:a[s.order.from],target:a[s.order.to],time:s.order.remaining,pay:s.order.pay}
  const active=()=>s.storyOn&&s.stage<8&&!game.taxi.current&&!career.active&&!job&&!life.events?.active&&!life.side?.active&&!life.vault?.active&&!life.league?.active&&!life.cab?.active&&!life.neighborhood?.active
  const playing=()=>active()&&!career.waypoint
  const close=()=>life.close()
  const show=p=>life.open(p)
  function flush(){
    if(group.length)life.society.clearEnemies('story')
    group=[];leg=0;seen=false;running=false;passed=false
  }
  function go(place){
    if(life.vault?.active||life.side?.active||life.cab?.active||life.league?.active||game.taxi.current||career.active||running||job||life.events?.active){
      say('현재 일의 목적지를 우선 안내합니다')
      return
    }
    career.waypoint=place
    close()
    say(place.name+'  ·  길 안내 시작','checkpoint')
  }
  function next(extra='',amount){
    const [title,,,,base]=chapters[s.stage]
    s.stage++
    s.pickup=s.intel=false
    s.storyOn=s.stage<8
    career.waypoint=null
    flush()
    life.money.earn(amount??base,title,2)
    life.banner={title,sub:extra||'다음 장  ·  '+(chapters[s.stage]?.[0]||'자유 탐험'),at:life.uiTime,value:amount??base}
    if(s.stage===8)life.credits=true
  }
  function select(){
    if(s.stage>=8)return
    if(life.vault?.active)return say('먼저 금고 의뢰를 마쳐 주세요')
    if(life.side?.active)return say('먼저 소라의 취재를 마쳐 주세요')
    if(job)return say('먼저 진행 중인 배달을 마쳐 주세요')
    s.storyOn=!s.storyOn
    career.waypoint=null
    if(!s.storyOn)flush()
    career.persist()
    close()
    say(s.storyOn?'본편 길 안내를 켰습니다':'본편 일시 정지 · 자유 탐험')
  }
  function delivery(origin){
    if(life.vault?.active||life.side?.active||life.events?.active)return say('현장의 일을 먼저 마쳐 주세요')
    if(job){
      if(job.target===origin){
        const amount=Math.round(job.pay+Math.max(0,job.time)*2)
        job=null
        s.deliveries++
        career.waypoint=null
        close()
        life.money.earn(amount,'특급 배달',1)
      }else say(job.target.name+' 계산대로 배달해 주세요')
      return
    }
    if(running||game.taxi.current||career.active)return say('진행 중인 일을 마쳐 주세요')
    const candidates=jobStops.filter(k=>k!==origin.id)
    const target=a[candidates[(s.deliveries*5+(origin===a.store?0:2)+Math.floor(s.deliveries/9))%candidates.length]]
    const d=distance(origin,target)
    const pay=Math.round((125+d*1.6)*(1+level(s)*.10)),time=20+d*.16
    show(dialogue('수리',target.name+' 계산대까지 특급 배달이야. 기본 '+cash(pay)+'에 '+Math.ceil(time)+'초 중 남은 시간만큼 팁을 줘. 늦어도 기본 요금은 받아.',
      '소포 받기',()=>{
        flush()
        job={target,pay,time,origin}
        career.waypoint=null
        close()
        say(target.name+'에 배달하세요','checkpoint')
      },[{name:'다음에 할게',run:close}]))
  }
  function cancel(){
    if(job){job=null;say('배달을 취소했습니다')}
    if(game.taxi.current)game.taxi.cancel()
    if(career.active||career.results)career.cancel()
    flush()
    close()
  }
  function contact(place){
    if(job?.target===place)return {name:'소포 전달',run:()=>delivery(place)}
    if(!active())return
    if(s.stage===0){
      if(!s.pickup&&place===a.store)return {name:'수리의 소포 받기',run:()=>show(dialogue('수리','리오, 솔라나 식당에 라임 소다 두 병 부탁해. 병 밑에 붙인 건 떼지 마. 라디오에서 우리 이름이 들리면 바로 전화하고.',
        '배달을 맡는다    +$400',()=>{
          s.opened=true;s.pickup=true;career.waypoint=null;career.persist()
          close();say('소포를 받았습니다 · 아래쪽 문으로 나가세요','checkpoint')
        },[{name:'물건만 구입할게',run:()=>life.shop.counter(place,true)},{name:'나중에 받기',run:close}]))}
      if(s.pickup&&place===a.diner)return {name:'솔라나에 소포 전달',run:()=>show(dialogue('DJ 노바','병 밑의 테이프에 철거 명단이 녹음돼 있어. 내 방송국도, 네가 자란 거리가 전부. 블랙핀이 수리를 뒤쫓고 있어. 하버 무기점의 마라를 찾아가.',
        '테이프를 뒤집어 본다',()=>{close();s.deliveries++;next('마라가 하버 무기점에서 기다린다')}))}
    }
    if(s.stage===1&&place===a.arms&&!s.intel)return {name:'마라에게 테이프 건네기',run:()=>show(dialogue('마라','포트 인디고를 밀어 버리고 사설 부두를 세울 거래. 수리가 구조대 초소에서 포위됐어. 총을 하나 골라. 방탄복은 내가 댈게.',
      '장비 확인',()=>{
        s.intel=true;s.armor=Math.max(50,s.armor);career.persist()
        close();if(!checkGun())life.shop.counter(place)
      }))}
    if(s.stage===7&&place===a.club)return {name:'노바와 마지막 방송',run:ending}
  }
  function ending(){
    show(dialogue('DJ 노바','철거 명단도, 시장의 뒷거래도 테이프에 남아 있어. 증거를 틀면 블랙핀이 방송국을 닫겠지. 그쪽에 팔면 우리만 조용히 떠날 수 있어. 리오, 마이크 켤까?',
      '모두에게 방송한다    +$2,300',()=>finish('public'),[{name:'블랙핀과 거래한다    +$4,800',run:()=>finish('private')}]))
  }
  function finish(choice){
    s.routeChoice=choice
    close()
    if(choice==='public'&&!s.businesses.includes('club'))s.businesses.push('club')
    next(choice==='public'?'주민들이 미라지의 열쇠를 건넸다':'말없이 돌아가는 녹음기',choice==='public'?2300:4800)
  }
  function checkGun(){
    if(s.stage===1&&s.intel&&Object.keys(s.ammo).length){
      next('선셋 비치에 도착한 구조 신호')
      return true
    }
    return false
  }
  function decoded(){
    if(!active()||s.stage!==3)return
    next('항구의 창고 주소를 해독했다')
  }
  function objective(){
    if(life.cab?.active)return life.cab.goal
    if(life.league?.active)return life.league.goal
    if(life.vault?.active)return life.vault.goal
    if(life.side?.active)return life.side.goal
    if(life.events?.active)return life.events.goal
    if(job)return job.target
    if(life.neighborhood?.active)return life.neighborhood.goal
    if(!active())return null
    return [s.pickup?a.diner:a.store,a.arms,beach,a.club,record,
      running?stops[leg]:a.store,running?seaRoute[leg]:slip,a.club][s.stage]||null
  }
  function instruction(){
    const room=life.room?.place
    if(life.cab?.active)return life.cab.instruction
    if(life.league?.active)return life.league.instruction
    if(life.vault?.active)return life.vault.instruction
    if(life.side?.active)return life.side.instruction
    if(life.events?.active)return life.events.instruction
    if(life.neighborhood?.active)return life.neighborhood.instruction
    if(job)return job.target.name+'에 배달 · 팁 '+cash(Math.ceil(job.time*2))
    if(!playing())return null
    const p=game.p
    switch(s.stage){
      case 0:return s.pickup?'솔라나 식당에 소포 전달':'웨이브 편의점에서 배달 받기'
      case 1:return s.intel?'무기 구매 · 코발트 권총 $280':'하버 무기점에서 마라 만나기'
      case 2:return group.length?'수리를 지키세요  ·  남은 조직원 '+group.filter(n=>n.hp>0).length:'선셋 비치의 구조 신호 확인'
      case 3:return room===a.club?'오른쪽 디제이 부스로 이동':'미라지 디제이 부스에서 암호 해독'
      case 4:return seen&&group.some(n=>n.hp>0)?'경비를 따돌리거나 제압하세요':actionNames(life).crouch+' · 웅크리고 송장 촬영'
      case 5:
        if(running)return leg===3?'추적을 끊고 수배를 해제하세요':p.onFoot?'다시 차에 타고 게이트를 통과하세요':'송신 게이트를 차로 통과   '+leg+' / 3'
        if(traffic.heat)return '수배를 풀고 웨이브 앞에 차를 세우세요'
        if(distance(p,a.store)>=20||p.kind==='boat')return '차를 타고 웨이브 앞 도로로 이동'
        return p.onFoot?'편의점 앞에서 차에 타세요':'운전석에서 '+actionNames(life).use+' · 송신기 가동'
      case 6:
        if(!running)return '선착장에서 보트 탑승'
        if(leg===3)return '폐등대 중계기 재가동'
        if(p.swim&&!traffic.heat)return '보트에 타거나 '+actionNames(life).tow+' · 귀항 후 재출발'
        return '보트로 부표 통과   '+leg+' / 3'
      case 7:return '미라지에서 마지막 방송 결정'
    }
  }
  function prompt(){
    if(!playing())return
    const p=game.p
    if(s.stage===4&&p.onFoot&&distance(p,record)<4.6){
      return {name:'송장 촬영',key:'E',run:()=>{
        if(group.some(n=>n.hp>0&&n.alerted))return say('전투 중에는 촬영할 수 없어요')
        if(!p.crouch&&group.some(n=>n.hp>0))return say(actionNames(life).crouch+' · 웅크려 경비의 시선을 피하세요')
        s.photo++
        life.capture={at:life.uiTime,recorded:false}
        notify({sound:'reload'})
        const reward=seen?850:1210
        if(!seen)s.clean++
        next(seen?'송장을 확보했다':'들키지 않고 잠입 성공  +$360',reward)
      }}
    }
    if(s.stage===5&&!running&&!traffic.heat&&distance(p,a.store)<20&&!p.onFoot&&p.kind!=='boat'){
      return {name:'송신기 가동 · 도주 시작',key:'E',run:()=>{
        running=true;leg=0
        life.crime(2,'relay')
        say('북쪽으로 세 곳 통과 후 도주하세요','chase')
      }}
    }
    if(s.stage===6&&running&&leg===3&&distance(p,relay)<12){
      return {name:'중계기 전원 연결',key:'E',run:()=>next('테이프가 도시로 전송됐다')}
    }
  }
  function tick(dt){
    if(job)job.time=Math.max(0,job.time-dt)
    if(!playing()||life.room||life.transition)return
    const p=game.p
    if(s.stage===2){
      if(!group.length&&distance(p,beach)<39){
        group=[[-4,-5,'로크','fists'],[5,-10,'핀치','pistol'],[1,5,'베일','fists']].map(([x,z,name,weapon])=>
          life.society.spawn('gang',beach.x+x,beach.z+z,{name,tag:'story',weapon,hp:61,yaw:-PI/2}))
        say('수리   “모래사장에 세 명이야!”','chase')
      }
      if(group.length&&group.every(n=>n.hp<=0))next('수리 구출  ·  본편은 클럽, 외전은 휴대폰에서')
    }else if(s.stage===4){
      if(!group.length&&distance(p,record)<62){
        group=[[-10,-2,-1.6],[10,-4,1.6],[-1,-15,0]].map(([x,z,yaw],i)=>
          life.society.spawn('gang',record.x+x,record.z+z,{name:'블랙핀 경비 '+(i+1),tag:'story',watch:true,yaw,weapon:'pistol'}))
        say(actionNames(life).crouch+' · 경비 시야 밖에서 웅크리세요','checkpoint')
      }
      if(!seen&&group.some(n=>n.alerted||n.hp<n.maxHp)){seen=true;say('침입 발각 · 경비를 피하거나 제압하세요','chase')}
    }else if(s.stage===5&&running){
      if(!p.onFoot&&leg<3&&distance(p,stops[leg])<14){
        leg++
        if(leg===3)life.crime(2,'relay')
        notify({sound:'checkpoint'})
      }
      if(leg===3&&!traffic.heat)next('해상 주파수를 수신했다')
    }else if(s.stage===6){
      if(!running&&p.kind==='boat'){running=true;leg=0;notify({sound:'checkpoint'})}
      if(running&&leg<3&&p.kind==='boat'&&distance(p,seaRoute[leg])<15){
        leg++;notify({sound:'checkpoint'})
      }
    }
  }
  return {contact,select,go,delivery,cancel,tick,prompt,checkGun,decoded,flush,get job(){return job},get leg(){return leg},
    get active(){return active()},get running(){return running},get group(){return group},get seen(){return seen},
    get chapter(){return chapters[s.stage]},get goal(){return objective()},get instruction(){return instruction()}}
}
