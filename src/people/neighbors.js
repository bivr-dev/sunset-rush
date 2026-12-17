import {random,XS,ZS,parks,PI,TAU,district} from '../world.js'

const professions={
  radio:['음반점 직원',1,10,23,'저기 골목 끝에 들려? 오늘 DJ 노바가 신청곡만 튼대.','한 곡이 끝날 때마다 볼륨을 조금씩 올리게 돼.','레코드 가게 셔터에 붙은 전단 봤어?'],
  guard:['부두 경비원',3,20,7,'오늘 야간 근무야. 부두 끝의 불빛이 여기서도 보여.','한 바퀴만 더 돌면 교대야.','화물칸 사이에선 발밑을 조심해.'],
  rescue:['수상 안전요원',2,6,19,'부두 밖은 갑자기 깊어져요. 물살을 잘 봐요.','파도 없는 날에도 혼자 멀리 가지 마세요.','밤에는 구조대가 퇴근해요. 난 지금 망루로 돌아가요.'],
  vendor:['시장 상인',5,5,18,'저녁 장은 금방 끝나요. 오늘은 무화과가 먼저 동났어요.','동틀 무렵이면 이 길을 따라 가판대가 쫙 늘어서요.','단골들이 죄다 라디오에 귀를 대고 있더군요.'],
  courier:['퀵 배달원',6,7,22,'차가 밀리면 난 골목으로 다녀. 좁은 길이 꽤 빨라.','다음 배달이 시장이야. 길에서 만나면 손 좀 흔들어 줘.','마지막 주문은 묘하게 꼭 반대편이지.'],
  photographer:['사진가',4,10,22,'해변 사진은 사람들이 다 집에 간 다음에 찍어야 제맛이야.','부두 위로 달이 뜰 때 관람차를 배경으로 서 봐.','난 네온 불빛을 보러 이 도시로 돌아왔어.'],
  nurse:['간호사',19,0,11,'밤새 교통사고만 세 건이었어요. 건널목을 조심해요.','응급실 교대까지 한 시간이 남았네요.','여기까지 걸어오면 파도 소리가 들려요. 그게 참 좋아요.'],
  angler:['낚시꾼',20,4,21,'물고기가 미끼를 건드릴 때까진 기다려야지.','부두를 따라 걷다 보면 바람이 약한 곳이 나와.','한 마리라도 낚으면 오늘 저녁은 해결이야.'],
  dock:['항만 기사',18,5,17,'화물항에 내려온 컨테이너가 열두 줄이야.','교대할 때 여객선이 기적을 두 번 울려.','티끌만 한 부품 하나 때문에 크레인이 멎었다니까.'],
  artist:['거리 화가',4,10,23,'난 애저만을 그릴 때 파란 물감을 거의 안 써.','어제 그린 벽화가 오늘 벌써 엽서로 나왔어.','햇빛이 바뀌면 건물 색도 바뀌어. 이 도시의 좋은 점이지.'],
  runner:['마라톤 선수',6,5,11,'등대에서 부두까지가 내 아침 코스야.','한 바퀴만 같이 뛰지 않을래?','시계를 놓고 오니까 기록이 더 잘 나와.'],
  chef:['주방장',21,12,1,'오늘은 수프에 열매 하나를 더 넣어 봤어. 맞혀 볼래?','새벽의 단골은 택시 기사와 라디오 PD뿐이야.','가게 문을 닫고 걷는 이 길이 제일 좋아.'],
  mechanic:['정비사',18,9,21,'엔진에서 연기가 나면 먼저 차에서 내려야 해.','출발할 때부터 타이어를 태우면 나만 돈 벌지.','문 닫은 공업사 앞에 새 타이어 자국이 또 났어.'],
  bartender:['바텐더',22,18,4,'이 시간이 되면 항구 사람들과 도심 사람들이 섞여.','신청곡 대신 안부를 전해 달라는 손님도 있어.','같은 테이블에 십 년째 오는 손님들이야. 오늘은 세 명뿐이더라.'],
  driver:['택시 기사',3,16,3,'손님이 멀미하면 팁은 꿈도 못 꾸지.','오늘 첫 손님은 범퍼가 어디서 떨어졌냐고 묻더라.','빈 택시로 밤길을 달릴 때만 듣는 노래가 있어.'],
  dancer:['댄서',23,18,5,'다들 어디 갔나 했더니 부두에서 춤판을 벌였대.','방송이 끊기면 누가 우리 댄스 배틀 음악을 틀어 주지?','방금 그 리듬을 기억해 둬. 내가 나중에 써먹게.'],
  gardener:['공원 관리인',5,6,18,'분수대 밑에서 동전을 세어 본 적 있어요?','요즘 누가 매일 여기 꽃 한 송이를 두고 가요.','이 공원에서 가장 키 큰 나무를 내가 심었어요.'],
  clerk:['야간 점원',1,20,8,'이 근처 야식 주문은 새벽 두 시에 몰려요.','길 건너 신호등이 다섯 번 바뀌면 교대예요.','선반 맨 위에 누가 자꾸 쪽지를 숨겨 놔요.'],
  tourist:['여행 작가',24,10,22,'밤에도 대관람차가 돌아가네. 여기 더 머물고 싶다.','해안도로의 아침을 한 문장으로 쓰기가 어렵네.','저 배가 어딜 가는지 표를 사서 알아보려고.']
}
const byArea={
  ocean:['rescue','tourist','photographer','radio','runner','bartender','courier','artist','dancer','angler','driver','clerk'],
  harbor:['dock','guard','angler','courier','mechanic','driver','clerk','dock','bartender'],
  heights:['runner','nurse','gardener','artist','photographer','tourist','driver','clerk'],
  downtown:['mechanic','nurse','driver','courier','bartender','dancer','chef','clerk'],
  midtown:['radio','courier','driver','artist','nurse','mechanic','bartender','chef'],
  market:['vendor','vendor','courier','mechanic','gardener','chef','dancer','clerk']
}
const first='레나 진 이브 렌 카밀 모니카 로이 태오 이안 수진 니키 레오 닉 준 베티 메이 클로이 조니 지아 베니 루시 피트 루이 노엘 이네스 수리 잭 케이 미카 밀라'.split(' ')
const last='박 델가도 리드 토레스 한 고메즈 보이드 콜린스 윤 옥스 말로 리베라 쿠퍼 레예스 페리 김 버드 켄트 브룩스 산토스 퀸 리 강'.split(' ')
const stride=73
export function cityName(index) {
  const key=index*stride+317
  return first[key%first.length]+' '+last[Math.floor(key/first.length)%last.length]
}
export function localTime(save){return (save.clock??1080)/60}
export function working(n,hour){
  const [,,start,end]=professions[n.profession]
  return (hour-start+24)%24<(end-start+24)%24
}
export function reply(n,life,save,heat){
  if(n.role==='cop'||n.role==='swat')return heat?'손이 보이게! 거기 멈춰!':'신고하러 오셨어요?'
  if(n.role==='gang')return n.alerted?'멈춰! 여기서 한 발짝도 나가지 마.':'이쪽은 출입 금지야.'
  if(n.state==='call')return '교환원! 경찰 좀 보내 주세요!'
  if(n.state==='defend')return '거기서 물러서!'
  if(n.state==='flee'||n.state==='hurt')return '더는 가까이 오지 마!'
  if(n.state==='recover')return '겨우 정신이 드네요. 도와줘서 고마워요.'
  const id=n.conversations++
  if(n.friend){
    if(heat>0)return '리오, 뒤에 경찰이야! 일단 시야에서 벗어나.'
    if(save.stage>0)return '일거리가 필요해? 편의점이나 식당에서 배달을 받아 봐.'
    return ['리오! 웨이브 편의점에 소포를 맡겨 놨어. 문 앞에서 E를 눌러 들어가 봐.','계산대로 가서 E를 누르면 돼. 라임 소다 두 병, 알지?','솔라나 식당은 이 길을 따라 북쪽이야. 소다 거품 안 나게 조심해!'][id%3]
  }
  if(heat>0&&id%2===0)return '저쪽에서 사이렌이 들려. 혹시 당신을 찾는 거야?'
  if(save.rain&&id%3===0)return n.area==='ocean'?'소나기네. 모래 위 발자국을 다 지워 버리겠어.':n.umbrella?'다행히 우산을 챙겼어. 소나기 지나면 거리가 반짝이겠지?':'오늘도 우산을 두고 왔네. 잠시 비를 피해야겠어.'
  if(life.hidden)return '어디서 말소리가 들리는데…'
  const lines=professions[n.profession]
  if(id%4===3)return working(n,localTime(save))?'근무 중이라 이제 가봐야 해. 좋은 하루 보내.':'이제 좀 쉬어야겠어. 다음에 또 봐.'
  return lines[4+((id+n.voice)%3)]
}

