import {distance} from '../world.js'
import {addresses} from '../life/state.js'
import {responseVehicle} from '../response/dispatch.js'

export const bank=addresses.bank
const contracts=[
  ['분수 공원 서문',-177.6,-142,'베라',9,'검은 파도호의 사라진 승객 명단'],
  ['라스팔마스 광장',-302.4,-41,'데니스',6,'항만 하역반의 미지급 급여 명세'],
  ['미라지 북문',-14,24,'제인',5,'해고된 음향 기사들의 녹음 원본'],
  ['인디고 차고 옆',-206.4,213,'페드로',11,'정비 일지를 바꿔 쓴 흔적'],
  ['코럴 언덕 입구',-399,-31,'루스',8,'서부 부두의 선박 사진 원판'],
  ['카프리 극장가',-14.4,158,'다넬',12,'오락기 안에 숨긴 두 번째 장부']
]
const publics=[['소라',5],['도윤',10],['로지',4]]
const privates=[['솔',2],['박 변호사',20],['테오',13]]

export function contract(save,home=false){
  const turn=save.vault.runs
  const [place,x,z,name,skin,story]=contracts[turn%contracts.length]
  const isPublic=save.routeChoice==='public',isPrivate=save.routeChoice==='private'
  const [who,look]=isPublic?publics[turn%3]:isPrivate?privates[turn%3]:[name,skin]
  const branch=isPublic?'공개 방송을 들은 항만신문 기자':isPrivate?'비공개 거래를 맡은 법률팀':'피해자 모임의 연락책'
  const house=home&&addresses[save.properties[turn%save.properties.length]]
  const goal=house?{x:house.x,z:house.z+(house.id==='villa'?-2.4:3.4),name:house.name+' 앞'}:{x,z,name:place}
  const length=distance(goal,bank)
  return {goal,story,who,skin:look,branch,house:house?.id||null,
    reward:Math.round((385+length*.79+(house?95:0)+(isPrivate?80:0))/5)*5,
    rep:isPublic?6:3,limit:Math.round(83+length*.29)}
}

// Make a physical checkpoint on one of the roads to the rendezvous. Leave the
// outer lanes open and skip occupied positions, including personal vehicles.
export function checkpoint(game,delivery){
  const goal=delivery.plan.goal,dx=goal.x-bank.x,dz=goal.z-bank.z
  const vertical=Math.abs(dx)<=Math.abs(dz)
  const direction=vertical?Math.sign(dz):Math.sign(dx)
  const count=delivery.heat===1?1:2
  for(const dist of [54,63,41,70,29]){
    const cx=vertical?-192:-192+direction*dist
    const cz=vertical?(direction>0?dist:-dist-10):0
    const units=[]
    for(let i=0;i<count;i++){
      const s=(i?1:-1)*2.7*direction
      const pos={x:cx+(vertical?s:0),z:cz+(vertical?0:s),yaw:vertical?Math.PI*.5-.13:Math.PI-.17}
      if(game.field.collides(pos,2.49)||game.cars.some(o=>o.active&&distance(o,pos)<6.2)||
        game.life.people.some(n=>n.active&&distance(n,pos)<4.5))break
      units.push(pos)
    }
    if(units.length!==count)continue
    return units.map((point,i)=>Object.assign(responseVehicle(game,'vault-block-'+i,'patrol'),point,
      {paint:0xfff5ed,roadblock:true,active:true,brake:true,lights:true}))
  }
  return []
}

export function launch(game,job){
  const {life,p}=game
  const {goal,who,skin,branch}=job.plan
  job.contact=life.society.spawn('civilian',goal.x,goal.z,{
    skin,name:who,job:branch,protected:true,tag:'vault',yaw:Math.PI
  })
  job.phase='chase'
  job.startHP=game.career.save.hp
  job.blocks=checkpoint(game,job)
  // Face away from the facade when the destination is behind the bank.
  if(Math.sin(p.yaw)<-.2){
    p.yaw=p.faceYaw=goal.z<bank.z?0:Math.PI
    game.view.snap=true
  }
  life.crime(job.heat,p)
}

export function clearBlock(game,job){
  for(const car of job.blocks){
    car.active=false
    car.lights=false
    game.removePark(car)
  }
  job.blocks=[]
}

export function release(game,job){
  clearBlock(game,job)
  if(job.contact)game.life.society.dismiss(job.contact)
  if(!game.career.waypoint)game.career.waypoint=job.previous||null
}

export function report(game,job,dt){
  const {p,traffic}=game
  job.elapsed+=dt
  if(p===game.owned){
    job.travel+=Math.abs(p.speed)*dt
    if(p.hp<job.carHP-2||p.burning||p.wreck)job.dented=true
  }
  if(job.blocks.length&&!traffic.heat)clearBlock(game,job)
  if(traffic.heat){
    if(game.life.response?.concealed)job.cover+=dt
    job.maxHeat=Math.max(job.maxHeat,traffic.heat)
    job.phase='chase'
  }else job.phase='deliver'
}

export function payout(job){
  const quick=job.heat===1
  const sneak=job.cover>1.05
  const driver=job.travel>20&&!job.dented
  const hurry=job.elapsed<job.plan.limit*.5
  const bonuses=[]
  if(quick)bonuses.push(['빠른 퍼즐',85])
  if(sneak)bonuses.push(['엄폐 은신',65])
  if(driver)bonuses.push(['개인 차 무사고',100])
  if(hurry)bonuses.push(['조기 인계',60])
  const amount=job.plan.reward+bonuses.reduce((sum,[,pay])=>sum+pay,0)
  return {bonuses,amount,rep:job.plan.rep+(driver?1:0)}
}
