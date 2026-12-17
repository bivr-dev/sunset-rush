import {Vector3} from 'three'
import {drawCombat} from '../action/render.js'
import {chest,clearBlast} from '../action/trace.js'
import {spec} from '../action/weapons.js'
import {paint,polygon} from '../art.js'
import {letters,label,cream,mint,gold,magenta,ink} from '../letter.js'
import {ash,glyph,slab,tight,trim} from '../life/pixels.js'
import {clamp,distance} from '../world.js'
import {courses,medals} from './state.js'

const point=new Vector3()
const center={align:'center',slant:.14,edge:2.4}
const dark='#100d26df'
const accent=[mint,'#77d6ff',gold]
const awards=[magenta,'#ff9358','#baedff',gold]

export function controls(w,h,phase,touch){
  const btn=(key,title,x,y,w,h)=>({key,title,x,y,w,h})
  if(phase==='result'){
    const size=Math.min(486,w-48),x=(w-size)/2,y=h/2+104
    return [btn('Enter','Enter   재도전',x,y,size*.38,46),
      btn('KeyQ','Q   종목 선택',x+size*.4,y,size*.29,46),
      btn('Escape','Esc   나가기',x+size*.71,y,size*.29,46)]
  }
  const pad=[btn('Escape',touch?'나가기':'Esc   나가기',w-131,99,109,34)]
  if(touch)pad.push(btn('move','이동',24,h-166,132,132),btn('fire','발사',w-146,h-148,120,114),
    btn('KeyR','장전',w-132,h-213,98,54),btn('KeyC','앉기',w-238,h-104,80,66))
  return pad
}

function result(c,w,h,a,history){
  const f=courses[a.course],x=w/2,y=h/2,accent=awards[a.medal]
  const width=Math.min(540,w-22)
  paint(c,'#140d2c89',0,0,w,h)
  trim(c,x-width/2,y-188,width,372,accent)
  letters(c,'HARBOR  /  0'+(a.course+1),x,y-162,2.15,accent,center)
  glyph(c,a.medal?'cup':'star',x-width*.33,y-108,48,accent,cream,ink,true)
  tight(c,f.name+'  ·  '+(a.medal?medals[a.medal]:'다시 도전'),x+24,y-108,width*.57,26,cream,'center',950)
  letters(c,a.score+' PTS',x,y-66,4.2,accent,center)
  label(c,(a.record?'신기록!   ':'')+'최고 '+history.scores[a.course]+'점   ·   시간과 명중률 보너스 +'+a.bonus,x,y-10,17,ash,'center')
  label(c,'표적 '+a.hits+'/'+f.size+'   ·   명중률 '+a.accuracy+'%   ·   최다 '+a.longest+'연속',x,y+27,20,cream,'center')
  const reward=a.prize?'첫 메달 상금  +$'+a.prize+'    평판 +1':a.medal===3?'금메달 달성!  개인 탄약은 그대로예요.':
    a.medal?'금메달은 '+f.gold+'초 안에 전부 명중 · 명중률 '+f.accuracy+'% 이상':'표적 '+f.bronze+'개를 맞히면 동메달입니다.'
  tight(c,reward,x,y+65,width-50,18,mint,'center',900)
}

function bearings(c,w,h,arena){
  let hidden=true,count=0,side=0
  for(const t of arena.life.people){
    if(!t.hp)continue
    count++
    const p=arena.p
    side=t.x<0?-1:1
    if(!clearBlast(arena,chest(p),t))continue
    hidden=false
    point.set(t.x,t.centerY+t.radius+.06,t.z).project(arena.camera)
    const behind=point.z>1
    const x=behind?(t.x<p.x?-2:2):point.x
    const off=Math.abs(x)>.94
    const px=w*(.5+clamp(x,-.9,.9)*.5),py=clamp(h*(.5-point.y*.5)-30,137,h-154)
    const tone=arena.life.combat.target===t?mint:gold
    if(off){
      const d=x<0?-1:1
      polygon(c,tone,[[px,py-12],[px+14*d,py],[px,py+12]])
      continue
    }
    label(c,Math.round(distance(p,t))+' m',px,py,15,tone,'center',900,3)
    polygon(c,tone,[[px-6,py+12],[px+6,py+12],[px,py+18]])
  }
  if(count&&hidden)label(c,side<0?'◀  왼쪽으로 이동':'오른쪽으로 이동  ▶',w/2,h*.39,25,gold,'center',950,4)
}

