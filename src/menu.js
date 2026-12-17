import logo from './mark.svg'
import {mapLayer,dot} from './atlas.js'
import {letters,cream,mint,gold,ink} from './letter.js'
import {jobs,tapes} from './career.js'
import {clamp,distance,point,snapToRoad} from './world.js'
import {STATIONS} from './audio.js'
import {createGarage} from './garage.js'
import {cast} from './broadcast.js'

function drawMap(canvas,game,atlas,choice) {
  const c=canvas.getContext('2d')
  const width=canvas.width,height=canvas.height
  const center=point(-235,0),scale=height/875
  const middle=point(width/2,height/2)
  const project=p=>[middle.x+(p.x-center.x)*scale,middle.z+(p.z-center.z)*scale]
  c.fillStyle=ink
  c.fillRect(0,0,width,height)
  c.save()
  c.scale(2,2)
  const rect={x:width/4,y:height/4,w:width/2,h:height/2}
  mapLayer(c,atlas,game,rect,scale/2,center,0)
  c.restore()
  for(const [area,x,z,k] of [['Coral Heights',-382,-285,2.8],['Las Palmas',-422,51,3.1],['Downtown',-230,-17,3.1],['Midtown',-207,159,3],['Port Indigo',-364,250,3.6]]){
    const [sx,sy]=project({x,z})
    letters(c,area,sx,sy-11,k,cream,{align:'center',edge:3,slant:.13})
  }
  c.save()
  c.translate(...project({x:107,z:-221}))
  c.rotate(Math.PI/2)
  letters(c,'AZURE BAY',0,0,4.2,cream,{align:'center',slant:.08})
  c.restore()
  if(!game.waypoint&&!game.taxi.current){
    const active=game.career.active?.job||jobs[choice]
    const path=[active.start,...active.stops]
    c.save()
    c.lineWidth=6
    c.strokeStyle='#ffd843'
    c.setLineDash([10,7])
    c.beginPath()
    for(const pt of path)c.lineTo(...project(pt))
    c.stroke()
    c.restore()
    for(const pt of path.slice(1))dot(c,...project(pt),8,gold,ink,3)
    const [x,z]=project(active.start)
    dot(c,x,z,24,'#291935',gold,5)
    letters(c,String(jobs.indexOf(active)+1),x,z-10,3,gold,{align:'center'})
  }
  if(distance(game.p,jobs[choice].start)<25 || game.waypoint){
    const [x,y]=project(game.p)
    dot(c,x,y,10,mint,ink,3)
  }
  return (e)=>{
    const box=canvas.getBoundingClientRect()
    const x=center.x+((e.clientX-box.left)/box.width-.5)*width/scale
    const z=center.z+((e.clientY-box.top)/box.height-.5)*height/scale
    return point(x,z)
  }
}

const guide=[
  ['WASD / 방향키','운전 · 걷기'],['Shift','니트로 · 달리기'],['Space','드리프트 · 점프'],
  ['E','정차 후 타기 · 내리기'],['H','경찰 추격 시작 · 수배 올리기'],['B','경적'],
  ['V / C','시점 변경 · 뒤 보기'],['드래그','주변 둘러보기'],['Z / X','도보 시점 회전'],
  ['Enter / 1~6','추천 임무 · 임무 바로 시작'],['T','가까운 차도로 복귀'],
  ['R / U','라디오 변경 · 음소거'],['M / G','도시 지도 · 차고'],['J','택시 영업 시작 · 종료'],['N / Y','노을과 밤 전환 · 소나기'],['F / K / L','정보 숨김 · 화면 저장 · 녹화'],['Esc / P','일시 정지 · 계속']
]
const mobileGuide=[
  ['미니맵','도시 지도와 임무 열기'],['보유 금액','차고에서 차량과 색상 선택'],['드래그','주변 둘러보기 · 도보 방향 전환'],
  ['↑ / ↓','가속 · 제동 후 후진'],['← / →','왼쪽 · 오른쪽으로 회전'],['번개','니트로 · 달리기'],
  ['드리프트','방향 버튼과 함께 누르기'],['내리기 / 타기','멈춘 차량에서 승하차'],['스틱','걸을 때 이동'],['추격','경찰 추격 시작 · 수배 올리기'],['택시 영업','Cabbie를 타고 승객 운송']
]

