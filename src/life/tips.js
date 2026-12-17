import {distance} from '../world.js'
import {addresses} from './state.js'

export function actionNames(life){
  if(life.padHints)return {use:'Y',fire:'RT',aim:'LT',crouch:'RB',reload:'X',roll:'B',map:'십자키 왼쪽',tow:'보기 버튼',brake:'B',heal:'십자키 오른쪽'}
  if(life.settings.touch)return {use:'행동',fire:'공격',aim:'조준',crouch:'잠입',reload:'장전',roll:'점프',map:'미니맵',tow:'귀항',brake:'드리프트',heal:'휴대폰 가방'}
  return {use:'E',fire:'J',aim:'I',crouch:'C',reload:'R',roll:'Space',map:'M',tow:'T',brake:'Space',heal:'G'}
}

export function advice(game){
  const {life:l,traffic}=game,s=game.career.save
  const {use,fire,aim,crouch,reload,roll,tow,brake}=actionNames(l)
  switch(s.stage){
    case 0:return s.pickup?
      '병이 깨지지 않게 살살 와. 편의점을 나가서 같은 쪽 인도를 따라 북쪽으로 가면 솔라나 간판이 보여. 안쪽 계산대에 전해 줘.':
      '웨이브 간판 아래 노란 원이 보여? 거기서 ['+use+'] 버튼을 누르면 문이 열려. 계산대로 와. 첫 배달비는 400달러야.'
    case 1:return s.balance<280?
      '현금이 부족하면 휴대폰 은행에서 인출해 봐. 웨이브나 솔라나의 특급 배달도 쏠쏠해. 권총은 280달러야. 방탄복은 내가 챙겨 줄게.':
      '카운터에서 권총을 골라. 사격장에서는 네 총알이 줄지 않으니 마음껏 연습해. 탄약만 사고 싶으면 가진 총을 다시 골라.'
    case 2:return '해변에 세 명이 있어. 조준 ['+aim+'] 버튼을 누른 채 사격 ['+fire+']. 재장전은 ['+reload+']. 조준한 채 이동하다 ['+roll+'] 버튼을 누르면 굴러서 피할 수 있어.'
    case 3:return traffic.heat?'경찰이 따라오면 문을 열어 줄 수 없어. 벽이나 차 뒤로 돌아 시야에서 벗어나. 몸을 낮추고 ['+crouch+'] 별이 꺼질 때까지 기다려.':
      '무대 오른쪽 턴테이블이 내 자리야. 바깥에서 다가오는 음표가 판정선에 닿는 순간을 노려 봐. 실패해도 바로 다시 틀어 줄게.'
    case 4:return l.story.seen?'경비가 널 봤어. 일단 컨테이너를 끼고 시야 밖으로 돌아. 경계가 풀리면 다시 시도해. 힘들면 경비를 제압해도 돼.':
      '남쪽에서 12번 컨테이너로 들어와. 몸을 낮추고 ['+crouch+'] 경비의 시선을 피해. 송장 앞에서 촬영 ['+use+']. 안 들키면 360달러 더 얹어 줄게.'
    case 5:return l.story.running?l.story.leg===3?'신호는 다 잡혔어. 경찰 시야 밖으로 빠진 뒤 모퉁이에 차를 숨겨. 골목에서 몸을 낮추고 움직이지 않아도 돼.':
      '웨이브 앞에서 북쪽으로 쭉 달려. 바닷가 도로를 따라 세 곳을 통과해. 세 번째 신호가 오면 바로 코너를 돌아서 경찰을 따돌려.':
      '오션 드라이브의 웨이브 편의점 앞 도로에 차를 세워. 운전석에서 ['+use+'] 버튼을 누르면 송신기가 켜져. 수배 중이라면 경찰부터 따돌려.'
    case 6:return l.story.leg===3?'등대에 거의 다 왔어. 부두 불빛 옆에서 감속 ['+brake+']. 이어서 ['+use+'] 버튼을 눌러 중계기를 켜. 배에서 내릴 필요 없어.':
      '선착장의 스키퍼는 그냥 타도 돼. 주황색 부표 세 개를 차례로 지나 북쪽의 폐등대까지 와. 길을 잃으면 귀항 ['+tow+'] 버튼을 눌러. 선착장에서 다시 시작할 수 있어.'
    default:return '클럽 카운터에서 기다릴게. 이번에는 네가 결정해야 돼. 다른 길도 보고 싶으면 방송 전에 일시 정지에서 수동으로 저장해 둬.'
  }
}

// These prompts should survive a long first visit to a shop or the shooting range.
export function fieldTip(game){
  const {life:l,traffic,p}=game,s=game.career.save
  if(l.room||l.cab.active)return ''
  const m=actionNames(l)
  if(p.onFoot&&!p.swim&&s.hp<=32&&Object.values(s.items).some(n=>n>0))return m.heal+'  회복    ·    움직이며 엄폐하세요'
  if(l.combat.aim&&p.onFoot)return m.fire+'  사격    ·    이동 + '+m.roll+'  구르기    ·    '+m.reload+'  장전'
  if(l.offshore&&!traffic.heat)return m.tow+'  선착장으로 귀항'
  if(!l.story.active||game.waypoint)return ''
  if(p.swim&&s.stage===6&&l.story.running&&!traffic.heat)return m.tow+'  귀항 후 항해 다시 시작    ·    '+m.use+'  보트 탑승'
  if(p.swim||traffic.searching)return ''
  if(s.stage===2&&p.onFoot){
    const ammo=s.ammo[s.weapon]
    if(!ammo)return l.padHints?'LB  무기 교체    ·    LT  조준    ·    RT  공격':'Q  무기 선택    ·    I  조준    ·    J  공격'
    if(!ammo.clip&&ammo.reserve)return m.reload+'  재장전    ·    이동하며 조준 + '+m.roll+'  구르기'
    return m.aim+'  조준    ·    '+m.fire+'  사격    ·    '+m.reload+'  장전'
  }
  if(s.stage===4&&p.onFoot&&l.story.group.length)return m.crouch+'  잠입    ·    경비의 시선을 피해 송장 앞에서 '+m.use
  if(s.stage===5&&!l.story.running&&!traffic.heat&&distance(p,addresses.store)<32){
    if(p.onFoot)return l.padHints?'보기  차량 호출    ·    Y  탑승 후 송신기 가동':'T  차량 호출    ·    E  탑승 후 송신기 가동'
    if(p.kind!=='boat')return '웨이브 앞 도로에서 '+m.use+'  송신기 가동    ·    북쪽으로 출발'
  }
  if(s.stage===6&&p.kind==='boat')return l.story.leg===3?'폐등대 앞에서 '+m.brake+'  감속    ·    '+m.use+'  전원 연결':
    l.padHints?'RT  가속    ·    방향 스틱  조향    ·    B  감속':'W S  가속·감속    ·    A D  조향    ·    Space  급제동'
  return ''
}