function path(x,z,w,d){
  const radius=Math.min(3,w/2,d/2),lineW=w-2*radius,lineD=d-2*radius
  const arc=radius*PI/2
  return {x,z,w,d,radius,lineW,lineD,arc,length:(lineD+lineW)*2+arc*4}
}
export function walkway(route,t,direction,at){
  const {x,z,w,d,radius,lineD,lineW,arc,length}=route
  let q=t%length
  if(q<0)q+=length
  const half=length*.5
  const flip=q>=half?-1:1
  q%=half
  let dx,dz,angle
  if(q<lineD){
    dx=-w*.5; dz=lineD*.5-q; angle=0
  }else if(q<lineD+arc){
    angle=(q-lineD)/radius
    dx=-lineW*.5-radius*Math.cos(angle)
    dz=-lineD*.5-radius*Math.sin(angle)
  }else if(q<lineD+arc+lineW){
    angle=PI*.5; dx=q-lineD-arc-lineW*.5; dz=-d*.5
  }else{
    angle=PI*.5+(q-lineD-arc-lineW)/radius
    dx=lineW*.5-radius*Math.cos(angle)
    dz=-lineD*.5-radius*Math.sin(angle)
  }
  at.x=x+dx*flip
  at.z=z+dz*flip
  at.yaw=angle+(flip*direction===1?0:PI)
  const lane=w<3?0:.35
  at.x+=Math.cos(at.yaw)*lane
  at.z+=Math.sin(at.yaw)*lane
}
export function identity(i,area,job,random) {
  const jobs=byArea[area]||byArea.ocean
  const profession=job||jobs[Math.floor(random()*jobs.length)]
  const [title,skin]=professions[profession]
  return {profession,job:title,name:cityName(i),skin,area,conversations:0,voice:Math.floor(random()*3),
    brave:profession==='guard'||profession==='mechanic'||profession==='dock'||random()<.15,
    nightOwl:random()<.18,scale:.894+random()*.14,pace:profession==='runner'?2.7:1.05+random()*.54,
    wait:random()*13+5,phase:random()*TAU}
}
export function neighbors(add,coastDrive=false){
  const r=random(41012)
  let i=0
  function populate(x,z,w,d,count,area=district(x,z),jobs=[]) {
    const route=path(x,z,w,d)
    for(let j=0;j<count;j++){
      const direction=r()<.5?1:-1
      const t=(j+r()*.68)*route.length/count
      const info=identity(i++,area,jobs[j],r)
      const at={route,t,direction,...info}
      walkway(route,t,direction,at)
      add(at)
    }
  }
  for(const x of XS.slice(0,-1))for(const z of ZS.slice(0,-1)){
    const near=x===-96&&z===192
    populate(x+48,z+48,67.2,67.2,x===-96?7:4,district(x+48,z+48),
      near?['radio','courier','tourist','artist','driver','chef','clerk']:[])
  }
  for(const z of ZS.slice(0,-1)){
    populate(14.04,z+48,.9,73,3,'ocean',['runner','vendor','dancer'])
    populate(51.15,z+48,2,54,2,'ocean',['angler','rescue'])
  }
  for(const p of parks.filter(p=>p.type==='park'||p.type==='plaza'))
    populate(p.x,p.z,63,63,4,district(p.x,p.z),['gardener','artist','runner','photographer'])
  populate(74,4.1,72,3.7,7,'ocean',['angler','tourist','angler','guard','dancer','photographer','bartender'])
  if(coastDrive){
    // The optional beach start runs the evening boardwalk crowd through the
    // regular society simulation in both eras, including witnesses and rescue.
    for(const z of ZS.slice(0,-1)){
      populate(12.73,z+48,1.21,74,5,'ocean',['tourist','radio','rescue','courier','artist'])
      populate(21.1,z+48,1.44,63,4,'ocean',['tourist','vendor','photographer','guard'])
      if(Math.abs(z+48)>49)populate(47.83,z+48,1.04,70,2,'ocean',['rescue','angler'])
    }
  }
}
