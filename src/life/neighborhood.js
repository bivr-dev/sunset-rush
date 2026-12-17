import {distance} from '../world.js'
import {addresses as a,cash,food} from './state.js'
import {challenges,levels,level} from './citydata.js'
import {listPanel,row} from './shop.js'

const favors={
  radio:['soda','오늘 생방송을 세 시간이나 했더니 목이 다 쉬었어. 라임 소다 한 병만 부탁해.'],
  guard:['burger','다음 근무자가 또 늦네요. 자리를 비울 수가 없어서요. 더블버거 하나 부탁할게요.'],
  rescue:['kit','구조대에 구급 가방이 하나 모자라요. 병원이나 편의점에서 구해 주실래요?'],
  vendor:['meal','아침부터 가판대를 못 비웠어요. 솔라나 식당에 오늘의 정식이 아직 있을까요?'],
  courier:['taco','오전 배달 마지막 손님이 타코를 시켰거든. 냄새만 맡고 오니까 더 배고프네. 나도 하나 부탁해!'],
  photographer:['soda','이 조명은 딱 오 분이면 사라져. 삼각대는 내가 볼 테니 라임 소다 좀 사다 줄래?'],
  nurse:['kit','지금 부두로 응급 처치를 하러 가요. 구급 가방 여분이 필요해요.'],
  angler:['soda','대물은 안 오고 목만 타네. 자네 혹시 라임 소다 있나?'],
  dock:['burger','기중기를 돌리려면 나부터 기름을 넣어야지. 더블버거 하나면 충분해.'],
  artist:['soda','나는 이 벽화에 초록색을 세 번이나 덧칠했어. 라임 소다 병 색깔이 딱인데, 하나 가져다줄래?'],
  runner:['soda','등대에서 여기까지 뛰었더니 눈이 핑 도네. 차가운 라임 소다 한 병 부탁해!'],
  chef:['burger','매일 정식만 만들다 보니 오늘은 편의점 더블버거가 먹고 싶네. 비밀 좀 지켜 줄래?'],
  mechanic:['taco','이 차를 지금 두고 갈 수가 없어. 솔라나에서 생선 타코 사다 주면 공임은 내가 낼게.'],
  bartender:['meal','교대까지 한참 남았어. 오늘의 정식, 소스도 잊지 말고 부탁해.'],
  driver:['taco','하루 종일 차 안이었어. 해안에 왔으니 생선 타코 정도는 먹어 봐야겠지?'],
  dancer:['soda','오늘 밤 첫 무대야. 물 마시면 떨려서 꼭 라임 소다를 마셔. 한 병만 구해 줄래?'],
  gardener:['kit','장미 정원 쪽 구급함이 비었어요. 구급 가방 하나만 채워 놓으면 마음이 놓일 텐데.'],
  clerk:['taco','야간 근무 끝나면 매번 식당이 문을 닫아요. 생선 타코 하나만 부탁할게요.'],
  tourist:['meal','가이드북에서는 솔라나 정식을 꼭 먹어 보래요. 떠나기 전에 맛볼 수 있을까요?']
}
const errands={soda:['store',56],burger:['store',94],meal:['diner',135],taco:['diner',81],kit:['clinic',158]}
const tips=[
 '수리가 편의점 계산대에 네 소포를 맡겼어. 웨이브 간판 밑에 있는 문으로 들어가 봐.',
 '마라는 하버 무기점에서 일해. 바로 남쪽이야. 메뉴에서 무기를 사면 그 자리에서 장착해 줘.',
 '모래사장에 총성이 들려. 방탄복이 없다면 사 두는 게 좋을 거야.',
 '미라지에서는 부스 오른편에 가야 직접 음반을 돌릴 수 있어. 가운데 원에 박자를 맞춰 봐.',
 '항구 12번 창고는 남쪽으로 돌아가. 몸을 낮추면 발소리가 줄어들어.',
 '웨이브 앞에 차를 대고 E를 눌러. 북쪽 해안도로를 달리다가 세 번째 게이트 뒤에서 경찰을 따돌려.',
 '버스를 기다리지 마. 동쪽 해변에 공용 보트가 묶여 있어. 주황색 부표를 따라가면 돼.',
 '클럽 계산대에서 노바를 만나. 오늘 저녁엔 우리 얘기가 라디오로 나올지도 몰라.',
 '이 도시에 리오 모르는 사람이 있을까? 남은 카세트 위치는 지도의 수집 탭에 있어.'
]

