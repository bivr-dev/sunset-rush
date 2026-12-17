import {clamp,distance} from '../world.js'

export const calls=[
  {id:'medic',name:'골든타임',pay:165,hint:'구급대가 올 때까지 초록 신호에 맞춰 세 번 응급처치하세요.'},
  {id:'fire',name:'엔진 과열',pay:190,hint:'소화기를 집고 불길을 바라본 채 조준 버튼을 눌러 분사하세요.'},
  {id:'push',name:'멈춰 버린 택시',pay:145,hint:'택시 뒤에 서서 표시된 주차 칸까지 차를 밀어 주세요.'},
  {id:'bag',name:'가방을 훔친 강도',pay:235,hint:'강도를 제압하고 가방을 찾아 주인에게 돌려주세요.'},
  {id:'film',name:'바람에 날린 필름',pay:155,hint:'인도에 떨어진 필름 세 통을 찾아 사진가에게 건네세요.'}
]
const action=(name,run)=>({key:'E',name,run})
const face=(p,pt)=>Math.atan2(pt.x-p.x,p.z-pt.z)
const within=(p,pt,range)=>pt&&distance(p,pt)<range
const chestReady=p=>p.onFoot&&!p.swim&&!p.height

function ambulance(c,game,say){
  const {life}=game
  const person=c.person
  Object.assign(person,{hp:0,dead:true,down:1,state:'down',fellAt:game.time})
  c.pulses=0
  c.beat=0
  c.green=false
  let pulse=0,last=-1
  c.goal=person
  c.step=dt=>{
    if(!person.dead){
      if(c.pulses<3)c.failure='구급대가 도착해 처치를 마쳤습니다'
      return
    }
    if(c.stage!=='care'){
      c.hint='쓰러진 시민에게 다가가 E'
      return
    }
    pulse+=dt/1.13
    c.beat=pulse%1
    c.green=Math.abs(c.beat-.5)<.218&&last!==Math.floor(pulse)
    c.hint='초록색에 E  ·  응급처치 '+c.pulses+' / 3'
  }
  c.interact=()=>{
    if(!within(game.p,person,2.95))return
    if(c.stage!=='care')return action('응급처치 시작',()=>{
      c.stage='care'
      life.emergency('medic',person)
      say('원 두 개가 겹쳐 초록색이 되면 E','station')
    })
    return action(c.green?'지금 압박!':'가슴 압박 · 초록 신호를 기다리세요',()=>{
      if(!c.green){say('조금 더 기다리세요','menu');return}
      last=Math.floor(pulse)
      c.green=false
      c.pulses++
      if(c.pulses<3){say(c.pulses+' / 3  ·  좋아요','checkpoint');return}
      if(life.society.rescue(person))c.done=true
    })
  }
}

function fire(c,game,say){
  const {life}=game
  const car=c.car
  const tool=c.site.at(-3.85,1.21)
  c.tool=tool
  c.nozzle=c.site.at(1.15)
  c.goal=tool
  c.progress=0
  c.step=dt=>{
    if(car.wreck){c.failure='차량이 폭발했습니다';return}
    if(c.stage!=='spray'){
      c.hint='차 뒤의 빨간 소화기를 집으세요'
      return
    }
    if(!car.burning){c.failure='소방대가 진압을 마쳤습니다';return}
    const p=game.p
    const range=distance(p,c.nozzle)
    const facing=Math.cos(face(p,c.nozzle)-p.yaw)>.57
    p.extinguisher=!!(chestReady(p)&&game.career.save.weapon==='fists')
    c.spraying=!!(life.combat.aim&&p.extinguisher&&range<7.4&&facing)
    c.progress=clamp(c.progress+dt*(c.spraying?.53:-.05))
    c.hint=!p.extinguisher?'맨손으로 전환해 소화기 들기':range>=7.4?'소화기 사정거리 안으로 이동':!facing?'차 앞쪽의 불길을 향해 회전':'I 또는 우클릭 꾹  ·  진압 '+Math.round(c.progress*100)+'%'
    if(distance(p,car)<2.5)c.hint='열 피해! S 로 물러나며 I 로 분사'
    if(c.spraying&&game.time-(c.soundAt||-1)>.96){
      c.soundAt=game.time
      say(null,'spray')
    }
    if(c.progress>=1&&life.combat.extinguish(car)){c.spraying=false;c.done=true}
  }
  c.interact=()=>{
    if(c.stage==='spray'||!within(game.p,tool,3.2))return
    return action('소화기 집기',()=>{
      c.stage='spray'
      c.goal=c.nozzle
      game.p.yaw=game.p.faceYaw=face(game.p,c.nozzle)
      game.view.snap=true
      c.weapon=game.career.save.weapon
      life.combat.equip('fists',true)
      life.combat.damageCar(car,100,car)
      car.burning=20
      say('불길을 보고 I 또는 우클릭을 꾹 누르세요','station')
    })
  }
}

