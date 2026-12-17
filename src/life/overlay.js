import {loadout,interaction,footnote} from '../modern/dash/index.js'
import {copy,plate,aqua,snow} from '../modern/dash/draw.js'
import {letters,label,mint,magenta,cream,gold,ink} from '../letter.js'
import {clamp,distance} from '../world.js'
import {paint,polygon} from '../art.js'
import {fieldTip} from './tips.js'
import {spec} from '../action/weapons.js'
import {clockText,addresses,cash} from './state.js'
import {glyph,slab,keyBox,wrap,tight,stripes,ash,panelDark,violet,blue} from './pixels.js'
import {dot} from '../atlas.js'
import {neighborPortrait} from '../people/neighbor-portrait.js'

function meter(c,x,y,w,n,color,h=11){
  paint(c,ink,x-3,y-3,w+6,h+6)
  paint(c,'#58435d',x,y,w,h)
  paint(c,color,x,y,Math.round(w*clamp(n)),h)
  for(let i=1;i<5;i++)paint(c,ink,x+i*w/5-1,y,2,h)
  if(n>0)paint(c,'#ffffff63',x,y,Math.round(w*clamp(n)),2)
}
export function paintPlayer(c,game,W,H,settings){
  const p=game.p,l=game.life,s=game.career.save
  const k=W<860?.8:1
  c.save()
  c.translate(W<860?16:31,W<860?21:28);c.scale(k,k)
  const clock=clockText(s.clock)
  slab(c,0,0,245,98,'#190f30d9',6)
  paint(c,magenta,0,5,4,54)
  paint(c,mint,0,59,4,34)
  glyph(c,'hp',23,24,18,cream,'#ff4876',ink)
  meter(c,44,19,141,s.hp/100,'#ff4376')
  glyph(c,'armor',23,51,19,'#f0fbff',blue,'#73d4ff')
  meter(c,44,46,141,s.armor/100,'#4acbff')
  for(let i=0;i<2;i++)letters(c,i?s.armor:s.hp,230,17+27*i,2.05,i?blue:cream,{align:'right',slant:.12})
  letters(c,clock,16,74,2.05,gold,{slant:.07})
  label(c,s.day+'일차',102,82,15,cream,'left',800)
  const climate=settings.rain>.18?'소나기':settings.dusk>.58?'밤':settings.daylight>.45?'낮':s.clock<720?'새벽':'노을'
  label(c,climate,226,81,16,mint,'right',850)
  if(!p.onFoot){
    const hp=p.hp??100
    if(hp<99||p.burning){
      slab(c,0,105,245,32,'#1a1031d9')
      glyph(c,p.kind==='boat'?'boat':'car',23,120,22,cream,hp<30?magenta:gold,blue)
      meter(c,44,116,141,hp/100,hp<30?magenta:gold,9)
      label(c,Math.round(hp)+'%',231,121,15,cream,'right')
    }
  }
  c.restore()
}
function roomPlan(c,room,x,y,w){
  const sx=room.bounds.x
  const unit=(w-14)/(2*sx)
  const {north,south}=room.bounds
  const h=(south-north+.75)*unit
  slab(c,x,y,w,h+35,'#180e30d1')
  label(c,'실내 지도',x+12,y+18,15,mint)
  c.save()
  c.translate(x+w/2,y+30+(.3-north)*unit)
  paint(c,'#755473',-sx*unit,north*unit,2*sx*unit,(south-north)*unit)
  for(const o of room.fixtures)paint(c,'#3b2953',(o.x-o.w/2)*unit,(o.z-o.d/2)*unit,o.w*unit,o.d*unit)
  for(const spot of room.spots)dot(c,spot.x*unit,spot.z*unit,spot===room.near?7:4,spot.id==='exit'?mint:gold,ink,1.5)
  dot(c,room.p.x*unit,room.p.z*unit,5,magenta,cream,2)
  c.restore()
}
export function paintLife(c,game,geometry,settings,state,foot){
  const {width:W,height:H,pad}=geometry
  const {p,life:l,career,traffic}=game,s=career.save,r=l.room,slim=W<960,t=l.uiTime
  const center=W/2,known=!!career.active||!!game.taxi.current||!!career.results
  if(r){
    const w=slim?173:203
    roomPlan(c,r,pad,H-foot-(slim?222:246),w)
  }
  const tech=settings.modern&&!settings.splitVisible
  if(p.onFoot&&!r&&(tech||settings.splitVisible))loadout(c,game,W-pad,H-foot-118,settings)
  else if(p.onFoot&&!r){
    const wpn=spec(s.weapon),item=s.ammo[s.weapon]
    const show=!!item||l.combat.attack>0
    const x=W-pad-185,y=H-foot-118
    slab(c,x,y,185,89,'#180f30db')
    const color=l.combat.reloadTime?gold:mint
    glyph(c,p.swim?'boat':s.weapon,x+42,y+40,52,cream,show?color:gold,'#977bc4',true)
    tight(c,p.swim?'수영':wpn.name,x+170,y+24,104,17,cream,'right',900)
    if(item&&!p.swim){
      letters(c,item.clip+' / '+item.reserve,x+169,y+42,2.27,color,{align:'right',slant:.15})
      meter(c,x+16,y+72,152,1-l.combat.reloadTime/(wpn.reload||1),color,5)
    }else label(c,p.swim?(settings.touch?'헤엄치기':l.padHints?'A  가속':'Shift  가속'):l.sneaking?'은신 보행':settings.touch?'연속 공격':l.padHints?'RT  공격':'J  공격',x+169,y+57,18,l.sneaking?mint:gold,'right')
  }
  if(p.rollCooldown>0&&p.onFoot&&!r&&!p.swim&&!slim){
    const x=W-pad-185,y=H-foot-152
    slab(c,x,y,185,30,'#180f30e6',4)
    label(c,p.rollTime?'회피 중':'구르기',x+14,y+15,14,cream)
    meter(c,x+74,y+12,97,1-p.rollCooldown/1.35,mint,6)
  }
  const objective=game.objective||game.waypoint
  const pos=slim?Math.max(141,geometry.radio?geometry.radioY+27:0,geometry.taxi?geometry.taxiY+60:0,l.cab.active?252:0):28
  if(!known){
    let task=l.story.instruction
    if(game.waypoint)task=(game.waypoint.name||'표시한 지점')+' 길 안내'
    if(r&&r.place!==l.story.goal)task=r.place.id==='arcade'?'오락기 · 에어하키 · 카운터':r.place.id==='club'?'디제이 부스와 카운터 이용':'실내 표식에서 E 로 상호작용'
    if(task||r){
      const w=Math.min(slim?W-40:W-565,478)
      const tx=center-w*.5
      if(tech){
        plate(c,tx,pos,w,70,'#051426ec','#7cedff8f',11)
        paint(c,aqua,tx,pos+12,3,45)
      }else{
        slab(c,tx,pos,w,70,'#160e2be0',5)
        paint(c,gold,tx,pos+6,4,58)
      }
      const chapter=l.story.chapter
      const title=r?r.place.name:l.cab.active?'옐로 캡  ·  '+l.cab.current.driver:l.league.active?l.league.race.course.name:l.vault?.active?l.vault.title:l.side?.active?l.side.title:l.events?.active?(l.events.current?.name||'무전 접수'):game.waypoint?'내비게이션':l.story.job?'특급 배달':l.neighborhood.active?'이웃 심부름':chapter?'제 '+(s.stage+1)+' 장    '+chapter[0]:'포트 애저'
      if(tech){
        c.save()
        copy(c,title,tx+19,pos+20,16.5,aqua,'left',760,w-55)
        copy(c,task||'자유 탐험',tx+19,pos+47,20.5,snow,'left',740,w-37)
        c.restore()
      }else{
        tight(c,title,tx+19,pos+20,w-38,16.5,gold,'left',900)
        tight(c,task||'자유 탐험',tx+19,pos+47,w-40,21,cream,'left',880)
      }
      if(!r&&!game.waypoint&&chapter&&!l.league.active&&!l.cab.active&&!l.vault?.active&&!l.side?.active&&!l.neighborhood.active)glyph(c,'tape',tx+w-32,pos+20,25,cream,magenta,ink)
    }
  }
  l.cab.draw(c,W,H)
  l.league.draw(c,W,H)
  l.side?.draw(c,W,H)
  l.vault?.hud(c,W,H)
  const option=l.league.active||l.cab.riding&&!settings.touch?null:l.prompt()
  const footBase=settings.touch&&!slim?H-141:H-foot-(settings.touch?83:108)
  const tip=!settings.touch&&settings.prompts&&!known?fieldTip(game):''
  const helper=()=>{
    if(settings.merging&&!r&&!p.onFoot)return l.padHints?'RT  차도 합류    ·    왼쪽 스틱으로 인계':'W  차도 합류 보조    ·    A D  직접 조향    ·    마침표  그래픽 전환'
    if(settings.coastDrive&&!l.padHints&&!r&&!p.onFoot&&Math.abs(p.x+10.69)<2&&Math.abs(p.z-117.65)<6)
      return settings.splitVisible?'[   ]  경계 이동    ·    쉼표  비교 종료    ·    F  화면 숨김':'W + D  차도 합류    ·    마침표  전환    ·    쉼표  비교    ·    F  화면 숨김'
    if(tip)return tip
    if(l.padHints){
      if(r)return '왼쪽 스틱  이동    ·    Y  행동    ·    문으로 나가기'
      if(l.cab.riding)return 'B  바로 이동    ·    Y  하차    ·    R3  시점'
      if(traffic.searching&&p.onFoot)return 'RB  몸을 낮추고 차량이나 벽 옆에서 멈추세요'
      if(p.swim)return 'A  헤엄치기    ·    보기 버튼  선착장 복귀'
      if(p.onFoot)return 'A  달리기    ·    Y  행동    ·    LT + B  구르기    ·    RT  공격'
      return 'RT  가속    ·    LT  브레이크    ·    B  드리프트    ·    A  니트로'
    }
    if(r){
      if(r.near?.id==='exit')return 'W 로 안쪽으로 이동   ·   S 로 출구'
      return r.near?'E  선택    ·    S 로 출구':'W A S D  이동   ·   표식에서 E'
    }
    if(l.cab.riding)return 'E  중도 하차    ·    V  카메라    ·    R  라디오    ·    Space  바로 이동'
    if(l.hidden)return '시야에서 벗어났습니다 · 잠시 숨으세요'
    if(traffic.searching&&p.kind==='boat')return '선회해 해경의 수색 범위를 벗어나세요'
    if(traffic.searching&&!p.onFoot)return '차선을 바꾸고 골목이나 해안으로 도주하세요'
    if(traffic.searching)return 'C 로 몸을 낮추고 차량이나 벽 옆에서 멈추세요'
    if(p.onFoot&&!p.swim&&(l.sneaking||l.combat.aim))return '방향키 + Space  구르기   ·   J  공격   ·   Q  무기 교체'
    if(l.story.group.length&&p.onFoot&&s.stage===2)return 'I  조준    ·    J  사격    ·    B  근접 공격    ·    R  재장전'
    if(p.swim)return '육지로 헤엄치거나 T 로 선착장 복귀'
    if(p.onFoot)return s.stage===0&&!s.pickup?'W  앞으로    ·    Shift  달리기    ·    E  행동    ·    Tab  휴대폰':
      'WASD  이동    ·    Z X  시점    ·    E  행동    ·    Tab  휴대폰'
    if(p.kind==='boat')return 'W S  가속·감속    ·    A D  조향    ·    E  내리기'
    return 'W S  가속·후진    ·    Space  드리프트    ·    Shift  니트로'
  }
  geometry.promptY=footBase+(r?15:0)
  geometry.promptX=center
  geometry.promptWidth=undefined
  if(option&&!known&&(!settings.touch||p.onFoot||option.key)){
    const narrow=slim&&settings.touch&&!r
    const w=narrow?Math.max(144,Math.min(p.onFoot?205:190,W-398)):Math.min(slim&&settings.touch?W-366:W-48,Math.max(174,option.name.length*20+96))
    const y=geometry.promptY
    const x=geometry.promptX=narrow?center-19:center
    geometry.promptWidth=w
    if(tech)interaction(c,x,y,w,l.padHints&&option.key==='E'?'Y':option.key||'E',option.name,settings.touch)
    else if(settings.touch){
      slab(c,x-w*.5,y-23,w,46,'#180b30eb',5)
      tight(c,option.name,x,y+2,w-17,20,gold,'center',900)
    }
    else{
      slab(c,x-w*.5,y-23,w,46,'#180b30eb',5)
      keyBox(c,l.padHints&&option.key==='E'?'Y':option.key,center-w*.5+14,y+1,gold,18)
      tight(c,option.name,center-w*.5+56,y+2,w-68,20,cream,'left',880)
    }
  }
  if(settings.prompts&&!known&&!settings.touch&&(r||tip||l.cab.riding||s.played<42||!objective||traffic.searching||p.swim)){
    const y=H-17
    if(tech)footnote(c,helper(),center,y-3,Math.max(260,Math.min(592,W-530)))
    else tight(c,helper(),center,y,Math.max(310,Math.min(592,W-510)),16,cream,'center',740,4)
  }
  if(!known&&settings.prompts&&!settings.touch&&W>1160&&!r&&s.played>=42&&(!tip||W>=1260)){
    label(c,l.padHints?'←  지도      ↑  휴대폰      메뉴  일시 정지':'M  지도      Tab  휴대폰      Esc  메뉴',W-pad,H-15,14,cream,'right',790,3)
  }
  const message=state.message,banner=l.banner,line=l.line
  if(line&&t-line.at<4.25&&!r){
    const w=Math.min(W-36,626),x=(W-w)*.5,y=footBase-130
    slab(c,x,y,w,103,'#190f30ec')
    const show=line.skin!=null&&w>490
    if(show){
      const frame=t%3<.12?'blink':t-line.at<3.2&&Math.sin(t*20)>.2?'talk':'idle'
      c.save()
      c.imageSmoothingEnabled=false
      c.drawImage(neighborPortrait(line.skin,line.id,frame),x+10,y+11,80,80)
      c.restore()
    }
    const inset=show?105:20
    label(c,line.who+'  ·  '+(line.job||'시민'),x+inset,y+23,17,gold)
    wrap(c,line.text,x+inset,y+53,w-inset-20,19,cream,2,750)
  }
  if(banner&&t-banner.at<3.4&&!l.panel){
    const w=Math.min(W-42,535),x=center-w/2,y=slim?Math.max(236,pos+90):133
    c.save()
    c.globalAlpha=clamp((3.4-t+banner.at)*3)*clamp((t-banner.at)*6)
    slab(c,x,y,w,91,ink)
    stripes(c,x+17,y+15,15)
    label(c,banner.title,x+85,y+26,21,gold)
    label(c,'+'+cash(banner.value),x+w-18,y+26,22,mint,'right')
    tight(c,banner.sub,center,y+62,w-35,21,cream,'center')
    c.restore()
  }else if(message&&!l.panel&&!career.results&&t-message.uiAt<(message.duration||2.8)){
    const age=t-message.uiAt
    c.save()
    c.globalAlpha=clamp((age+.05)*9)*clamp(4*((message.duration||2.8)-age))
    const y=(slim?game.taxi.current?geometry.taxiY+175:Math.max(249,pos+100):129)+(career.active?.trial?27:0)
    tight(c,message.text,center,y,Math.min(W-70,674),21,message.tone==='alert'?'#ff889a':mint,'center',900,5)
    c.restore()
  }
  if(l.stamp&&t-l.stamp.at<4&&!known&&(!l.line||t-l.line.at>4.25)&&!l.panel&&!l.transition&&!traffic.heat){
    const age=t-l.stamp.at,w=Math.min(W-32,317),y=slim?H*.34:r?pad+122:pad+162,x=slim?center-w/2:pad
    if(!l.banner||t-l.banner.at>=3.4||!slim){
      c.save()
      c.globalAlpha=clamp((4-age)*2)*clamp(age*5)
      c.translate(x-(1-clamp(age*5))*15,y)
      slab(c,0,0,w,48,'#1d1734eb',5)
      glyph(c,'ledger',25,24,25,gold,mint,ink)
      tight(c,l.stamp.detail,48,24,w-58,16,cream,'left',840)
      for(let i=0;i<12;i++)paint(c,i<l.stamp.n?gold:'#825777',8+i*(w-14)/12,44,(w-14)/12-3,3)
      c.restore()
    }
  }
  const tr=l.transition
  if(tr){
    const arrest=tr.kind==='arrest',age=t-tr.at
    c.save();c.globalAlpha=clamp((3.2-age)*2)
    paint(c,arrest?'#140e39c9':'#360e2acc',0,0,W,H)
    paint(c,'#150b2afc',0,H*.5-85,W,170)
    letters(c,arrest?'BUSTED':'K.O.',center,H*.5-57,6.1,arrest?blue:magenta,{align:'center',slant:.18,edge:4})
    label(c,(arrest?'검거  ·  경찰서에서 석방':'쓰러짐  ·  팜스 병원으로 이송')+'    −'+cash(tr.fee),center,H*.5+36,25,cream,'center',910)
    c.restore()
  }
}