export function createNeighborhood(game,notify){
  const {life,career}=game,s=career.save,q=s.social
  const say=(text,sound='menu')=>notify({text,sound})
  const panel=(title,text,items,back=paper,type='list')=>life.open({...listPanel(title,text,items,type),back})
  const neighbors=life.people.filter(n=>n.route)
  const lookup=id=>neighbors.find(n=>n.id===id)
  const met=n=>q.friends[n.id]??={count:0,met:0,day:0}
  let customer=q.errand&&lookup(q.errand.who)
  if(customer&&!game.field.collides(q.errand,.38)){
    Object.assign(customer,{x:q.errand.x,z:q.errand.z,active:true,awaiting:true})
  }else{customer=null;q.errand=null}

  function clear(){
    if(customer){customer.awaiting=false;customer.wave=false}
    customer=null
    q.errand=null
  }
  const busy=()=>game.traffic.heat||game.taxi.current||career.active||life.league?.active||life.cab?.active||
    life.events?.active||life.vault?.active||life.side?.active||life.story.running||life.story.job||life.story.group.some(n=>n.hp>0)
  const guiding=()=>!!q.errand?.track&&!busy()
  const hasGoods=()=>q.errand&&s.items[q.errand.item]>0
  function goal(){
    if(!guiding())return null
    return hasGoods()?customer:a[errands[q.errand.item][0]]
  }
  function instruction(){
    if(!q.errand)return ''
    const name=food[q.errand.item][0]
    if(hasGoods())return customer.name+'에게 '+name+' 전달'
    return a[errands[q.errand.item][0]].name+'에서 '+name+' 구입'
  }
  function hint(){
    if(!customer||!hasGoods()||!game.p.onFoot||life.room||distance(game.p,customer)>4.1||busy())return
    return {key:'E',name:customer.name+' · '+food[q.errand.item][0]+' 전달',run:()=>chat(customer)}
  }
  function task(n,item){
    if(busy())return say('먼저 지금 하는 일을 마쳐 주세요.')
    const f=met(n),[shop,value]=errands[item]
    if(s.items[item]){
      if(f.day===s.day)return
      s.items[item]--
      q.helped++
      f.day=s.day
      f.count++
      const tip=Math.min(60,(f.count-1)*15)
      if(customer===n)clear()
      const reward=value+tip
      life.money.earn(reward,'이웃 심부름 · '+n.name,2)
      const words=f.count>=3?'또 고맙네, 리오! 단골 보너스도 챙겨 뒀어.':'고마워. 다음에 나 보이면 먼저 인사해, 리오!'
      dialog(n,words+'  '+food[item][0]+' 한 개 전달  ·  +'+cash(reward)+'  ·  평판 +2',[
        row('다음에 봐요',life.close),row('오늘의 신문 확인',paper)
      ])
    }else{
      if(customer&&customer!==n)return say('맡아 둔 심부름부터 마쳐 주세요.')
      q.errand={who:n.id,x:n.x,z:n.z,item,track:true}
      customer=n;n.awaiting=true
      career.waypoint=null
      life.close()
      career.persist()
      say(a[shop].name+'에 들러 '+food[item][0]+' 구하기','station')
    }
  }
  function dialog(n,desc,items){
    life.open({...listPanel(n.name+'  ·  '+n.job,desc,items,'talk'),person:n})
  }
  function chat(n){
    const response=life.society.talk(n)
    if(!response)return
    const normal=n.role==='civilian'&&n.route&&!n.protected&&!busy()&&!['call','flee','defend','hurt'].includes(n.state)
    if(!normal){
      life.line={id:n.id,who:n.name,job:n.job,text:response,skin:n.skin,at:life.uiTime}
      return
    }
    const f=met(n)
    const welcome=f.count?'리오! 지난번엔 고마웠어. ':''
    if(f.met!==s.day){q.hellos++;f.met=s.day;career.persist()}
    const menu=()=>{
      const favor=favors[n.profession]
      const options=[]
      if(n.friend){
        options.push(row('지금 뭘 하면 좋을까?',()=>dialog(n,tips[s.stage],[row('고마워, 수리',life.close),row('오늘의 신문',paper)])))
      }else if(favor&&f.day!==s.day&&(!customer||customer===n)){
        const item=customer===n?q.errand.item:favor[0]
        const ready=s.items[item]>0
        const ask=()=>dialog(n,favor[1],[
          row((ready?food[item][0]+' 한 개 건네기':'부탁받기  ·  '+a[errands[item][0]].name)+'     +'+cash(errands[item][1]+Math.min(60,f.count*15)),()=>task(n,item)),
          row('조금 더 생각해 볼게요',life.close)
        ])
        if(customer===n)return ask()
        options.push(row('도와줄 일이 있나요?    ·    '+food[item][0],ask))
      }else if(f.day===s.day){
        options.push(row('동네 소문 듣기',()=>dialog(n,tips[s.stage],[row('고마워요',life.close)])))
      }
      if(!n.friend&&career.remaining.length){
        const tape=[...career.remaining].sort((a,b)=>distance(a,n)-distance(b,n))[0]
        options.push(row('근처에 숨은 카세트가 있나요?',()=>dialog(n,tape.name+' 부근에서 테이프가 빙글빙글 돌던데. 지도에 표시해 줄까?',[
          row('표시해 주세요   ·   '+Math.round(distance(n,tape))+'m',()=>life.story.go(tape)),row('괜찮아요',life.close)])))
      }
      options.push(row('나중에 또 봐요',life.close))
      dialog(n,welcome+response,options)
    }
    menu()
  }
  function tick(){
    if(!customer)return
    if(customer.dead||!customer.active||['call','flee','defend'].includes(customer.state)){
      clear()
      say('소동으로 심부름이 취소됐습니다. 물건은 가방에 남아요.')
      career.persist()
    }
  }
  function manage(){
    if(!q.errand)return paper()
    const k=q.errand.item
    panel(customer.name,food[k][0]+' 한 개  ·  '+instruction(),[
      row('심부름 길 안내',()=>{q.errand.track=true;career.waypoint=null;life.close();career.persist()}),
      row('잠시 쉬기',()=>{q.errand.track=false;life.close();career.persist()}),
      row('부탁 거절하기',()=>{clear();life.close();career.persist()})
    ],paper)
  }
  function claim(i){
    const stat=challenges(s)[i]
    if(!stat?.met||stat.claimed)return say(stat?.claimed?'이미 받은 사례금입니다':'오늘 안에 완료하고 사례금을 받으세요.')
    s.journal.claimed.push(i)
    let extra=0
    if(s.journal.claimed.length===3){
      q.streak=q.last===s.day-1?q.streak+1:1
      q.last=s.day
      extra=100+Math.min(5,q.streak)*40
    }
    life.money.earn(stat.fee+extra,extra?'오늘의 도전 및 연속 보너스':'오늘의 도전',extra?4:1)
    paper()
  }
  function reputation(){
    const tier=level(s)
    const contactList=()=>{const sorted=Object.entries(q.friends).filter(([k,f])=>f.count>0&&lookup(k)).sort((a,b)=>b[1].count-a[1].count)
      const r=sorted.map(([k,f])=>{
        const n=lookup(k)
        return row(n.name,()=>n.active?life.story.go(n):say('지금은 쉬는 중입니다'),f.count+'번',n.job+' · '+(n.active?'오늘 만날 수 있어요.':'다른 시간에 찾아보세요.'))
      })
      panel('이웃들','지금까지 도운 사람 '+r.length+'명',r.length?r:[row('시민에게 도움을 제안해 보세요',reputation)],reputation)
    }
    const list=levels.map(([name,n,perk],i)=>row(name,()=>panel(name,perk,[row('돌아가기',reputation)],reputation),tier>=i?'달성':n+'점',perk))
    list.push(row('알게 된 이웃',contactList,q.helped+'건','심부름을 끝낸 시민들을 다시 찾아봅니다.'))
    panel('내 평판',s.rank+'점  ·  '+levels[tier][0]+'  ·  혜택은 누적됩니다.',list)
  }
  let returnFromPaper=life.close
  function paper(){
    if(!life.panel||life.panel.type==='talk')returnFromPaper=life.close
    if(life.panel?.type==='phone')returnFromPaper=life.panels.phone
    const issues=challenges(s)
    const news=s.side.clears[2]?'자동차 극장에 공개된 수뢰 증거, 베넷 항만청 조사 착수':s.routeChoice==='public'?'철거 명단 공개! 미라지, 주민 방송국으로 재출발':s.routeChoice==='private'?'애저만 철거안 통과… 정작 항구는 조용해':s.stage>=4?'항구 재개발에 반대하는 주민들, 긴급 회동':'거리의 목소리를 찾습니다 · 일요판 시민 모집'
    const items=issues.map((c,i)=>row(c.name,()=>claim(i),c.claimed?'수령 완료':c.met?'받기 '+cash(c.fee):c.count+'/'+c.need,c.claimed?'내일의 새 도전을 기대하세요.':cash(c.fee)+' 사례금 · 자정 전 세 건 모두 수령 시 연속 보너스'))
    if(q.errand)items.push(row('이웃 심부름',manage,customer.name,instruction()))
    items.push(row('내 평판과 이웃들',reputation,levels[level(s)][0]+' '+s.rank,'시민과 거래하고 공연·임무·일거리를 마치면 평판이 오릅니다.'),
      row('전체 도시 기록',()=>life.panels.stats(paper),'통계','도시 활동과 최고 기록을 살펴봅니다.'))
    const streak=q.last>=s.day-1?q.streak:0
    const title='애저 신문  ·  '+s.day+'일차'
    life.open({...listPanel(title,news,items,'paper'),back:returnFromPaper,streak})
  }
  return {chat,tick,paper,hint,clear,manage,reputation,get active(){return guiding()},get goal(){return goal()},get instruction(){return instruction()}}
}