export function createMenu(game,hud,settings,onToggle,action) {
  const root=document.querySelector('#overlay')
  let screen='play', selected=0, garage
  const find=target=>root.querySelector(target)
  function close(){
    if(screen==='garage')garage.detach()
    screen='play'
    root.replaceChildren()
    onToggle(false)
  }
  function start(i) {
    if(game.traffic.heat || i<0 || i>=jobs.length)return
    game.startJob(i)
    close()
  }
  function map(){
    const active=game.career.active?.job,save=game.career.save
    const fare=game.taxi.current
    if(fare){
      find('.menu-body').innerHTML='<section class="map-panel"><canvas aria-label="택시 운행 경로" width="868" height="910" id="bigmap"></canvas></section>'+
        '<section><div class="strap">AZURE CAB <span>운행 '+save.rides+'회</span></div><h2>'+fare.from.name+' → '+fare.to.name+'</h2>'+
        '<p>'+(fare.boarded?'목적지의':'승객이 기다리는')+' 노란 표식 안에 정차하세요. 빨리 도착할수록 팁이 늘고 충돌하면 팁이 줄어듭니다.</p>'+
        '<div class="menu-note"><strong>기본요금 $'+fare.price+' &nbsp; · &nbsp; 현재 팁 $'+fare.extra+'</strong></div>'+
        '<div class="controls-row"><button class="sub" data-cancel>영업 종료</button><button class="go" data-close>계속 운행</button></div></section>'
      drawMap(find('#bigmap'),game,hud.atlas,selected)
      find('[data-cancel]').onclick=()=>{game.taxi.cancel();close()}
      return
    }
    const job=active||jobs[selected],pinned=game.waypoint
    const help=game.traffic.heat?'경찰을 따돌리면 임무를 시작할 수 있습니다.':job.text
    const buttons=jobs.map((j,i)=>{
      const saved=save.best[j.id]
      return '<button class="choice" data-job="'+i+'" aria-pressed="'+(job===j&&!pinned)+'" '+(active?'disabled':'')+'>'+
        '<em>0'+(i+1)+'</em><strong>'+j.title+'</strong><b>'+(saved?saved.toFixed(1)+'초':'$'+j.reward)+'</b></button>'
    })
    find('.menu-body').innerHTML='<section class="map-panel"><canvas aria-label="포트 애저 지도" width="868" height="910" id="bigmap"></canvas><div class="map-note">'+
      (active?'노란 표식을 따라가세요.':pinned?'새 위치를 찍거나 목적지를 해제하세요.':'지도를 눌러 목적지를 정하세요.')+
      '</div></section><section class="list-panel"><div class="strap">PORT AZURE &nbsp; ‘96 <span>테이프 '+save.tapes.length+' / '+tapes.length+'</span></div>'+
      '<div class="choices">'+buttons.join('')+'</div><div class="menu-note"><strong>'+
      (pinned?'목적지까지 '+Math.round(distance(game.p,pinned))+' m':job.title+' &nbsp; · &nbsp; '+job.limit+'초 &nbsp; · &nbsp; $'+job.reward)+'</strong><br>'+
      (pinned?'미니맵의 노란 경로를 따라가세요.':active?job.text:help)+'</div>'+
      (pinned?'<div class="controls-row"><button data-pin class="sub">목적지 해제</button><button class="go" data-close>경로 따라가기</button></div>':
      active?'<div class="controls-row"><button data-cancel class="sub">임무 포기</button><button class="go" data-close>계속하기</button></div>':
      '<button class="go" id="start-job" '+(game.traffic.heat?'disabled':'')+'>임무 시작 &nbsp; ▶</button>')+'</section>'
    const canvas=find('#bigmap')
    const at=drawMap(canvas,game,hud.atlas,selected)
    canvas.onclick=event=>{
      if(active)return
      const pt=at(event)
      const jobIndex=jobs.findIndex(job=>distance(pt,job.start)<19)
      if(jobIndex>=0){select(jobIndex);return}
      const item=game.tapes.find(t=>distance(pt,t)<20)
      if(item)game.career.waypoint=point(item.x,item.z)
      else {
        const x=clamp(pt.x,-586,Math.abs(pt.z)<15?111:49)
        const z=clamp(pt.z,-393,393)
        const target=point(x,x>53?clamp(z,-7,7):z)
        game.career.waypoint=game.field.collides(target,1.35)?snapToRoad(x,z):target
      }
      map()
    }
    function select(i){
      selected=i
      game.career.waypoint=null
      map()
    }
    for(const b of root.querySelectorAll('[data-job]'))b.onclick=()=>select(Number(b.dataset.job))
    if(find('#start-job'))find('#start-job').onclick=()=>start(selected)
    if(find('[data-cancel]'))find('[data-cancel]').onclick=()=>{
      game.career.cancel()
      close()
    }
    if(find('[data-pin]'))find('[data-pin]').onclick=()=>{game.career.waypoint=null;map()}
  }
  function help(){
    const station=STATIONS[settings.station]
    const {save}=game.career
    const guideList=(settings.touch?mobileGuide:guide).map(([key,text])=>'<li><kbd>'+key+'</kbd><span>'+text+'</span></li>').join('')
    const tools=settings.touch?'<div class="controls-row touch-tools"><button class="sub" data-camera>시점 변경</button><button class="sub" data-recover>도로 복귀</button></div>':''
    find('.menu-body').innerHTML='<section class="brief"><div class="strap">AZURE FM &nbsp; · &nbsp; 1996</div>'+
      '<div class="cast"><canvas data-person="rio" width="80" height="80" aria-label="리오 베가"></canvas><h2>한 곡만 더,<br>리오.</h2><canvas data-person="nova" width="80" height="80" aria-label="DJ 노바"></canvas></div>'+
      '<p>미국의 항구 도시 포트 애저. 오늘 자정이면 해적 방송 애저 FM이 문을 닫아요. 배달 기사 리오 베가가 되어 DJ 노바에게 마지막 방송용 테이프를 전해 주세요.</p>'+
      '<p>분홍 카세트 12개를 모아 인터셉터를 여세요. 자유 주행에서는 드리프트와 아슬아슬한 추월을 이어 가면 보너스가 쌓여요. 충돌하면 잃습니다.</p>'+
      '<p>과속이나 큰 충돌로 경찰이 출동하면 골목으로 꺾거나 니트로를 써서 따돌리세요. 순찰차 옆에 오래 멈춰 있으면 검거됩니다.</p>'+
      '<div class="strap record-row">RECORD <span>임무 '+Object.keys(save.best).length+'/6 · 탈출 '+save.escapes+'회 · 택시 '+save.rides+'회'+(save.combo?' · 콤보 $'+save.combo:'')+'</span></div>'+
      (settings.temporary?'<p role="status">브라우저 저장소를 쓸 수 없어 이 탭을 닫으면 기록이 사라집니다.</p>':'')+
      '<div class="controls-row tools"><button class="sub" data-sound>'+(settings.muted?'소리 켜기':'음소거')+'</button><button class="sub" data-radio>'+(station?station.name+'  '+station.frequency:'라디오 끔')+'</button><button class="sub" data-light>'+(settings.night?'노을로':'밤으로')+'</button><button class="sub" data-rain>'+(settings.shower?'비 끄기':'소나기')+'</button></div>'+
      '<div class="controls-row">'+(jobs.every(j=>save.best[j.id])?'<button class="sub" data-roll>엔딩 다시 보기</button>':'')+
      '<button class="go" data-close>계속하기 &nbsp; ▶</button></div></section>'+
      '<section><div class="strap">CONTROLS <span>조작법</span></div><ul>'+guideList+'</ul>'+tools+'</section>'
    cast(root)
    if(settings.touch){
      find('[data-camera]').disabled=game.p.onFoot
      find('[data-camera]').onclick=()=>{action('KeyV');close()}
      find('[data-recover]').onclick=()=>{action('KeyT');close()}
    }
    find('[data-sound]').onclick=()=>{action('KeyU');help()}
    find('[data-radio]').onclick=()=>{action('KeyR');help()}
    find('[data-light]').onclick=()=>{action('KeyN');close()}
    find('[data-rain]').onclick=()=>{action('KeyY');close()}
    if(find('[data-roll]'))find('[data-roll]').onclick=()=>{close();action('KeyO')}
  }
  function open(tab){
    if(screen==='garage')garage.detach()
    if(screen==='play')selected=game.career.active?jobs.indexOf(game.career.active.job):game.career.suggested(game.p)
    screen=tab
    onToggle(true)
    const tabs=[['map','지도와 임무'],['garage','차고'],['help','조작법']]
    root.innerHTML='<div class="menu" role="dialog" aria-modal="true" aria-label="일시 정지"><header><div class="brand">'+logo+'</div><nav>'+
      tabs.map(([id,t])=>'<button data-tab="'+id+'" aria-pressed="'+(screen===id)+'">'+t+'</button>').join('')+
      '</nav><button data-close aria-label="게임으로 돌아가기" class="close">×</button></header><div class="menu-body"></div></div>'
    if(tab==='map')map()
    if(tab==='help')help()
    if(tab==='garage'){
      garage??=createGarage()
      garage.display(find('.menu-body'),game,close)
    }
    root.scrollTop=0
  }
  root.addEventListener('click',e=>{
    if(e.target===root||e.target.closest('[data-close]'))close()
    const tab=e.target.closest('[data-tab]')
    if(tab)open(tab.dataset.tab)
  })
  function key(k){
    if(k==='Escape'||k==='KeyP'){screen==='play'?open('help'):close();return true}
    const tab=({KeyM:'map',KeyG:'garage'})[k]
    if(tab){tab===screen?close():open(tab);return true}
    if(screen==='play')return false
    if(k==='KeyU'||k==='KeyR'){action(k);if(screen==='help')help();return true}
    if(k==='Enter'&&document.activeElement?.matches('#overlay button'))return true
    if(screen==='garage'&&garage.key(k))return true
    if(screen==='map'&&game.taxi.current){if(k==='Enter')close();return true}
    if(k==='Enter'&&screen==='map'&&!game.career.active&&!game.waypoint)start(selected)
    else if(k==='Enter')close()
    else if(screen==='map'&&!game.career.active){
      if(/^Digit[1-6]$/.test(k))start(Number(k.slice(-1))-1)
      if(k==='ArrowUp'||k==='ArrowDown'){
        selected=(selected+jobs.length+(k==='ArrowUp'?-1:1))%jobs.length
        game.career.waypoint=null
        map()
      }
    }
    return true
  }
  return {open,close,key,get screen(){return screen},draw(){if(screen==='garage')garage.draw(performance.now())}}
}
