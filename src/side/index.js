import {cash} from '../life/state.js'
import {row,listPanel} from '../life/shop.js'
import {distance,angleDelta,damp} from '../world.js'
import {alive} from '../action/trace.js'
import {initSide} from './state.js'
import {chapters,marks} from './chapters.js'
import {spawnCase,sense,ringAlarm,divert,nearby,beginLock,updateLock,follow,project} from './field.js'
import {drawCase} from './meter.js'

export {chapters}
const reporter={id:'sora',name:'소라',job:'항만신문 사진기자',skin:5}
const title='인디고 네거티브'
const round=t=>Math.round(t*100)/100
const intro=['switch','note','switch']

export function createSide(game,notify=()=>{}){
  const {life,career}=game,s=career.save
  if(!s.side)initSide(s,s)
  const stats=s.side
  let c=null
  const active=()=>!!c&&!c.ended
  const say=(text,sound='menu')=>notify({text,sound})
  const unlocked=i=>s.stage>=3&&(!i||stats.clears[i-1]>0)
  const option=(name,run)=>({name,key:'E',run})
  const status=()=>c?.guards.some(alive)
  function talk(text,items,back){
    life.open({...listPanel('소라  ·  항만신문 사진기자',text,items,'talk'),person:reporter,back})
  }
  function release(){
    if(!c||c.ended)return
    c.ended=true
    for(const n of [...c.guards,...c.contacts,c.reporter])if(n)life.society.dismiss(n)
    c.lock=null
    career.waypoint=c.previous||null
  }
  function reset(){release();c=null}
  function close(){reset();life.close()}
  function cancel(){
    if(!active())return
    close()
    say('취재 중단  ·  7을 눌러 다시 시작할 수 있습니다')
  }
  function finish(reason){
    if(!active())return
    const {index,chapter,quiet,elapsed}=c
    const first=!stats.clears[index]
    const reward=reason?0:Math.round((chapter.reward+(quiet?chapter.bonus:0))*(first?1:.56))
    const freeGun=first&&index===2&&!reason
    release()
    const items=[]
    let detail=reason
    if(!reason){
      stats.clears[index]++
      stats.quiet[index]||=quiet
      stats.best[index]=round(Math.min(stats.best[index]||Infinity,elapsed))
      if(freeGun)life.combat.buy('silver')
      life.money.earn(reward,chapter.name+(quiet?' · 잠입 성공':''),first?5:1)
      const unlock=freeGun?'  ·  실버 릴 지급':first&&index<2?'  ·  다음 화 해금':''
      detail=chapter.result+'  '+cash(reward)+unlock
      if(index<2&&!game.traffic.heat)items.push(row('다음 화  ·  '+chapters[index+1].name,()=>brief(index+1)))
    }else notify({sound:'lose'})
    if(!game.traffic.heat){
      items.push(row(reason?'다시 도전':'다시 플레이  ·  '+round(elapsed)+'초',()=>begin(index)))
      items.push(row('취재 목록',open))
    }
    items.push(row(game.traffic.heat?'경찰 추격으로 돌아가기':'자유 탐험',close))
    talk(detail,items,close)
  }
  function busy(){
    if(game.traffic.heat)return '경찰을 따돌린 뒤 소라에게 연락하세요'
    if(life.room||!game.p.onFoot||game.p.swim)return '밖으로 나와 도보로 연락하세요'
    if(life.story.running||life.story.job||life.story.group.some(alive)||life.events?.active||life.vault?.active||
      life.league?.active||life.cab?.active||game.taxi.current||career.active||career.results)
      return '진행 중인 일을 먼저 마치세요'
  }
  function begin(index){
    if(!unlocked(index)||active())return
    const msg=busy()
    if(msg)return say(msg)
    reset()
    life.close()
    life.events?.reset()
    life.story.flush()
    const chapter=chapters[index]
    c={chapter,index,phase:intro[index],quiet:true,alarm:false,watch:0,elapsed:0,ended:false,
      guards:[],contacts:[],trail:[],witness:null,reporter:null,mark:null,correct:0,lock:null,
      danger:0,separation:0,exposure:0,beam:Math.PI,cut:false,screenTime:0,focus:false,focused:false,
      previous:career.waypoint}
    career.waypoint=null
    life.setRaceSky(chapter.clock,chapter.rain)
    game.stand({...chapter.spawn,yaw:0})
    spawnCase(game,c,index,stats.clears[index])
    notify({sound:'station'})
  }
  function brief(i){
    if(!unlocked(i))return say(s.stage<3?'본편 3장에서 수리를 구출하세요':'앞선 취재를 마치면 열립니다')
    const why=busy()
    if(why)return say(why)
    const chapter=chapters[i]
    talk(chapter.briefing,[row(chapter.entry,()=>begin(i)),row('작전 정보',()=>info(i)),row('목록으로',open)],open)
  }
  function info(i){
    const a=chapters[i]
    const pay=stats.clears[i]?.56:1
    const items=[
      row('잠입',()=>brief(i),'+'+cash(Math.round(a.bonus*pay)),a.quiet),
      row('정면 돌파',()=>brief(i),'',a.loud),
      row('작전 시작',()=>begin(i),cash(Math.round(a.reward*pay)),a.entry)
    ]
    life.open({...listPanel(a.name,'경보 없이 마치면 잠입 보너스를 받습니다.',items),back:()=>brief(i)})
  }
  function open(){
    if(active()){
      life.open({...listPanel(c.chapter.name,instruction(),[
        row('계속하기',life.close,'',c.chapter.quiet),
        row('정면 돌파 정보',life.close,'',c.chapter.loud),
        row('취재 중단',cancel,'','보상 없이 취재 현장을 정리합니다.')
      ]),back:life.close})
      return
    }
    reset()
    const rows=chapters.map((a,i)=>{
      const open=unlocked(i),n=stats.clears[i]
      const hint=n?'완료 '+n+'회 · 최고 '+stats.best[i]+'초 · '+(stats.quiet[i]?'잠입 성공':'잠입 미달성'):
        open?a.region+'  ·  잠입 보너스 '+cash(a.bonus):s.stage<3?'본편 3장 수리 구출 후 시작합니다.':chapters[i-1].name+' 완료 후 열립니다.'
      return row('제'+(i+1)+'화  ·  '+a.name,()=>brief(i),open?cash(Math.round(a.reward*(n?.56:1))):'잠김',hint,'tape')
    })
    rows.push(row('돌아가기',life.close))
    const desc=stats.clears[2]?'전편 완료  ·  무기점에서 실버 릴 탄약 판매':'항만신문 연속 취재  ·  완결 보상은 소총 실버 릴'
    life.open({...listPanel(title,desc,rows),back:life.close})
  }

  function turnTo(target){
    const p=game.p
    p.yaw=p.faceYaw=Math.atan2(target.x-p.x,p.z-target.z)
    game.view.orbit=0
  }
  function watchFilm(dt){
    const {view,p}=game,screen=c.chapter.screen
    if(view.looking||p.combatPose?.aim||!nearby(p,c.chapter.case,4))return
    const yaw=Math.atan2(screen.x-p.x,p.z-screen.z)
    if(Math.abs(angleDelta(yaw,p.yaw))<.38)view.tilt=damp(view.tilt,.25,10,dt)
  }
  function checkLock(){
    if(!c?.lock)return
    const lock=c.lock
    if(lock.cooldown>0)return
    if(!lock.green){
      lock.cooldown=.32
      lock.misses++
      if(lock.kind==='focus')say('초점이 흔들렸습니다 · 민트 구간에서 E','lose')
      else if(lock.misses>=2)ringAlarm(game,c,notify)
      else say('한 번 더 놓치면 경보가 울립니다','hit')
      return
    }
    lock.cooldown=.34
    lock.green=false
    if(++lock.hits<lock.total){notify({sound:'checkpoint'});return}
    c.lock=null
    if(lock.kind==='focus'){
      c.focus=false;c.focused=true
      say('초점 고정  ·  베넷의 얼굴이 보입니다','checkpoint')
    }else{
      divert(c)
      c.phase='case'
      say(c.index===0?'정전  ·  탐조등이 꺼졌습니다':'예고편 재생  ·  시선을 돌렸습니다','checkpoint')
    }
  }
  function evidence(){
    const a=c.chapter
    if(!c.cut&&status())ringAlarm(game,c,notify)
    if(c.index===0){
      c.phase='finish'
      say('원본 필름 확보  ·  공중전화에서 소라에게 연락하세요','checkpoint')
    }else{
      c.phase='project'
      turnTo(a.screen)
      say('필름 장착  ·  영사기 옆에서 초점을 확인하세요','station')
    }
  }
  function readBook(){
    c.phase='contact'
    c.mark=marks[c.correct]
    say('수첩  ·  '+c.mark.name+' 우산을 찾으세요','checkpoint')
  }
  function identify(i){
    const n=c.contacts[i]
    if(!n?.active)return
    if(i!==c.correct){
      life.society.dismiss(n)
      ringAlarm(game,c,notify)
      say('미끼였습니다!  ·  '+c.mark.name+' 우산을 찾으세요','lose')
      return
    }
    c.witness=n
    n.name='에디';n.job='화물 검수원'
    for(const other of c.contacts)if(other!==n&&other.active)life.society.dismiss(other)
    c.phase='escort'
    say('에디   “장부는 여기 있어요. 저도 같이 가요!”','checkpoint')
  }
  function prompt(){
    if(!active()||life.room||!game.p.onFoot)return null
    const p=game.p,a=c.chapter
    if(c.lock&&nearby(p,c.lock.at,3.2))return option('민트 구간 맞추기',checkLock)
    if(c.phase==='switch'&&nearby(p,a.switch))return option(c.index===0?'차단기 열기':'예고편 스피커 켜기',()=>beginLock(c,'switch',a.switch))
    if((c.phase==='case'||c.phase==='switch')&&nearby(p,a.case))return option(c.index===0?'필름 꺼내기':'영사기에 필름 걸기',evidence)
    if(c.phase==='note'&&nearby(p,a.note))return option('빨간 수첩 읽기',readBook)
    if(c.phase==='contact'){
      const i=c.contacts.findIndex(n=>n.active&&nearby(n,p,2.95))
      if(i>=0)return option(marks[i].name+' 우산에 암호 건네기',()=>identify(i))
    }
    if(c.phase==='project'&&c.focus&&nearby(p,a.case,3.2))return option('영사기 초점 조절',()=>beginLock(c,'focus',a.case))
    if((c.phase==='finish'||c.phase==='escort')&&nearby(p,a.finish,3.15)){
      if(c.witness&&!nearby(c.witness,a.finish,5))return option('에디 기다리기',()=>say('에디가 오는 중입니다.'))
      return option(c.index===2?'소라에게 사진 넘기기':c.index===1?'에디의 증언 녹음':'소라에게 전화하기',()=>finish())
    }
    return null
  }
  function goal(){
    if(!active())return null
    const a=c.chapter
    if(c.phase==='contact')return a.center
    if(c.phase==='escort'||c.phase==='finish')return a.finish
    if(c.phase==='project')return a.case
    return a[c.phase]||null
  }
  function instruction(){
    if(!active())return ''
    if(c.lock)return '민트 구간에서 E  ·  '+c.lock.hits+' / '+c.lock.total
    switch(c.phase){
      case 'switch':return c.index===0?'C로 잠입해 차단기 끄기  ·  또는 정면 돌파':'C로 잠입해 스피커로 유인  ·  또는 정면 돌파'
      case 'case':return c.index===0?'기중기 아래 원본 필름 회수':'영사기에 필름 걸기'
      case 'note':return '남쪽 계단의 빨간 수첩 읽기'
      case 'contact':return '분수 앞에서 '+c.mark.name+' 우산 찾기'
      case 'escort':return c.pressure?'추적자로부터 에디 보호':c.separation>10?'에디와 가까이 이동하세요':'에디와 서쪽 공중전화로 이동'
      case 'project':return c.blocked?'영사기 옆 경비를 유인하거나 제압':c.focus?'영사기 옆에서 E로 초점 조절':'상영 중  ·  '+Math.ceil(14-c.screenTime)+'초 남음'
      case 'finish':return c.index===0?'서쪽 공중전화로 연락하기':'스크린 앞 소라와 합류'
    }
    return ''
  }
  function tick(dt){
    if(!active()){if(c&&!life.panel)reset();return}
    if(game.p.swim||life.room||!game.p.onFoot||distance(game.p,c.chapter.center)>75){
      reset();say('현장을 벗어나 취재를 중단했습니다','lose');return
    }
    c.elapsed+=dt
    updateLock(c,game.p,dt)
    sense(game,c,dt,notify)
    if(c.phase==='escort'){
      follow(c,game,dt)
      if(c.danger>=1)return finish('에디가 겁을 먹고 달아났어. 경비를 따돌리고 가까이 붙어서 걸어 줘.')
    }
    if(c.phase==='project'){
      watchFilm(dt)
      project(c,dt)
      if(c.phase==='finish')say('상영 완료  ·  소라가 스크린 앞에 있습니다','win')
    }
  }
  return {open,prompt,tick,cancel,reset,
    get active(){return active()},
    get current(){return c},
    get goal(){return goal()},
    get title(){return c?title+' 제'+(c.index+1)+'화 · '+c.chapter.name:title},
    get instruction(){return instruction()},
    draw(ctx,w,h){if(active())drawCase(ctx,c,w,h)}
  }
}
