import {addresses as a,lifeProfile,homes,clockText,cash,rideNames} from './state.js'
import {row,listPanel} from './shop.js'
import {STATIONS} from '../audio/score.js'
import {openMap,mapKey} from './map.js'
import {downloadSave,browseSave,normalized} from './backup.js'
import {slip} from './story.js'
import {mooring as islandBerth,price as islandPrice} from '../island/state.js'
import {stamps,countStamps,stampGoal} from './stamps.js'
import {advice} from './tips.js'
import {chapters} from './story.js'

export const guide=[
  ['길을 걷고 사람을 만날 때',[
    ['W A S D  /  방향키','이동 · 게걸음'],['Z / X  또는 드래그','왼쪽 / 오른쪽으로 시점 회전'],['Shift / Space','달리기 · 수영 가속 / 점프'],['E','상호작용 · 출입 · 승하차'],['V','가까운 시민과 대화'],['C','웅크려 걷기 · 은신'],['G','가방에서 음식이나 약 사용']]],
  ['휴대폰과 태블릿  ·  화면 조작',[
    ['왼쪽 스틱 / 빈 화면','걷기 / 끌어서 시점 바꾸기'],
    ['행동 / 내리기','대화 · 출입 · 탑승 / 하차'],
    ['무기 / 조준 / 공격','교체 / 누르고 조준 / 길게 눌러 연사'],
    ['휴대폰 → 가방','장비 직접 선택 · 음식과 약 사용'],
    ['미니맵 / 체력 표시','큰 지도 열기 / 일시 정지와 설정'],
    ['상점에서 상품 선택','미리 본 뒤 아래 버튼으로 구입'],
    ['긴 목록 위아래로 밀기','이전 · 다음 페이지 보기'],
    ['휴대폰 → 본편','잠시 쉬기로 자유 탐험 시작']]],
  ['전투와 생존',[
    ['왼쪽 클릭 / J','공격 · 길게 눌러 연속 공격'],['오른쪽 클릭 / I','조준 · 가까운 적에 조준 보정'],['B','맨손 연속 공격'],['R','재장전'],['Q / 1 ~ 5','무기 교체 / 직접 선택'],['H / 0','수배 올리기 / 구조 무전'],['조준·잠입 중 Space','이동 방향으로 구르기 · 장전 취소']]],
  ['운전과 도전',[
    ['W / S','가속 / 제동과 후진'],['A D','좌우 조향'],['Space / Shift','드리프트 / 니트로'],['V / C','카메라 변경 / 후방 보기'],['J / B','택시 영업 / 경적'],['R / T','라디오 / 견인·차량 호출'],['Enter / 9','거리 도전 · 결과 닫기 / 미드나이트 컵']]],
  ['도시와 휴대폰',[
    ['Tab / O','휴대폰 · 은행 · 연락처 · 가방'],['M','지도와 길 안내'],['Esc / P','일시 정지 · 수동 저장'],['Enter / E','선택 · 다음 대사'],['. / F2','1996 · 2096 전환'],['N / Y','시간대 변경 / 비 켜고 끄기'],['U / F','음소거 / 촬영용 HUD 숨김'],['K / L','스크린샷 / 녹화 시작·종료']]],
  ['포트 애저에서 할 수 있는 일',[
    ['/','주민 수첩 · 솔라 96과 도시 기록'],['6 / Space','택시 호출 / 이동 건너뛰기'],['7 / 8','소라의 외전 / 관광 카메라'],['9 / 0','미드나이트 컵 / 구조 무전'],['백틱 ( \` )','애저 신문 · 오늘의 도전과 이웃'],['지도에서 A D','장소 종류 바꾸기'],['− / +  또는 휠','축소 / 확대 · 지도를 끌어 이동'],['E 또는 V','시민에게 인사 · 이웃 심부름']]],
  ['사진과 여가',[
    ['W A S D / H','사진 구도 조절 / 자동 조준'],['Z X / 휠','렌즈 줌'],['V / F','리오 포함 / 필름 변경'],['E / C','촬영·보관 / 한글 캡션'],['R / J / G','원본 / 엽서 / 완성 포스터 받기'],['Space / 누르기','낚시 줄 당기기 · 디제이 노트'],['오락실 A D','네온 캐니언 자동차 조향'],['WASD / Space','에어하키 이동 / 충전 스매시']]],
  ['두 시대 비교와 촬영',[
    ['. / F2','1996년과 2096년 즉시 전환'],[', / 화면 분할 버튼','야외에서 두 시대 비교 켜기·끄기'],['[   ]','경계선 좌우 이동 · 끌어도 돼요'],['F3 / 역슬래시','구도 고정 · 재개 (Esc로도 재개)'],['Z X / 마우스 끌기','둘러보기 · 구도 고정 중 회전'],['+ − / 휠','확대·축소 · ↑ ↓ 카메라 높이'],['G / R','2096 피사체 초점 / 원위치'],['F','촬영용 HUD와 손잡이 숨김'],['K / L','스크린샷 / 녹화 시작·종료']]],
  ['표준 패드  ·  소리는 화면을 한 번 누르면 재생',[
    ['왼쪽 / 오른쪽 스틱','이동·조향 / 시점'],['A / B','달리기·니트로 / 점프·드리프트'],['X / Y','재장전·라디오 / 상호작용'],['LT / RT','조준·브레이크 / 공격·가속'],['LB / RB','무기·택시 / 웅크리기·후방'],['L3 / R3','주먹·경적 / 대화·시점'],['십자키 ↑ ← ↓ →','휴대폰 · 지도 · 의뢰 · 회복'],['메뉴 / 보기','일시 정지 / 견인 · 차 부르기']]]
]
function manualTitle(raw){
  return raw?raw.day+'일 '+clockText(raw.clock)+' · '+(chapters[raw.stage]?.[0]||'자유 탐험'):'저장된 기록 없음'
}
export function createPanels(game,notify,settings,lib){
  const {life,career,traffic}=game,s=career.save
  const open=(p,i)=>life.open(p,i),close=()=>life.close()
  const say=(text,sound='menu')=>notify({text,sound})
  const home=()=>life.started?close():title()
  function applySave(raw){
    if(!lib.replace(raw))say('저장 공간을 확인해 주세요. 기존 기록은 그대로입니다.','lose')
  }
  function archives(){
    const back=life.started?pause:title
    const fail=message=>open({...listPanel('불러오기 실패',message,[row('다른 파일 선택',restore),row('돌아가기',archives)],'archive'),back:archives})
    const inspect=target=>{
      const desc=manualTitle(target)+'    ·    현금 '+cash(target.balance)+'    예금 '+cash(target.bank)
      open({...listPanel('저장 기록 가져오기',desc,[
        row('기존 기록 유지',archives,'취소','취소하면 현재 진행 상황을 유지합니다.'),
        row('자동 저장 교체 후 이어하기',()=>applySave(target),'불러오기','수동 보관함은 유지합니다. 진행 중인 도전은 처음부터 다시 시작합니다.'),
        row('사진 '+target.found.length+'장   ·   집 '+target.properties.length+'채   ·   차량 '+target.owned.length+'대',archives,'기록 확인','본편 '+target.stage+'/8 · 외전 '+target.side.clears.filter(Boolean).length+'/3 · 카세트 '+target.tapes.length+'/12')
      ],'confirm'),back:archives})
    }
    const restore=()=>{
      const p=life.panel
      browseSave(v=>{if(life.panel===p)inspect(v)},e=>{if(life.panel===p)fail(e)})
    }
    const current=life.started?s:lib.data
    const slot=lib.read('slot')
    function exportFrom(raw){
      if(!raw){say('아직 저장된 기록이 없어요.');return}
      if(raw===s)life.save('auto')
      try{
        downloadSave(normalized(raw))
        open({...listPanel('기록 내보내기','저장 파일을 다른 기기에서도 불러올 수 있습니다.',[row('확인',archives,'JSON','개인 사진 수첩, 자산, 의상과 진행 기록을 포함합니다.')],'archive'),back:archives})
      }catch{fail('기록을 내보낼 수 없습니다. 저장 공간을 확인하세요.')}
    }
    const items=[row('파일에서 가져오기',restore,'JSON','선셋 러시 2판 저장 파일을 선택합니다. 내용을 확인한 후 적용하세요.')]
    if(current)items.push(row(life.started?'현재 기록 내보내기':'자동 저장 내보내기',()=>exportFrom(current),'JSON',manualTitle(current)))
    if(slot){
      items.push(row('수동 보관함 내보내기',()=>exportFrom(slot),'JSON',manualTitle(slot)))
      items.push(row('수동 보관함에서 이어하기',()=>inspect(normalized(slot)),'불러오기',manualTitle(slot)))
    }
    items.push(row('돌아가기',back))
    open({...listPanel('기록 관리',lib.temporary?'임시 플레이 중입니다. 종료 전에 파일로 내보내세요.':'경기와 작전은 다시 시작합니다. 수배 단계는 유지됩니다.',items,'archive'),back})
  }
  function title(){
    const data=lib.data
    const items=[]
    if(data)items.push(row('이어하기',life.begin,manualTitle(s)))
    items.push(row('새 이야기',data?()=>open({...listPanel('새 이야기 시작','현재 자동 저장을 새 이야기로 교체합니다. 수동 보관함은 유지됩니다.',[
      row('돌아가기',title),row('새로 시작',()=>applySave(lifeProfile(null)))
    ],'confirm'),back:title}):life.begin))
    items.push(row('조작법',()=>help(0,title)),row('설정',()=>options(title)),row('기록 관리',archives))
    if(settings.coastEntry)items.push(row('해안도로 시승',settings.coastEntry,'1996 ⇄ 2096'))
    open(listPanel('선셋 러시','잃어버린 주파수',items,'title'))
  }
  function pause(){
    const slot=lib.read('slot')
    const items=[
      row('계속하기',close,'Esc'),row('휴대폰',phone,'Tab'),row('조작법',()=>help(0,pause)),row('설정',()=>options(pause)),
      row('수동 저장',life.saveManual,'보관함 1',manualTitle(slot)),
      row('불러오기',()=>{
        if(!slot)return say('수동 보관함이 비어 있습니다')
        open({...listPanel('수동 보관함',manualTitle(slot)+' 에서 다시 시작합니다. 현재 자동 저장을 교체합니다.',[
          row('기록 이어하기',()=>applySave(slot)),row('취소',pause)
        ],'confirm'),back:pause})
      },slot?'저장됨':'비어 있음',manualTitle(slot)),
      row('기록 관리',archives,'파일로 보관','내보낸 기록은 다른 브라우저나 기기에서도 불러올 수 있습니다.')
    ]
    if(life.cab.active)items.push(row('옐로 캡 · 호출 관리',life.cab.open))
    if(life.vault?.active)items.push(row('금고 의뢰 중단',life.vault.cancel))
    if(life.side?.active)items.push(row('소라의 취재 중단',life.side.cancel))
    if(life.league.active)items.push(row('미드나이트 컵 중단',life.league.cancel))
    if(life.story.job||game.taxi.current||career.active||life.story.running)items.push(row('진행 중인 일 중단',life.story.cancel))
    items.push(row('제목 화면으로',()=>{
      life.save('auto')
      if(settings.coastExit)settings.coastExit()
      else location.reload()
    }))
    open(listPanel('일시 정지','포트 애저  ·  '+s.day+'일  '+clockText(s.clock)+'     평판 '+s.rank,items,'pause'))
  }
  function help(index=0,back=pause){
    const [topic,lines]=guide[index]
    const step=d=>help((index+d+guide.length)%guide.length,back)
    open({...listPanel('조작법',topic,lines.map(([k,v])=>row(k,()=>step(1),v)),'help'),page:index,total:guide.length,back,step})
  }
  function mute(){
    settings.muted=!settings.muted
    life.prefs?.()
    say(settings.muted?'소리 꺼짐':'소리 켜짐')
  }
  const channels=()=>STATIONS.filter(st=>!st.hidden||s.island?.online)
  function station(id){
    const count=channels().length
    settings.station=Number.isInteger(id)&&id<count?id:(settings.station+2)%(count+1)-1
    life.radioAt=game.time
    life.prefs?.()
    notify({sound:'station'})
  }
  function options(back=pause,i=0){
    const change=(index,fn)=>{fn();life.prefs?.();options(back,index)}
    const opt=(name,v,fn)=>({name,right:v,step:fn,run:()=>fn(1)})
    const cycle=(a,k,d)=>a[(a.indexOf(settings[k])+d+a.length)%a.length]
    const items=[
      opt('게임 소리',settings.muted?'꺼짐':'켜짐',()=>change(0,mute)),
      opt('음량',Math.round(settings.volume*100)+'%',d=>change(1,()=>settings.volume=((Math.round(settings.volume*10)+d+11)%11)/10)),
      opt('화질',settings.detail===1?'기본':settings.detail===2?'선명':'가볍게',d=>change(2,()=>{settings.detail=cycle([0,1,2],'detail',d);life.resize?.()})),
      opt('시점 감도',settings.sensitivity+'배',d=>change(3,()=>settings.sensitivity=cycle([.5,.75,1,1.25,1.5,2],'sensitivity',d))),
      opt('카메라 흔들림',settings.shake?'켜짐':'꺼짐',()=>change(4,()=>settings.shake=!settings.shake)),
      opt('화면 조작 버튼',settings.touch?'켜짐':'꺼짐',()=>change(5,()=>{settings.touch=!settings.touch;life.resize?.()})),
      opt('길 안내와 자막',settings.prompts?'켜짐':'간단히',()=>change(6,()=>settings.prompts=!settings.prompts)),
      opt('총기 조준 보정',['끄기','정밀','표준'][settings.assist??2],d=>change(7,()=>settings.assist=cycle([0,1,2],'assist',d))),
      ...(settings.toggleEra?[{...opt('그래픽 전환',settings.modern?'2096 · 미래':'1996 · 레트로',settings.toggleEra),graphics:true}]:[]),
      row('돌아가기',back)
    ]
    open({...listPanel('설정','방향키 또는 항목을 눌러 변경하세요.',items,'options'),back},i)
  }
  function story(){
    const stage=s.stage,c=chapters[stage]
    const items=[]
    if(c){
      items.push(row('길 안내 재개',()=>{
        if(life.story.job||life.events?.active||life.vault?.active||life.side?.active)return say('진행 중인 의뢰를 먼저 마쳐 주세요')
        if(s.social.errand)s.social.errand.track=false
        if(!s.storyOn)life.story.select()
        career.waypoint=null;close()
      },cash(c[4]),c[3]))
      if(s.storyOn)items.push(row('잠시 쉬기',life.story.select,'자유 탐험'))
      items.push(row(c[1]+'에게 물어보기',()=>open({...listPanel(c[1],advice(game),[
        row('통화 마치기',close),row('본편으로 돌아가기',story)
      ],'talk'),back:story}),'진행 힌트','지금 막힌 곳에서 다음 행동을 알려 줍니다.'))
    }
    if(s.film)items.push(row('블랙핀 철거 명단',()=>open({...listPanel('블랙핀 철거 명단','', [row('닫기',story)],'evidence'),back:story}), '사진 보기'))
    for(let i=stage-1;i>=0;i--){
      const [title,name,tag,text]=chapters[i]
      items.push(row(String(i+1).padStart(2,'0')+'   '+title,()=>open({...listPanel(name,text,[row('돌아가기',story)],'talk'),back:story}),tag))
    }
    if(!c)items.unshift(row('엔딩 다시 보기',()=>{close();life.credits=true}))
    open({...listPanel(c?String(stage+1).padStart(2,'0')+'   '+c[0]:'잃어버린 주파수',c?c[3]:s.routeChoice==='public'?'도시의 목소리가 돌아왔다.':'라디오는 아무 일도 없었다는 듯 노래를 튼다.',items,'story'),back:phone})
  }
  function jobs(){
    if(life.vault?.active)return life.vault.open()
    if(life.side?.active)return life.side.open()
    if(life.cab.active)return life.cab.open()
    if(life.league.active)return life.league.open()
    if(life.events?.active)return life.events.board()
    if(game.taxi.current||life.story.job||career.active||life.story.running){
      return open(listPanel('진행 중인 일','한 번에 한 가지 일을 맡을 수 있습니다.',[row('계속하기',close),row('현재 일 중단',life.story.cancel)]))
    }
    const items=game.jobs.map((j,i)=>row(j.title,()=>{
      if(life.room||game.p.swim)return say('거리로 나와서 출발하세요')
      if(traffic.heat)return say('경찰을 따돌린 후 시작하세요')
      if(s.fleet[s.kind]?.hp===0||game.owned.wreck)return say('개인 차고에서 차량을 복구하세요')
      life.story.flush()
      game.mount(game.owned)
      if(game.startJob(i))close()
    },cash(j.reward),j.text+'  제한 '+j.limit+'초'+(s.best[j.id]?' · 기록 '+s.best[j.id].toFixed(2)+'초':''),'race'))
    items.push(row('미드나이트 컵',life.league.open,'9','라이벌 세 명과 달리는 야간 대회 · 우승하면 다음 코스가 열려요.','race'))
    open(listPanel('거리 도전','선택하면 개인 차량을 타고 출발선으로 이동합니다.',items,'jobs'))
  }
  function contacts(){
    const to=pt=>()=>life.story.go(pt)
    const call=(who,place,msg)=>row(who,()=>open({...listPanel(who,msg,[row(place.name+' 길 안내',to(place)),row('끊기',contacts)],'talk'),back:contacts}),place.name)
    const items=[
      call('수리 고메즈',a.store,'편의점이랑 솔라나 식당에서 급한 배달을 찾아봐. 먼 곳일수록 많이 주고, 빨리 가면 팁도 받아.'),
      call('DJ 노바',a.club,'테이프를 거꾸로 돌리면 훨씬 많은 이야기가 들려. 미라지 부스에서 기다릴게.'),
      call('마라 리',a.arms,'장비가 필요해? 새 총은 예비 탄창 두 개를 끼워 줘. 이미 가진 총을 고르면 탄약만 살 수 있어.'),
      call('오토벨 모터스',a.dealer,'옐로 캡은 운전석에서 J를 누르면 배차가 시작돼요. 보트는 선착장에 가져다 드립니다.'),
      call('이네스 정비소',a.shop,'도색이 벗겨졌어? 엔진부터 봐야겠네. 수리도 튜닝도 가능해. 개인 차량 키를 들고 와.'),
      call('솔라나 식당',a.diner,'생선은 직접 잡아 와도 좋아. 부두에서 낚으면 그 자리에서 내가 값 쳐 줄게.')]
    items.push(call('노바 · 바다의 신호',s.island.seen?{...islandBerth,name:'라디오 섬'}:slip,
      s.island.online?'이제 흐릿한 전파 사이에서도 우리 음악이 들릴 거야. 라디오에서 고스트 FM을 찾아봐.':'동쪽 선착장에서 배를 타고 남동쪽으로 가. 불빛이 둘 보이면 그 사이에 배를 대고 내려. 옛 방송국에서 내 목소리가 들린댔어.'))
    open({...listPanel('연락처','통화할 사람을 선택하세요.',items,'contacts'),back:phone})
  }
  function property(){
    const items=Object.keys(homes).map(k=>row(a[k].name,()=>life.story.go(a[k]),s.properties.includes(k)?'보유':cash(homes[k]),'현관에서 계약하면 휴식, 옷장, 차고를 이용할 수 있습니다.','home'))
    for(const k of ['store','diner','arcade','club'])items.push(row(a[k].name,()=>life.story.go(a[k]),s.businesses.includes(k)?'영업 중':'인수 가능','현장 계산대에서 매장을 인수할 수 있어요.','shop'))
    if(s.island.seen)items.push(row('라디오 섬 방송국',()=>life.story.go({...islandBerth,name:'라디오 섬'}),s.island.owned?'영업 중':s.island.online?cash(islandPrice):'복구 필요','섬에서 사라진 주파수를 찾아 직접 방송합니다.'))
    open({...listPanel('부동산','소유한 집 '+s.properties.length+'채  ·  가게 '+s.businesses.length+'곳  ·  누적 매출 '+cash(s.profit),items),back:phone})
  }
  function passport(back=phone){
    const go=k=>{
      if(k==='story')return story()
      if(k==='friends')return life.neighborhood.reputation()
      if(k==='radio')return life.events.board()
      if(k==='league')return life.league.open()
      if(k==='photo')return life.postcards.album()
      if(k==='nova')return contacts()
      if(k==='side')return life.side.open()
      if(k==='jobs')return jobs()
      life.story.go(a[k])
    }
    const items=stamps.map(([title,,hint,k,ready])=>row(title,()=>go(k),'',(ready(s)?'완료   ·   ':'')+hint))
    items.push(row('오토벨 길 안내',()=>go('dealer'),'','솔라 96  ·  도장 '+countStamps(s)+' / '+stampGoal),
      row('도시 기록',()=>stats(()=>passport(back)),'','상세한 진행 상황과 개인 최고 기록'),
      row('닫기',close,'','다시 거리로'))
    open({...listPanel('주민 수첩','',items,'passport'),cols:4,back})
  }
  function stats(back=phone){
    const detail=[['본편 진행',s.stage+'/8'],['인디고 네거티브',s.side.clears.filter(Boolean).length+'/3'],['외전 잠입 성공',s.side.quiet.filter(Boolean).length+'/3'],['라디오 섬',s.island.owned?'인수':s.island.online?'복구':s.island.seen?'발견':'미발견'],['금고 의뢰',s.vault.clears+'회'],['사격 메달',s.range.medals.filter(Boolean).length+'/3'],['이웃 심부름',s.social.helped+'건'],['도전 연속 달성',s.social.streak+'일'],['도시의 카세트',s.tapes.length+'/12'],['관광 사진',s.found.length+'/10'],['황금 사진',s.photoGold.length+'/10'],['표류 금고',s.reefs.length+'/2'],['거리 도전',Object.keys(s.best).length+'/6'],['미드나이트 컵',s.league.wins.filter(Boolean).length+'/3'],['특급 배달',s.deliveries+'건'],['택시 운행',s.rides+'회'],['도시 사건 해결',s.rescue+'건'],['낚시',s.fish+'마리'],['오락실 최고점',s.score+'점'],['에어하키',s.hockey.wins+'승 / '+s.hockey.played+'경기'],['디제이 최고점',s.rhythm+'점'],['추격 탈출',s.escapes+'회'],['차량',s.owned.length+'대']]
    open({...listPanel('도시 기록','누적 플레이 '+Math.floor(s.played/60)+'분    평판 '+s.rank,detail.map(([key,v])=>row(key,back,v)),'records'),back})
  }
  function radio(){
    open({...listPanel('라디오','포트 애저 지역 방송',[
      ...channels().map((st,i)=>row(st.name,()=>{station(i);close()},st.frequency+' FM',st.title)),row('라디오 끄기',()=>{station(-1);close()})
    ],'radio'),back:phone})
  }
  function map(){return openMap(game)}
  function phone(){
    const entries=[
      ['지도',map,'pin'],['본편',story,'tape'],['연락처',contacts,'call'],
      ['은행',life.shop.bank,'bank'],['가방',life.shop.bag,'bag'],['차고',()=>life.shop.garage(),'car'],
      ['거리 도전',jobs,'race'],['부동산',property,'home'],['라디오',radio,'radio'],
      ['애저 신문',()=>life.neighborhood.paper(),'paper'],['저장',life.saveManual,'save'],['구조 무전',()=>life.cab.active?life.cab.open():life.events.board(),'call'],
      ['외전',()=>life.side.open(),'film'],['이웃과 평판',life.neighborhood.reputation,'faces'],['주민 수첩',()=>passport(),'ledger'],
      ['야간 대회',()=>life.cab.active?life.cab.open():life.league.open(),'cup'],['택시 호출',life.cab.open,'cab'],['사진 수첩',life.postcards.album,'camera']
    ]
    open({...listPanel('AZURE','새 메시지',entries.map(([n,fn,icon])=>row(n,fn,'','',icon)),'phone'),cols:3})
  }
  function move(d){
    const p=life.panel,n=p.items.length
    p.selected=(p.selected+d+n)%n
    notify({sound:'menu'})
  }
  function choose(i){
    const p=life.panel
    if(!p||!p.items[i])return
    p.selected=i
    const isApp=p.type==='phone'
    p.items[i].run?.()
    if(isApp&&life.panel&&life.panel!==p&&!life.panel.back)life.panel.back=phone
  }
  function back(){
    const p=life.panel
    if(p?.type==='title')return
    if(p?.back)return p.back()
    home()
  }
  function key(k){
    const p=life.panel,selected=p.items[p.selected]
    if(p.type==='map'&&mapKey(p,k))return
    if(p.type==='passport'&&k==='Slash')return close()
    if(k==='Tab'||k==='KeyO'){if(life.started)return p.type==='phone'?close():phone();return}
    if(k==='KeyM'&&life.started)return p.type==='map'?close():map()
    if(k==='Escape'||k==='KeyP'||k==='Backspace')return back()
    if(k==='ArrowUp'||k==='KeyW')return move(-(p.cols||1))
    if(k==='ArrowDown'||k==='KeyS')return move(p.cols||1)
    if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(k)){
      const d=k==='KeyA'||k==='ArrowLeft'?-1:1
      return (selected?.step||p.step||move)(d)
    }
    if(k==='Enter'||k==='KeyE'||k==='Space')return choose(p.selected)
    if(/^Digit[1-9]$/.test(k)&&p.type!=='title')choose(+k.slice(-1)-1)
  }
  return {title,pause,help,passport,story,jobs,contacts,phone,options,map,radio,stats,key,move,choose,back,mute,station}
}
