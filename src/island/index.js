import {distance} from '../world.js'
import {listPanel,row} from '../life/shop.js'
import {onRadioIsland} from './terrain.js'
import {initIsland,radioIsland,landing,mooring,station,channels,price,frequency,signal,bits,booth,radioBoard,rest,grill} from './state.js'

const report=[
  ['등대지기의 신청곡','다른 섬엔 불을 켜 줄 사람이 없대요. 오늘 밤은 이 노래로 길을 비춰 줄게요.'],
  ['배달 기사의 편지','마지막 주문을 마쳤습니다. 동쪽으로 달리다 보니 노래가 파도 소리로 바뀌네요.'],
  ['부두의 새벽','시장도 열리기 전, 부두에서 일하는 사람들에게 첫 곡을 보냅니다.']
]
const endings={
  public:'그날 네가 틀어 준 녹음 덕분에 포트 인디고가 남았어. 내 방송국은 닫혔지만 우린 이 섬에서 다시 시작할 수 있어.',
  private:'블랙핀이 주파수를 샀어도 이 낡은 안테나만큼은 안 팔았어. 언젠가 넌 네가 뭘 묻어 버렸는지 말해 줘.',
  intro:'내가 처음으로 마이크를 잡았던 곳이야. 창문도 없는 작은 스튜디오였지. 여기선 누구한테 허락을 구할 필요도 없었어.'
}

