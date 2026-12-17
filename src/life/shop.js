import {level} from './citydata.js'
import {places,createRoom,gamesCorner} from '../places/index.js'
import {paints} from '../career.js'
import {countStamps,fullBook,rewardPaint,stampGoal,sunsetGold} from './stamps.js'
import {packages,kitFor,unpackParts} from '../tuning.js'
import {carState} from '../driving.js'
import {weapons} from '../action/weapons.js'
import {distance,clamp,snapToRoad} from '../world.js'
import {addresses,homes,firms,food,styles,ridePrices,rideNames,clockText,cash} from './state.js'

export const row=(name,run,right='',hint='',icon='')=>({name,run,right,hint,icon})
export const listPanel=(title,desc,items,type='list')=>({title,desc,items,type})
const colors=['체리','민트','레몬','버블검','보라','퍼시픽','진주','흑진주']
export function createShop(game,notify) {
  const {career,life,owned}=game,s=career.save,m=life.money
  const say=(text,sound='menu')=>notify({text,sound})
  const open=panel=>life.open(panel)
  const close=()=>life.close()
  const commit=(text,sound='coin')=>{career.persist();if(text)say(text,sound)}
  const confirm=(title,detail,yes,run,cancel=close)=>open(listPanel(title,detail,[row(yes,run),row('취소',cancel)],'confirm'))
  function parkSpot(pt=game.p,car=owned) {
    const road=snapToRoad(pt.x,pt.z)
    const ns=Math.abs(Math.sin(road.yaw))<.5
    const base=ns?Math.round(road.x/96)*96:Math.round(road.z/96)*96
    const dir=ns?(pt.x<base?-1:1):(pt.z<base?-1:1)
    const yaw=ns?(pt.yaw&&Math.cos(pt.yaw)<-.1?Math.PI:0):Math.PI/2
    for(const side of [dir,-dir])for(const dist of [0,5,-5,10,-10,16,-16,24,-24]){
      const pos=ns?{x:base+11.3*side,z:clamp(pt.z+dist,-386,385),yaw}:
        {x:clamp(pt.x+dist,-577,3),z:base+11.3*side,yaw}
      if(game.field.collides(pos,1.31)||game.cars.some(c=>c!==car&&c.active&&distance(c,pos)<5.35)||distance(pos,pt)<2.1)continue
      return pos
    }
    return road
  }
  function remember(){
    if(owned.active&&!owned.loaner&&s.fleet[owned.kind]){
      const b=s.fleet[owned.kind]
      b.hp=owned.wreck||owned.burning?0:Math.round(owned.hp??100)
      b.tune=owned.tune||0;b.kit=kitFor(owned).id;b.paint=owned.paint
    }
    if(life.marine?.boat?.personal&&s.fleet.boat){
      s.fleet.boat.hp=Math.round(life.marine.boat.hp??100)
    }
  }
  function assign(kind,pt,keep=false){
    if(!s.owned.includes(kind))return
    if(!keep)remember()
    const b=s.fleet[kind]??=({paint:s.paint,tune:0,hp:100})
    if(kind==='boat'){
      life.marine?.launch(b.paint)
      return
    }
    if(game.p===owned)game.stand({...parkSpot(owned),yaw:owned.yaw})
    s.kind=kind;s.paint=b.paint
    life.combat.repair(owned)
    const spot=pt||parkSpot()
    Object.assign(owned,carState({id:'rio',active:true,x:spot.x,z:spot.z,yaw:spot.yaw||0,kind,paint:b.paint}),{hp:b.hp,tune:b.tune,kit:b.kit||'base',loaner:false,wreck:b.hp<=0,locked:false})
  }
  function flagVehicle(k,ready=true){
    if(life.offshore)return say('섬에서는 출고할 수 없어요  ·  선착장으로 귀항하세요')
    if(game.traffic.heat||career.active||game.taxi.current||life.story.running||life.vault?.active||life.side?.active||life.league?.active||life.cab?.active)return say('추격과 임무가 끝나면 출고할 수 있어요')
    if(!game.p.onFoot||game.p.swim)return say('도로 근처에서 내린 뒤 불러 주세요')
    remember()
    const b=s.fleet[k]??=({paint:s.paint,tune:0,hp:100})
    const fee=b.hp<=0?90:0
    if(fee&&!ready)return confirm(rideNames[k]+'  ·  폐차 복구','자기 부담금 $90를 결제하면 차량을 복구해 가까운 도로에 내려 드립니다. 기존 튜닝과 도색은 유지됩니다.','$90 결제 및 출고',()=>flagVehicle(k))
    if(fee&&!m.pay(fee,'폐차 복구'))return
    if(fee)b.hp=100
    assign(k,null,true)
    close()
    if(k==='boat')career.waypoint=life.marine?.boat
    else if(distance(owned,game.p)>4.2)career.waypoint=owned
    commit(rideNames[k]+(k==='boat'?'  ·  선착장에 준비됨':'  ·  길가에 도착'))
  }
  const dealerPaint=k=>k==='solar'?rewardPaint:k==='taxi'?paints[2]:k==='bike'?paints[4]:k==='comet'?paints[0]:paints[5]
  function garage(dealer=false){
    remember()
    const kinds=dealer?Object.keys(ridePrices):s.owned
    const items=kinds.map(k=>{
      const mine=s.owned.includes(k),b=s.fleet[k]
      const cost=ridePrices[k],name=rideNames[k],locked=k==='patrol'&&!mine
      const solar=k==='solar'&&!mine,book=countStamps(s)
      const right=solar?(book>=stampGoal?'도장 보상':'도장 '+book+'/'+stampGoal):mine?b?.hp===0?'복구 $90':s.kind===k?'이용 중':'보관 중':locked?'카세트 '+s.tapes.length+'/12':cash(cost)
      const details=k==='solar'?'주민 수첩 도장 6개로 받는 한정판 스포츠카 · 오토벨에서 출고':k==='boat'?'해변 선착장에서 출항':k==='taxi'?'승차 후 J 로 택시 영업':k==='bike'?'날렵한 2륜 스포츠 바이크':k==='patrol'?'카세트 12개를 모아 해금':k==='comet'?'직선 가속과 니트로에 강한 스포츠카':k==='van'?'묵직하고 안정적인 조향':'거리에서 자유롭게 운전할 수 있는 개인 차량'
      const choose=()=>{
        if(solar&&book<stampGoal)return life.panels.passport(()=>garage(true))
        if(locked)return say('도시에 숨은 카세트를 모두 찾으세요')
        if(mine)return flagVehicle(k)
        confirm(name+(solar?' 인수':' 구입'),solar?'오토벨 10주년 기념 96호. 이 도시에서 여섯 가지 삶을 살아 본 사람에게만 키를 드립니다.':details+' · 구매한 차량은 개인 차고에 영구 등록됩니다.',solar?'차 키 받기  ·  무료 출고':cash(cost)+' 결제 및 출고',()=>{
          if(!m.pay(cost,name+' 구매'))return
          s.owned.push(k)
          s.fleet[k]={...unpackParts({},k),hp:100,tune:0,paint:dealerPaint(k)}
          flagVehicle(k);career.persist()
        },()=>garage(true))
      }
      return {...row(name,choose,right,details,'car'),vehicle:k,kit:b?.kit,tune:b?.tune,color:b?.paint??dealerPaint(k)}
    })
    if(!dealer)items.push(row('차량 판매점 길 안내',()=>life.story.go(addresses.dealer),'오토벨'))
    open(listPanel(dealer?'오토벨 자동차 판매점':'개인 차고',dealer?'구매 시 바로 출고됩니다. 기존 차량은 자동으로 보관됩니다.':'타고 싶은 차량을 선택하세요. 새로 출고하면 기존 차량은 보관됩니다.',items,'garage'))
  }
  function parts(){
    const k=s.kind,b=s.fleet[k]
    if(!b.kits)Object.assign(b,unpackParts(b,k))
    const list=packages.map(pkg=>{
      const has=b.kits.includes(pkg.id),selected=b.kit===pkg.id
      const fit=()=>{
        if(!b.kits.includes(pkg.id)){
          if(!m.pay(pkg.price,pkg.name+' 장착'))return
          b.kits.push(pkg.id)
        }
        owned.kit=b.kit=pkg.id
        commit(pkg.name+'  ·  장착 완료')
        parts()
      }
      const apply=()=>selected?service():has?fit():confirm(pkg.name,pkg.hint,cash(pkg.price)+' 구입 및 장착',fit,parts)
      return {...row(pkg.name,apply,selected?'장착 중':has?'무료 교체':cash(pkg.price),pkg.hint),
        kit:pkg.id,vehicle:k,color:b.paint,stats:pkg.stats}
    })
    open({...listPanel('인디고 파츠',rideNames[k]+' 전용  ·  한 번에 한 세트 장착  ·  구입 후 교체 무료',list,'garage'),
      back:service,selected:list.findIndex(x=>x.kit===b.kit)})
  }
  function service(){
    remember()
    const k=s.kind,b=s.fleet[k],car=owned
    const gratis=fullBook(s)
    const fee=gratis?0:Math.round((100-b.hp)*1.35*(level(s)>=2?.8:1))
    const options=s.league.wins.every(n=>n>0)?[...paints,0xc0ff39]:[...paints]
    if(gratis)options.push(sunsetGold)
    if(k==='solar')options.push(rewardPaint)
    const colorName=(paint,i)=>paint===sunsetGold?'애저 골드':paint===rewardPaint?'솔라 오렌지':colors[i]||'라임 펄'
    const max=b.tune>=3,price=Math.round((240+b.tune*220)*(level(s)>=3?.75:1))
    const items=[
      row('파손 수리',()=>{
        if(b.hp>=100)return say('수리할 곳이 없습니다')
        if(!m.pay(fee,'차량 수리'))return
        b.hp=100;life.combat.repair(car);commit('수리가 끝났습니다');service()
      },fee?cash(fee):b.hp<100?'무료':'정상','엔진과 차체를 온전히 복구합니다.'),
      row('엔진 튜닝',()=>{
        if(max)return say('최고 단계에 도달했어요')
        if(!m.pay(price,'엔진 튜닝'))return
        car.tune=++b.tune;commit('가속력과 최고 속도가 올랐습니다');service()
      },max?'최대':cash(price),'현재 '+b.tune+'단계  ·  단계마다 가속력과 최고 속도 +8.6%'),
      row('차체 도색',()=>open(listPanel('인디고 도장실','색상을 고르면 바로 도색합니다.',options.map((paint,i)=>({
        ...row(colorName(paint,i),()=>{
          if(paint!==b.paint&&paint!==sunsetGold&&!m.pay(85,'차량 도색'))return
          s.paint=car.paint=b.paint=paint
          commit(colorName(paint,i)+' 도색 완료');service()
        },b.paint===paint?'현재':paint===sunsetGold?'무료':'$85'),color:paint,vehicle:k,kit:b.kit,tune:b.tune
      })),'garage')),'$85'),
      row('길가로 차량 부르기',()=>flagVehicle(k),'출고'),
      {...row('특수 부품 장착',parts,kitFor(owned).name,'조향, 니트로, 장갑, 드리프트 중 하나를 고르세요.'),vehicle:k,color:b.paint,kit:b.kit,tune:b.tune}
    ]
    open(listPanel('인디고 정비소',rideNames[k]+'    내구도 '+b.hp+'%    엔진 '+b.tune+'단계',items,'garage'))
  }
  function bank(){
    const transfer=n=>()=>{if(m.transfer(n))bank()}
    const history=()=>open({...listPanel('거래 내역','현금 변동과 사업 정산 · 최근 20건',s.log.length?s.log.map(e=>row(e.name,bank,(e.value>=0?'+':'−')+cash(Math.abs(e.value)),e.time)): [row('거래 내역이 없습니다',bank)]),back:bank})
    open(listPanel('애저 은행','예금 '+cash(s.bank)+'   ·   현금 '+cash(s.balance),
      [row('전액 출금',transfer(-s.bank),cash(s.bank)),row('전액 입금',transfer(s.balance),cash(s.balance)),
       row('100달러 출금',transfer(-100),'−$100'),row('100달러 입금',transfer(100),'+$100'),row('거래 내역',history,s.log.length+'건'),
       ...(life.vault?[row('블랙핀 금고',life.vault.guide,s.stage<3?'잠김':'취재','애저 은행 금고의 숨은 의뢰')]:[])],'bank'))
  }
  function supply(keys){
    return keys.map(k=>{
      const [name,price,hp]=food[k]
      return row(name,()=>{
        if(s.items[k]>=30)return say('이미 30개를 가지고 있어요')
        if(!m.pay(price,name))return
        s.items[k]++
        if(k!=='kit'&&s.hp<100&&s.social.errand?.item!==k)m.use(k)
        else commit(name+' 보관  ·  휴대폰 가방에서 사용')
      },cash(price),'체력 +'+hp+(k==='kit'?' · 가방에 보관':' · 체력이 낮으면 바로 먹습니다'),'food')
    })
  }
  function bag(){
    const items=Object.keys(food).filter(k=>s.items[k]).map(k=>row(food[k][0],()=>{if(m.use(k))close()},'× '+s.items[k],'사용하면 체력 +'+food[k][2],'food'))
    for(const w of weapons)if(!w.capacity||s.ammo[w.id]){
      const ammo=s.ammo[w.id]
      items.push(row(w.name,()=>{life.combat.equip(w.id);close()},ammo?ammo.clip+' / '+ammo.reserve:'∞','선택하면 장비를 바꿉니다','weapon'))
    }
    open(listPanel('가방','체력 '+s.hp+'  ·  방어구 '+s.armor+'  ·  빠른 회복은 G',items))
  }
  function guns(){
    const items=weapons.slice(1).filter(w=>!w.reward||s.ammo[w.id]).map(w=>{
      const own=s.ammo[w.id],cost=own?w.ammoPrice:w.price
      return {gun:w.id,...row(own?w.name+' 탄약':w.name,()=>{
        if(own&&own.reserve>=w.capacity*8)return say('예비 탄약이 가득 찼어요')
        if(!m.pay(cost,w.name+(own?' 탄약':' 구매')))return
        if(own)life.combat.refill(w.id)
        else life.combat.buy(w.id)
        commit(w.name+(own?' 탄약 보충':' 장착 완료'))
        life.story.checkGun()
        guns()
      },cash(cost),own?'탄창 2개 보충 · 보유 '+own.clip+' / '+own.reserve:'장탄 '+w.capacity+'발 · 사거리 '+w.range+'m · 예비 탄창 2개 포함','weapon')}
    })
    items.push(row('방탄복',()=>{
      if(s.armor>=100)return say('방어구가 가득 찼어요')
      if(!m.pay(135,'방탄복'))return
      s.armor=100;commit('방어구 100');guns()
    },'$135','피해를 흡수하는 방어구를 100까지 채웁니다.','armor'))
    if(life.range)items.push(row('하버 사격장',life.range.open,'무료','연습용 총과 탄약을 빌려 과녁에 도전합니다.','weapon'))
    open(listPanel('하버 무기점','1~5 장비 선택   ·   Q 교체   ·   R 재장전',items,'arms'))
  }
  function wardrobe(store=false){
    const items=styles.filter(([id])=>store||s.wardrobe.includes(id)).map(([id,name,price,color])=>{
      const own=s.wardrobe.includes(id)
      return {...row(name,()=>{
        if(!own&&!m.pay(price,name))return
        if(!own)s.wardrobe.push(id)
        s.outfit=id;commit(name+' 착용');close()
      },s.outfit===id?'착용 중':own?'보유':cash(price)),color,skin:id}
    })
    open(listPanel(store?'리프 옷가게':'옷장','구매한 옷은 집에서 언제든 다시 갈아입을 수 있어요.',items,'wardrobe'))
  }
  function rest(){
    const items=[2,6,12].map(hours=>row(hours+'시간 쉬기',()=>{
      m.advance(hours*60,false);s.hp=100;s.home=life.room.place.id
      close();commit('체력이 회복됐습니다  ·  '+clockText(s.clock),'win')
    },clockText((s.clock+hours*60)%1440)))
    items.push(row('수동 저장',()=>life.saveManual()))
    open(listPanel('창문 너머의 애저만','휴식을 취하면 체력이 회복됩니다. 영업 시간은 실제로 활동할 때만 흐릅니다.',items))
  }
  function investor(place){
    const k=place.id,b=firms[k]
    if(s.businesses.includes(k))return row('사업 정산 보기',bank,'+'+cash(b.yield)+' / 2시간')
    return row('사업체 인수',()=>confirm(place.name+' 인수','게임 안에서 활동한 시간 2시간마다 '+cash(b.yield)+'가 은행으로 입금됩니다.',cash(b.price)+' 결제',()=>{
      if(!m.pay(b.price,place.name+' 인수'))return
      s.businesses.push(k);close();commit(place.name+' 영업 시작','win')
    },()=>counter(place)),cash(b.price),'매출 '+cash(b.yield)+' / 2시간')
  }
  function counter(place,standard=false){
    const id=place.id
    const mission=life.story.contact(place)
    if(mission&&!standard)return mission.run()
    if(id==='arms')return guns()
    if(id==='wear')return wardrobe(true)
    if(id==='dealer')return garage(true)
    if(id==='bank')return bank()
    if(id==='shop')return service()
    const items=[]
    if(id==='store'||id==='diner'){
      items.push(...supply(id==='store'?['soda','burger','kit']:['taco','meal','soda']))
      items.push(row('특급 배달 일감',()=>life.story.delivery(place),'수입 + 팁','소포를 받아 다른 매장까지 배달합니다.','parcel'))
    }
    if(id==='arcade')items.push(row('오락기 이용',()=>life.mini.play('arcade'),'무료'),row('에어하키',life.hockey.play,'무료','핀과 맥스에게 도전하세요. 먼저 5골을 넣으면 우승합니다.'))
    if(id==='club')items.push(row('디제이 부스 이용',()=>life.mini.play('dj'),'무료'),...supply(['soda','burger']))
    if(id==='clinic'){
      items.push(row('진료받기',()=>{
        if(s.hp>=100)return say('이미 건강합니다')
        if(!m.pay(40,'진료비'))return
        close();s.hp=100;commit('체력이 회복됐습니다')
      },'$40'),...supply(['kit']))
    }
    if(id==='police')items.push(row('사건 기록',()=>open(listPanel('미드타운 경찰서','도시의 사건 기록',[
      row('검거 횟수',close,s.busts+'회'),row('사고 후 이송',close,s.deaths+'회'),row('추적을 벗어난 횟수',close,s.escapes+'회'),row('최대 수배 등급',close,'★ '+s.record)
    ])),'열람'),row('순찰차 이용 조건',()=>say('숨은 카세트 12개를 모아 개인 차고에서 수령하세요'),s.tapes.length+' / 12'))
    if(firms[id])items.push(investor(addresses[id]))
    open(listPanel(place.name,'현금 '+cash(s.balance)+'    체력 '+s.hp+' / 100',items,'shop'))
  }
  function inside(id){
    const room=life.room
    if(!room)return
    if(room.place.id==='garage'||['decor','fridge','bench','stereo','garage'].includes(id))return life.estate.interact(id)
    if(id==='exit')return leave()
    if(id==='atm')return bank()
    if(id==='bed')return rest()
    if(id==='wardrobe')return wardrobe()
    if(id==='range')return life.range?.open()
    if(id==='vault')return life.vault.open()
    if(id==='hockey')return life.hockey.play()
    if(id==='game'||id==='dj')return life.mini.play(id==='game'?'arcade':'dj')
    counter(room.place)
  }
  function restoreRoom(saved){
    if(!saved||s.wanted||!game.p.onFoot)return
    const place=saved.id===gamesCorner.id&&distance(game.p,gamesCorner)<4.2?gamesCorner:addresses[saved.id]
    if(!place||distance(game.p,place)>4.2||homes[place.id]&&!s.properties.includes(place.id))return
    const room=createRoom(place,s),b=room.bounds
    if(Math.abs(saved.x)<b.x-.27&&saved.z>b.north+.27&&saved.z<b.south-.27&&
      !room.fixtures.some(o=>Math.abs(saved.x-o.x)<o.w/2+.28&&Math.abs(saved.z-o.z)<o.d/2+.28)){
      Object.assign(room.p,{x:saved.x,z:saved.z,faceYaw:saved.yaw})
    }
    life.room=room
  }
  function enter(place){
    if(game.traffic.heat)return say('추격을 따돌린 뒤 들어가세요')
    if(career.active||game.taxi.current||life.vault?.active||life.side?.active||life.league?.active||life.cab?.active)return say('거리 임무가 진행 중입니다')
    if(homes[place.id]&&!s.properties.includes(place.id)){
      const price=homes[place.id]
      return confirm(place.name+' 매매','열쇠를 받으면 침실, 옷장과 개인 차고를 이용할 수 있습니다.',cash(price)+' 결제하고 입주',()=>{
        if(!m.pay(price,place.name+' 매입'))return
        s.properties.push(place.id);s.home=place.id
        close();commit('내 집 마련 · '+place.name,'win')
        enter(place)
      })
    }
    if(career.waypoint===place)career.waypoint=null
    game.p.speed=0;game.p.crouch=false
    life.room=createRoom(place,s)
    life.combat.reset()
    notify({sound:'door'})
  }
  function leave(){
    const place=life.room.place
    life.room=null
    const to=game.objective||career.waypoint
    const yaw=to&&Math.abs(to.z-place.z)<Math.abs(to.x-place.x)*.5?Math.atan2(to.x-place.x,place.z-to.z):to&&to.z>place.z+.8?Math.PI:0
    game.stand({x:place.x,z:place.z,yaw})
    notify({sound:'door'})
    career.persist()
  }
  function door(){
    if(!game.p.onFoot||game.p.swim)return
    const place=distance(game.p,gamesCorner)<2.79?gamesCorner:places.find(q=>distance(q,game.p)<3.45)
    if(place)return {key:'E',name:place.name+(homes[place.id]&&!s.properties.includes(place.id)?' 둘러보기':' 들어가기'),run:()=>enter(place)}
  }
  return {enter,leave,restoreRoom,door,inside,counter,bank,bag,garage,wardrobe,service,assign,remember,parkSpot,flagVehicle}
}
