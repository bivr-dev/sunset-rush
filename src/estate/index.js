import {createRoom} from '../places/index.js'
import {cash,rideNames} from '../life/state.js'
import {row,listPanel} from '../life/shop.js'
import {homeIds,themes,appliances,initDecor} from './state.js'

export {initDecor} from './state.js'

const rows=[
  [],[-1.43],[-2.78,2.78],[0,-5.34,5.34],[-2.68,2.68,-8.04,8.04]
]

export function createGarageRoom(save,home){
  const cars=save.owned.filter(kind=>save.fleet[kind])
  const width=cars.length<3?12.34:cars.length===3?17.21:22.63
  const place={id:'garage',name:home.name+' · 개인 차고',width,x:home.x,z:home.z,color:home.color}
  const room=createRoom(place)
  room.slots=[]
  room.home=home
  room.bounds.north=-6.6-9.05*Math.floor(Math.max(0,cars.length-1)/4)
  room.bounds.south=5.123
  room.spots[0].name='집으로 돌아가기'
  room.spots[0].radius=1.135
  for(const side of [-1,1])room.fixtures.push({type:'equipment',x:side*(width/2-1.84),
    z:room.bounds.north+.548,w:3.181,d:1.081,side})
  for(const [i,kind] of cars.entries()){
    const n=Math.floor(i/4),columns=rows[Math.min(4,cars.length-n*4)]
    const x=columns[i%4],z=-1.706-9.049*n
    const bike=kind==='bike',boat=kind==='boat'
    const id='garage-'+kind,name=rideNames[kind],record=save.fleet[kind]
    const wreck=record.hp<=0
    const car={...record,id,kind,x,z,wreck,name,used:save.kind===kind}
    room.slots.push(car)
    room.fixtures.push({type:'bay',x,z,w:bike?2.46:3.44,d:bike?3.42:boat?6.055:5.527})
    room.spots.push({id,name:name+(wreck?' 복구 후 출고':boat?' 선착장 출고':' 출고 및 탑승'),x,
      z:z+(bike?2.59:boat?3.798:3.593),radius:1.495})
  }
  return room
}

export function createEstate(game,notify=()=>{}){
  const {life,career}=game,s=career.save
  if(!s.decor)initDecor(s,s)
  const say=(text,sound='menu')=>notify({text,sound})
  const residence=()=>{
    const id=life.room?.place.id
    return homeIds.includes(id)&&s.properties.includes(id)?id:null
  }
  let previous=null

  function enterGarage(){
    if(!residence())return
    life.shop.remember()
    previous=life.room
    life.room=createGarageRoom(s,previous.place)
    notify({sound:'door'})
  }
  function leaveGarage(){
    if(!previous||life.room?.place.id!=='garage')return
    life.room=previous
    previous=null
    Object.assign(life.room.p,{vx:0,vz:0,speed:0,faceYaw:-Math.PI*.5})
    notify({sound:'door'})
  }

  function dispatch(car){
    const kind=car.kind
    if(!s.owned.includes(kind)||!previous||life.room?.place.id!=='garage')return
    if(game.traffic.heat||career.active||game.taxi.current||life.story.running)
      return say('추격과 임무가 끝난 뒤 출고할 수 있어요')
    if(car.wreck&&s.balance<90)return say('복구하려면 현금 '+cash(90-s.balance)+'가 더 필요해요','lose')
    life.shop.flagVehicle(kind)
    if(life.panel)return
    const boat=kind==='boat'
    const vehicle=boat?life.marine.boat:game.owned
    if(!vehicle.active||vehicle.wreck||vehicle.kind!==kind)return
    life.room=previous
    previous=null
    life.shop.leave()
    if(!boat){
      if(career.waypoint===vehicle)career.waypoint=null
      game.mount(vehicle)
    }
    career.persist()
    say(car.name+(boat?'  ·  애저만 선착장에 준비됐습니다':'  ·  출고했습니다'),'door')
  }
  function vehicle(id){
    if(id==='exit')return leaveGarage()
    const car=life.room.slots.find(slot=>slot.id===id)
    if(!car)return
    if(!car.wreck)return dispatch(car)
    life.open(listPanel(car.name+' 복구','파손된 차량을 복구한 뒤 출고합니다. 현재 현금 '+cash(s.balance),[
      row('복구 후 출고',()=>dispatch(car),cash(90)),
      row('차고에 두기',life.close)
    ],'confirm'))
  }

  function decorate(){
    const id=residence()
    if(!id)return
    const d=s.decor[id],room=life.room
    const active=themes[d.theme].name
    const install=(title,price,apply)=>{
      if(price&&!life.money.pay(price,title))return
      apply()
      const updated=createRoom(room.place,s)
      Object.assign(updated.p,{...room.p,vx:0,vz:0,speed:0})
      life.room=updated
      life.close()
      career.persist()
      say(title+'  ·  집에 적용했습니다','coin')
    }
    const preview=item=>item.key?{key:item.key}:{theme:themes.indexOf(item)}
    const confirm=(item,apply)=>life.open({...listPanel(item.name,item.note+'  ·  '+room.place.name+'에 설치합니다.',[
      row('구매하고 설치',()=>install(item.name,item.price,apply),cash(item.price)),
      row('취소',decorate)
    ],'confirm'),back:decorate,decorPreview:preview(item)})
    const lines=themes.map((kit,n)=>{
      const current=d.theme===n,own=d.kits.includes(n)
      const use=()=>{
        if(current)return say('이미 사용 중인 인테리어입니다')
        if(own)return install(kit.name,0,()=>{d.theme=n})
        confirm(kit,()=>{d.kits.push(n);d.theme=n})
      }
      return {...row(kit.name,use,current?'사용 중':own?'보유':cash(kit.price),kit.note),decorPreview:preview(kit)}
    })
    for(const item of appliances){
      if(!d[item.key]){
        const buy=()=>confirm(item,()=>{d[item.key]=true})
        lines.push({...row(item.name,buy,cash(item.price),item.note),decorPreview:preview(item)})
      }
    }
    life.open(listPanel('집 꾸미기',room.place.name+'  ·  '+active+'  ·  현금 '+cash(s.balance),lines))
  }

  function use(id){
    const home=residence()
    if(!home)return
    if(id==='decor')return decorate()
    const d=s.decor[home]
    if(!d[id])return
    if(id==='stereo'){
      life.panels.radio()
      life.panel.back=life.close
      return
    }
    const meal=id==='fridge'
    if(!meal&&id!=='bench')return
    const stat=meal?'hp':'armor',day=meal?'mealDay':'gearDay'
    const name=meal?'체력':'방어구'
    if(d[day]===s.day)return say('오늘은 이미 사용했어요. 내일 다시 오세요')
    const gain=Math.min(meal?40:25,100-s[stat])
    if(gain<=0)return say(name+(meal?'이':'가')+' 가득 찼습니다')
    s[stat]+=gain
    d[day]=s.day
    if(meal){life.foodItem='soda';life.eating=1.1}
    career.persist()
    say((meal?'과일 주스':'방탄판 교체')+'  ·  '+name+' +'+gain,meal?'eat':'coin')
  }

  function interact(id){
    if(life.room?.place.id==='garage')return vehicle(id)
    if(id==='garage')return enterGarage()
    use(id)
  }
  return {enterGarage,leaveGarage,interact,decorate}
}