function taxi(c,game,say){
  const car=c.car
  const end=8.5
  c.bay=c.site.at(end)
  c.goal=c.site.at(-3)
  c.moved=0
  c.step=dt=>{
    if(car.wreck||car.burning){c.failure='택시를 더 밀 수 없습니다';return}
    if(c.stage!=='push'){
      c.hint='택시 뒤 범퍼에 다가가 E'
      return
    }
    const p=game.p
    const behind=c.site.at(c.moved-2.87)
    const atBack=chestReady(p)&&within(p,behind,1.34)
    p.pushing=atBack&&Math.cos(p.faceYaw-car.yaw)>.68&&game.career.save.weapon==='fists'
    const force=atBack?Math.max(0,Math.cos(p.faceYaw-car.yaw))*Math.abs(p.speed):0
    const blocked=game.cars.some(other=>other!==car&&other.active&&distance(other,car)<4.6&&distance(other,c.bay)<distance(car,c.bay)+2.8)
    car.speed=blocked?0:clamp(force*.79,0,3.42)
    c.moved=Math.min(end,c.moved+dt*car.speed)
    Object.assign(car,c.site.at(c.moved))
    c.goal=atBack?c.bay:behind
    c.hint=blocked?'앞쪽 차량이 지나가길 기다리세요':atBack?'W 로 택시 밀기  ·  '+(end-c.moved).toFixed(1)+' m':'택시 뒤쪽으로 돌아오세요'
    if(c.moved>=end){
      car.speed=0
      car.hp=76
      car.brake=true
      c.done=true
    }
  }
  c.interact=()=>{
    const where=c.site.at(c.moved-2.89)
    if(!within(game.p,where,3.6)||car.speed>.3)return
    if(c.stage==='push'&&within(game.p,where,1)&&Math.cos(game.p.yaw-car.yaw)>.88)return
    return action('뒤 범퍼 잡기',()=>{
      if(game.field.collides(where,.43))return say('뒤쪽에 공간이 필요합니다','menu')
      c.stage='push'
      Object.assign(game.p,where,{faceYaw:car.yaw,yaw:car.yaw,speed:0})
      game.view.snap=true
      c.weapon??=game.career.save.weapon
      game.life.combat.equip('fists',true)
      say('W 로 주차 칸까지 밀어주세요','door')
    })
  }
}

function collect(c,game,say){
  const robbery=c.id==='bag'
  const owner=c.person
  const {life}=game
  c.items=robbery?[]:[c.site.at(-7.5,.78),c.site.at(5.65,1.2),c.site.at(10.9,.24)]
  c.goal=owner
  c.start=()=>{
    if(!robbery)return
    const pt=c.site.at(8.3,.74)
    c.bandit=life.society.spawn('gang',pt.x,pt.z,{
      tag:'street-'+c.serial,watch:true,weapon:'fists',name:'주먹 패거리',hp:65,yaw:c.site.yaw+Math.PI
    })
    c.goal=c.bandit
    c.stage='fight'
  }
  c.step=()=>{
    if(owner.dead){c.failure='의뢰인이 다쳤습니다';return}
    if(c.stage==='fight'){
      if(c.bandit.hp>0){
        c.hint='강도를 제압하세요  ·  B 근접 공격'
        return
      }
      c.items.push({x:c.bandit.x,z:c.bandit.z})
      c.stage='collect'
    }
    if(c.items.length){
      c.goal=c.items.reduce((a,b)=>distance(game.p,a)<distance(game.p,b)?a:b)
      c.hint=robbery?'바닥에 떨어진 가방 회수':'필름 수색  ·  '+(3-c.items.length)+' / 3'
    }else{
      c.goal=owner
      c.hint=robbery?'가방을 돌려주세요':'사진가에게 필름을 가져가세요'
    }
  }
  c.interact=()=>{
    if(c.stage==='fight')return
    if(c.items.length){
      const item=c.items.find(x=>within(game.p,x,2.5))
      if(!item)return
      return action(robbery?'가방 회수':'필름 줍기',()=>{
        c.items.splice(c.items.indexOf(item),1)
        say(robbery?'가방을 찾았습니다':'필름  '+(3-c.items.length)+' / 3','checkpoint')
        c.step()
      })
    }
    if(within(game.p,owner,3.4))return action(robbery?'가방 돌려주기':'필름 건네기',()=>{
      life.line={who:owner.name,job:owner.job,text:robbery?'저 가방에 이번 달 월세가 들었어요. 정말 고마워요!':'일몰 사진이 다 여기 있어요. 다음 전시 때 꼭 오세요!',skin:owner.skin,at:life.uiTime}
      c.done=true
    })
  }
}

export function createCall(game,def,site,serial,say){
  const c={...def,x:site.x,z:site.z,site,serial,stage:'waiting',accepted:false,goal:site}
  const {society}=game.life
  if(c.id==='fire'||c.id==='push'){
    const push=c.id==='push'
    c.car=game.addPark({
      id:push?'incident-taxi':'incident-fire',active:true,locked:true,hp:push?45:21,
      x:site.x,z:site.z,yaw:site.yaw,speed:0,steer:0,brake:true,kind:push?'taxi':'sedan',paint:push?0xffba36:0xf45677
    })
  }else{
    const pos=site.at(0,.95)
    const photographer=c.id==='film'
    c.person=society.spawn('civilian',pos.x,pos.z,{
      profession:photographer?'photographer':'tourist',skin:photographer?24:3,yaw:site.yaw,
      job:photographer?'해변 사진가':'여행객',brave:false,tag:'street-'+serial
    })
    Object.assign(c.person,{state:'meet',timer:220})
  }
  const scenario={medic:ambulance,fire,push:taxi,film:collect,bag:collect}
  scenario[c.id](c,game,say)
  return c
}