export function createIsland(game,notify=()=>{}){
  const l=game.life,s=game.career.save,state=s.island??initIsland(s,s)
  const save=()=>game.career.persist()
  const close=()=>l.close()
  const say=(text,sound='station')=>notify({text,sound})
  const open=(title,desc,rows,type='list',back=close,selected=0)=>l.open({...listPanel(title,desc,rows,type),back},selected)
  const speak=(name,text,rows=[row('계속',close)])=>open(name,text,rows,'talk')
  const here=()=>!!(game.p.onFoot&&!game.p.swim&&!l.room&&onRadioIsland(game.p))
  const busy=()=>game.traffic.heat>0||game.career.active||l.cab?.active||l.league?.active||l.side?.active||l.story?.job||l.story?.running
  const memo=()=>endings[s.routeChoice]??endings.intro
  let wasHere=false,tipAt=0

  function route(point,name){
    close()
    if(busy())return say('진행 중인 일을 마치고 경로를 선택하세요','menu')
    game.career.waypoint={...point,name,radioIsland:true}
    say(name+'  ·  지도를 확인하세요','menu')
  }
  function next(){
    for(let i=0;i<channels.length;i++){
      const a=channels[i],k=bits(i)
      if(!(state.tapes&k))return {point:a.tape,name:a.id+'  '+a.title}
      if(!(state.locked&k))return {point:a.dish,name:a.id+'  수신기'}
    }
    return {point:booth,name:state.online?'고스트 FM 스튜디오':'방송 복구 콘솔'}
  }
  function guide(){
    const n=next()
    route(n.point,n.name)
  }
  function board(){
    const n=next()
    const intro=state.online?memo():'A, B, C 테이프를 찾아봐. 각 녹음에 같은 색 수신기의 숫자를 숨겼어. 세 대를 맞추고 야외 스튜디오에서 방송을 켜 줘.'
    speak('DJ 노바 · 무전기',intro,[
      row(n.name+' 위치 표시',guide),
      row('부두에 보트 부르기',()=>{close();recall(true)}),
      row('섬 둘러보기',close)
    ])
  }
  function read(i){
    const a=channels[i],k=bits(i)
    state.tapes|=k
    save()
    const done=!!(state.locked&k)
    speak('수리 · '+a.id+' 테이프',a.line,[
      row(done?'다음 지점 표시':a.id+' 수신기 위치 표시',done?guide:()=>route(a.dish,a.id+' 수신기')),
      row('직접 찾아보기',close)
    ])
    say(a.id+' 테이프  ·  숫자 '+a.digit,'checkpoint')
  }
  function tune(i,index=0,text=''){
    const a=channels[i],k=bits(i),id=a.id+' 수신기'
    if(state.locked&k)return speak('DJ 노바 · '+id,'여기는 잡음 없이 선명하게 들려. '+signal(state)+' MHz. 다음 신호를 찾아봐.',[row('다음 지점 표시',guide),row('닫기',close)])
    if(!(state.tapes&k))return speak('DJ 노바 · '+id,'테이프에 녹음해 둔 숫자가 필요해. '+a.title+'부터 확인해 봐.',[
      row(a.title+' 위치 표시',()=>route(a.tape,a.id+' '+a.title)),row('직접 찾아보기',close)
    ])
    function turn(dir,target=0){
      state.dials[i]=(state.dials[i]+10+dir)%10
      tune(i,target)
    }
    function confirm(){
      if(state.dials[i]!==a.digit){
        say('잡음뿐입니다. 녹음을 확인해 보세요.','scanner')
        return tune(i,0,'잡음이 섞여요  ·  녹음한 숫자 '+a.digit)
      }
      state.locked|=k
      save()
      say(id+' 고정  ·  '+signal(state)+' MHz','checkpoint')
      const done=state.locked===7
      speak('DJ 노바 · '+id,done?'93.7! 포기했던 주파수가 돌아왔어. 중앙 스튜디오에서 송출 스위치를 올려 줘.':'한결 더 선명해졌어. 파도 소리 뒤에 노랫소리 들리지? 남은 신호도 찾아보자.',[
        row(done?'스튜디오 위치 표시':'다음 지점 표시',guide),row('계속 탐험',close)
      ])
    }
    const item=row('주파수 고정',confirm,'◀   '+state.dials[i]+'   ▶','A D 또는 방향키로 돌리고 E로 고정하세요.','radio')
    item.step=d=>turn(d)
    open(id,text||'테이프 숫자 '+a.digit+'  ·  현재 '+signal(state)+' MHz',[
      item,row('오른쪽으로 한 칸',()=>turn(1,1),'+1'),row('왼쪽으로 한 칸',()=>turn(-1,2),'−1'),
      row('테이프 다시 듣기',()=>read(i)),row('나가기',close)
    ],'radio',close,index)
  }
  function connect(){
    if(state.online||state.locked!==7)return
    state.online=true
    close()
    l.panels.station(station)
    l.money.earn(450,'고스트 FM 송출 복구',4)
    if(game.career.waypoint?.radioIsland)game.career.waypoint=null
    l.banner={title:'고스트 FM 93.7',sub:'숨은 라디오 채널 해금',at:l.uiTime,value:450}
    speak('DJ 노바 · 생방송',memo(),[
      row('새 채널 듣기  ·  상금 $450',close),
      row('스튜디오 살펴보기',studio)
    ])
  }
  function buy(){
    if(!state.online||state.owned)return studio()
    if(!l.money.pay(price,'라디오 섬 스튜디오'))return
    state.owned=true
    state.paidDay=s.day
    save()
    say('라디오 섬 스튜디오 인수','coin')
    speak('DJ 노바 · 새 주인','첫 일은 내일부터야. 매일 청취자 사연 하나를 방송하면 광고비 240달러를 받을 수 있어. 남쪽 그릴과 동쪽 해먹은 오늘부터 써도 돼.',[
      row('그릴 위치 표시',()=>route(grill,'해변 그릴')),row('해먹 위치 표시',()=>route(rest,'해변 해먹')),row('계속',close)
    ])
  }
  function contract(){
    if(!state.online||state.owned)return
    open('섬 스튜디오 인수','하루 한 번 사연을 소개하면 $240  ·  해먹과 그릴 포함',[
      row('계약하기',buy,'$1,800','내일부터 하루 한 번 광고비를 받을 수 있어요.','home'),
      row('돌아가기',studio)
    ],'confirm',studio)
  }
  function air(){
    if(!state.owned||s.day<=state.paidDay)return say('오늘 방송은 끝났어요. 내일 다시 만나요.','menu')
    const [title,line]=report[s.day%report.length]
    speak('DJ 노바 · '+title,line,[row('사연 소개하고 송출하기  ·  $240',()=>{
      if(!state.owned||s.day<=state.paidDay)return
      close()
      state.paidDay=s.day
      s.profit=(s.profit||0)+240
      l.panels.station(station)
      l.money.earn(240,'고스트 FM 광고비',1)
    }),row('나중에 하기',studio)])
  }
  function studio(){
    if(!state.online){
      if(state.locked===7)return speak('DJ 노바 · 마지막 스위치','바다 너머에 무료로 쓸 수 있는 주파수가 하나 남았어. 93.7. 지금 송출을 시작할까?',[
        row('고스트 FM 송출  ·  $450',connect),row('나중에 하기',close)
      ])
      const rows=channels.map((a,i)=>{
        const found=state.tapes&bits(i),tuned=state.locked&bits(i)
        return row(a.id+'  '+a.name,()=>route(found?a.dish:a.tape,a.id+' '+(found?'수신기':a.title)),
          tuned?'수신 완료':found?'숫자 '+a.digit:'테이프 찾기','선택하면 해당 지점을 지도에 표시합니다.',found?'radio':'tape')
      })
      open('송출 복구','세 수신기를 고정하세요  ·  '+signal(state)+' MHz',[...rows,row('다음 지점 안내',guide),row('나가기',close)],'radio')
      return
    }
    const active=state.owned
    const rows=[
      row('고스트 FM 듣기',()=>{close();l.panels.station(station)},frequency+' MHz','주파수를 맞춘 라디오는 차량에서도 들을 수 있어요.','radio'),
      row('노바의 메시지',()=>speak('DJ 노바',memo(),[row('돌아가기',studio)]),'음성 편지'),
      active?row('청취자 사연 방송',air,state.paidDay<s.day?'+$240':'오늘 마감','매일 스튜디오에서 사연을 소개하고 광고비를 받습니다.','ledger'):
        row('스튜디오 인수',contract,'$1,800','매일 한 편씩 방송해 광고비를 받고 해먹과 그릴을 이용합니다.','home'),
      row('라디오 채널 변경',l.panels.radio),row('부두 위치 표시',()=>route(landing,'섬 선착장')),row('나가기',close)
    ]
    open('고스트 FM','라디오 섬  ·  '+(active?'리오의 스튜디오':'야외 방송국')+'  ·  93.7 MHz',rows,'radio')
  }
  function ownerItem(sleep){
    if(!state.owned)return speak('DJ 노바','방송국을 인수하면 해먹에서 쉬고 그릴에서 갓 구운 생선을 먹을 수 있어. 중앙 스튜디오를 확인해 봐.',[
      row('스튜디오 위치 표시',()=>route(booth,'중앙 스튜디오')),row('계속',close)])
    const key=sleep?'restDay':'fedDay'
    if(state[key]===s.day)return say('오늘은 이미 이용했습니다. 내일 또 오세요.','menu')
    if(sleep&&busy())return say('추격과 일부터 마쳐 주세요.','menu')
    if(!sleep&&s.hp>=100)return say('체력이 가득 찼습니다.','menu')
    state[key]=s.day
    if(sleep)l.money.advance(480,false)
    s.hp=sleep?100:Math.min(100,s.hp+45)
    save()
    say(sleep?'해먹에서 여덟 시간 휴식  ·  체력 회복':'숯불 생선구이  ·  체력 회복',sleep?'win':'eat')
  }
  function berth(){
    const marine=l.marine
    let boat=marine.boat
    if(boat.wreck||boat.burning){
      l.shop?.remember()
      boat=marine.launch()
    }
    Object.assign(boat,mooring,{speed:0,steer:0,boost:false,brake:false,slip:0,heel:0})
  }
  function recall(manual=false){
    if(busy())return manual&&say('추격이나 임무를 마친 뒤 다시 부르세요.','menu')
    const boat=l.marine.boat
    if(!manual&&distance(boat,landing)<12&&!boat.wreck&&!boat.burning)return
    berth()
    say('섬의 부두에 스키퍼가 도착했습니다.','door')
  }
  function restore(){
    if(!state.onShore||!state.seen)return false
    game.stand(landing)
    berth()
    l.marine.boundary(game.p)
    wasHere=true
    return true
  }
  const stops=[
    {...radioBoard,radius:2.81,name:'섬 안내판 · 보트 호출',run:board},
    {...booth,radius:3.2,name:'야외 방송국',run:studio},
    {...grill,radius:2.56,name:'해변 그릴',run:()=>ownerItem(false)},
    {...rest,radius:2.7,name:'해먹에서 쉬기',run:()=>ownerItem(true)}
  ]
  channels.forEach((a,i)=>{
    stops.push({...a.tape,radius:2.7,name:a.id+' · '+a.title,run:()=>read(i)})
    stops.push({...a.dish,radius:2.96,name:a.id+' · 수신기 조정',run:()=>tune(i)})
  })
  function prompt(){
    if(!here())return null
    const stop=stops.find(o=>distance(o,game.p)<=o.radius)
    if(!stop)return null
    return {key:'E',name:stop.name,run:stop.run}
  }
  function tick(){
    const p=game.p
    if(p.x<110||p.z<271){wasHere=false;return}
    const now=here(),d=distance(p,radioIsland)
    if(!state.seen&&(d<49||now)){
      state.seen=true
      save()
      say('라디오 섬 발견  ·  북서쪽 나무 부두에 정박하세요.','checkpoint')
    }
    if(now&&!wasHere&&!state.online&&game.time>=tipAt){
      tipAt=game.time+18
      say('노바  “녹음 세 개를 찾아줘. 부두 안내판에서 신호를 잡을 수 있어.”')
    }
    if(now&&(distance(p,landing)<4.35||distance(p,mooring)<4.4))recall()
    wasHere=now
  }
  function describe(){
    return {...state,dials:[...state.dials],ashore:here(),frequency:signal(state),next:next().name}
  }
  return {prompt,tick,restore,describe,get ashore(){return here()}}
}