export function drawRange(c,w,h,a,arena,history,settings){
  const f=courses[a.course],gun=spec(f.gun),ammo=arena.career.save.ammo[f.gun]
  const action=arena.life.combat,color=accent[a.course],narrow=w<720,topSize=narrow?158:248
  c.save()
  if(a.phase==='result')result(c,w,h,a,history)
  else{
    drawCombat(c,arena,arena.camera,w,h)
    bearings(c,w,h,arena)
    slab(c,20,19,topSize,72,dark)
    paint(c,color,20,31,5,48)
    letters(c,'HARBOR / 0'+(a.course+1),39,31,1.75,color,{slant:.13})
    label(c,f.name,38,66,21,cream)
    if(!narrow)glyph(c,f.gun,220,55,62,cream,color,ink)
    const half=narrow?72:98,mid=w/2
    slab(c,mid-half,18,2*half,76,dark)
    letters(c,a.remaining.toFixed(1),mid,32,narrow?3.1:3.7,a.remaining<=5?magenta:cream,center)
    paint(c,'#46395b',mid-half+16,73,half*2-32,6)
    paint(c,color,mid-half+16,73,(half*2-32)*a.remaining/f.seconds,6)
    slab(c,w-topSize-20,19,topSize,72,dark)
    letters(c,a.score+' PTS',w-38,30,2.46,gold,{align:'right',slant:.15})
    tight(c,(narrow?'':'명중률 '+a.accuracy+'%    ')+'표적 '+a.hits+' / '+f.size,w-38,68,topSize-26,18,cream,'right')
    if(a.streak>1)letters(c,'X'+a.streak+'  CHAIN',w-26,152,2.64,mint,{align:'right',slant:.16,edge:3})
    if(a.phase==='ready'){
      label(c,'준비   '+Math.ceil(1.5-a.time),mid,h*.29,31,gold,'center',950,4)
    }
    const low=!ammo.clip,loading=action.reloadTime>0
    const y=settings.touch?(narrow?h-307:h-103):h-133
    slab(c,mid-126,y,252,77,dark)
    glyph(c,f.gun,mid-77,y+36,62,cream,color,ink)
    if(loading||low)label(c,loading?'장전 중  '+action.reloadTime.toFixed(1)+'초':'R   재장전',mid+38,y+38,21,gold,'center',950)
    else{
      letters(c,ammo.clip+' / '+ammo.reserve,mid+37,y+18,2.63,cream,center)
      const unit=130/gun.capacity
      for(let j=0;j<gun.capacity;j++)paint(c,j<ammo.clip?color:'#504666',mid-28+j*unit,y+48,unit-1.4,11)
    }
    if(!settings.touch){
      const hint='WASD 이동    Z X 방향    우클릭 또는 I 조준    좌클릭 또는 J 발사    R 장전    C 앉기    Q 종목 선택'
      tight(c,hint,mid,h-29,w-40,18,cream,'center',800,3)
    }
    const status=a.hits<f.bronze?'동메달까지 '+(f.bronze-a.hits)+'개':'동메달 확보 · 남은 표적 '+(f.size-a.hits)+'개'
    const hint=a.time<3.7?(settings.touch?'화면을 밀어 조준하세요':f.hint):status
    tight(c,hint,mid,119,w-295,17,a.hits>=f.bronze?mint:cream,'center',900,3)
  }
  for(const b of controls(w,h,a.phase,settings.touch)){
    const primary=b.key==='Enter'||b.key==='fire'
    slab(c,b.x,b.y,b.w,b.h,primary?mint:a.phase==='result'?'#43375f':dark)
    tight(c,b.title,b.x+b.w*.5,b.y+b.h*.5,b.w-16,b.h>=54?23:16,primary?ink:cream,'center',900)
  }
  c.restore()
}
