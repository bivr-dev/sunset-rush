import {mooring} from '../island/state.js'
import {places,gamesCorner} from '../places/index.js'
import {distance,clamp} from '../world.js'
import {pier,slip,relay} from './story.js'
import {cream,mint,magenta,ink,gold,letters,label} from '../letter.js'
import {citySymbol,dot,playerArrow,mapLayer,mapSign} from '../atlas.js'
import {paint,polygon} from '../art.js'
import {row} from './shop.js'
import {glyph,slab,trim,tight,ash,violet} from './pixels.js'

const areas=[
  [-417,-336,'코럴 하이츠'],[-239,-113,'다운타운'],[-469,-14,'라스팔마스'],
  [-185,161,'미드타운'],[-317,331,'포트 인디고'],[81,-313,'선셋 비치'],
  [128,305,'애저만'],[-47,-210,'오션 드라이브']
]
const tabs=['전체','상점','생활','의뢰','수집']
const base={x:-183,z:0}
const marker=(pt,id,symbol,tint)=>({...pt,id,symbol,tint,object:pt})
const same=(a,b)=>a&&b&&Math.abs(a.x-b.x)<.1&&Math.abs(a.z-b.z)<.1

export function openMap(game){
  const {life,career}=game
  const s=career.save
  const p={title:'포트 애저',type:'map',category:0,selected:0,zoom:1,center:{...base}}
  const clear=()=>{career.waypoint=null;life.close()}
  const target=game.taxi.current?.stop||career.goal||life.story.goal
  const goal=target&&marker({...target,name:target.name||career.active?.job.title||'현재 목적지'},'target','star',gold)
  const home=places.filter(q=>['flat','house','villa','clinic','police','bank'].includes(q.id))
  const business=places.filter(q=>!home.includes(q))
  const coast=[marker(pier,'pier','fish',mint),marker(slip,'slip','boat',mint),marker(relay,'relay','radio','#d8a4ff')]
  if(s.island.seen)coast.push(marker({...mooring,name:'라디오 섬 선착장'},'island','radio',mint))
  const now=game.owned
  const ownCar=marker(now,'personal','car',mint)
  ownCar.name='내 차 · '+life.rideName(now.kind)
  const other=life.marine?.boat
  const craft=other?.active&&marker(other,'launch','boat',mint)
  if(craft)craft.name='정박한 보트'
  const personal=[ownCar,...(craft?[craft]:[])]
  const jobs=game.jobs.map((job,i)=>({...marker(job.start,'job'+i,'race',cream),name:job.title}))
  if(life.events?.current)jobs.unshift({...marker(life.events.current,'rescue','meds',magenta),name:life.events.current.name||'구조 무전'})
  const tapes=game.tapes.map(t=>({...marker(t,'tape'+t.index,'tape',magenta),name:'카세트 · '+t.name}))
  const sights=(life.sights||[]).filter(n=>!s.found.includes(n.id)).map(pt=>marker(pt,'photo'+pt.id,'camera','#d1a2ff'))
  business.push(gamesCorner)
  const all=[...places,...coast,...personal,gamesCorner]
  const groups=[all,business,[...home,...coast,...personal],jobs,[...tapes,...sights]]
  p.change=category=>{
    p.category=(category+tabs.length)%tabs.length
    p.items=[]
    const add=(pt,name=pt.name,run=()=>life.story.go(pt.object&&pt.object.name?pt.object:pt))=>{
      p.items.push({...row(name,run,Math.round(distance(pt,game.p))+'m'),point:pt})
    }
    if(!p.category){
      if(career.waypoint)add({...career.waypoint,symbol:'pin'},'안내 지우기',clear)
      if(goal)add(goal,'진행 중 · '+goal.name,clear)
    }
    const sorted=[...groups[p.category]].sort((a,b)=>distance(a,game.p)-distance(b,game.p))
    for(const pt of sorted){
      if(p.category===0&&same(pt,goal))continue
      add(pt)
    }
    p.points=p.category?sorted:all.concat(tapes,jobs)
    if(!p.items.length)p.items.push(row('모두 찾았습니다',()=>p.change(0)))
    p.selected=0;p.focus=null
  }
  p.step=d=>p.change(p.category+d)
  p.change(0)
  life.open(p)
}

function zoom(p,d,x,y){
  const {view:v}=p
  if(!v)return
  const prev=p.zoom
  p.zoom=clamp(prev*(d>0?1.46:1/1.46),1,5.8)
  if(p.zoom<1.01){p.zoom=1;p.center={...base};return}
  const focus=p.items[p.selected]?.point
  const dx=x==null?(focus?.x??p.center.x)-p.center.x:(x-v.cx)/v.scale
  const dz=y==null?(focus?.z??p.center.z)-p.center.z:(y-v.cy)/v.scale
  p.center.x+=dx*(1-prev/p.zoom)
  p.center.z+=dz*(1-prev/p.zoom)
}
export function mapKey(p,k){
  if(['Minus','NumpadSubtract','Equal','NumpadAdd'].includes(k)){
    zoom(p,k==='Minus'||k==='NumpadSubtract'?-1:1)
    return true
  }
}
export function mapInteractions(canvas,game,hud){
  const current=()=>game.life.panel?.type==='map'?game.life.panel:null
  const xy=e=>[e.clientX/hud.geometry.scale,e.clientY/hud.geometry.scale]
  const inside=(v,x,y)=>v&&Math.abs(x-v.cx)<=v.w/2&&Math.abs(y-v.cy)<=v.h/2
  canvas.addEventListener('wheel',e=>{
    const p=current()
    if(!p?.view)return
    const [x,y]=xy(e)
    if(!inside(p.view,x,y))return
    e.preventDefault();e.stopImmediatePropagation()
    zoom(p,e.deltaY<0?1:-1,x,y)
  },{capture:true,passive:false})
  canvas.addEventListener('pointermove',e=>{
    const p=current(),v=p?.view
    if(!v)return
    const [x,y]=xy(e)
    const d=p.drag
    if(d&&d.id===e.pointerId){
      if(Math.hypot(x-d.x,y-d.y)>5)d.moved=true
      if(d.moved){
        p.center.x=d.start.x+(d.x-x)/v.scale
        p.center.z=d.start.z+(d.y-y)/v.scale
      }
      canvas.style.cursor='grabbing';e.stopImmediatePropagation()
    }
  },true)
  canvas.addEventListener('pointerup',e=>{
    const p=current(),d=p?.drag
    if(!d||d.id!==e.pointerId)return
    p.drag=null
    if(d.moved)return
    const {view:v}=p
    const [x,y]=xy(e)
    if(!inside(v,x,y))return
    const mx=p.center.x+(x-v.cx)/v.scale,mz=p.center.z+(y-v.cy)/v.scale
    const spot={x:clamp(mx,-587,215),z:clamp(mz,-395,395),name:'지도 핀'}
    const nearby=p.points.filter(q=>distance(q,spot)*v.scale<17)
    const nearest=nearby.sort((a,b)=>distance(a,spot)-distance(b,spot))[0]
    const point=nearest||spot
    game.life.story.go(point.object?.name?point.object:point)
  })
  canvas.addEventListener('pointercancel',()=>{const p=current();if(p)p.drag=null})
}

export function cityMap(c,hud,game,W,H,add){
  const {life}=game,p=life.panel,time=life.uiTime
  const small=W<870||W/H<1.16
  const h=Math.min(H-42,small?1340:814),w=Math.min(W-42,1370)
  const x=(W-w)/2,y=(H-h)/2
  const mw=small?w-36:Math.min(h*1.17,w-388),mh=small?Math.min(w-36,h*.49):h-36
  const u=x+18,v=y+18,cx=u+mw/2,cy=v+mh/2
  const min=Math.min(mw,mh)/868
  const scale=min*p.zoom,center=p.center
  const choice=p.items[p.selected]||p.items[0]
  const focus=choice.point
  const from=game.p
  p.view={cx,cy,w:mw,h:mh,scale}
  if(p.focus!==choice){
    p.focus=choice
    if(p.zoom>1&&focus){center.x=focus.x;center.z=focus.z}
    p.route=focus&&hud.previewRoute(from,focus)
  }
  const dx=Math.max(0,425-mw*.5/scale),dz=Math.max(0,440-mh*.5/scale)
  center.x=clamp(center.x,base.x-dx,base.x+dx)
  center.z=clamp(center.z,-dz,dz)
  const at=q=>[cx+(q.x-center.x)*scale,cy+(q.z-center.z)*scale]
  const onMap=([a,b])=>a>=u-13&&b>=v-13&&a<u+mw+13&&b<v+mh+13
  paint(c,'#130b28aa',0,0,W,H)
  trim(c,x,y,w,h,mint)
  slab(c,u-4,v-4,mw+8,mh+8,ink)
  c.save()
  c.beginPath();c.rect(u,v,mw,mh);c.clip()
  paint(c,'#211837',u,v,mw,mh)
  mapLayer(c,hud.atlas,game,{x:cx,y:cy,w:mw,h:mh},scale,center,0,false,{base:true,path:p.route||[]})
  for(const [a,b,name] of areas){
    const pt=at({x:a,z:b})
    if(!onMap(pt))continue
    label(c,name,...pt,p.zoom>1.3?21:16,'#fff3dc','center',920,4)
  }
  const radius=clamp(scale*7.3,9.5,14)
  const sorted=[...p.points].reverse()
  for(const pt of sorted){
    const pos=at(pt)
    if(!onMap(pos)||same(pt,focus))continue
    mapSign(c,pt,...pos,citySymbol(pt)==='tape'&&p.category===0?7.8:radius)
  }
  for(const car of game.traffic.cars){
    if(car.active&&car.kind==='patrol')dot(c,...at(car),6,blueRed(time),cream)
  }
  if(focus){
    const [a,b]=at(focus)
    dot(c,a,b,18+Math.sin(time*4)*3,'#ffdc6346',gold,2)
    mapSign(c,focus,a,b,13,true)
    const tx=clamp(a,u+123,u+mw-123),ty=b<v+67?b+45:b-46
    slab(c,tx-111,ty-17,222,34,ink,5)
    tight(c,choice.name,tx,ty+1,199,17,gold,'center',900)
  }
  playerArrow(c,...at(from),from.yaw,1.32)
  const span=scale*(p.zoom>2.1?25:100)
  paint(c,ink,u+13,v+mh-38,span+18,28)
  paint(c,cream,u+22,v+mh-18,span,3)
  letters(c,p.zoom>2.1?'25 M':'100 M',u+22+span*.5,v+mh-33,1.51,cream,{align:'center'})
  c.restore()
  add(u,v,mw,mh,e=>{
    const canvas=hud.c.canvas
    p.drag={x:e.clientX/hud.geometry.scale,y:e.clientY/hud.geometry.scale,id:e.pointerId,start:{...center},moved:false}
    canvas.setPointerCapture(e.pointerId)
  })
  for(const [i,sign] of ['+','−','◎'].entries()){
    const bx=u+mw-60,by=v+13+i*54
    slab(c,bx,by,48,48,ink,5)
    label(c,sign,bx+24,by+23,28,i===2?gold:cream,'center',850)
    add(bx,by,48,48,()=>{
      if(i===2){p.center={x:game.p.x,z:game.p.z};p.zoom=3}
      else zoom(p,i===0?1:-1)
    })
  }
  dot(c,u+32,v+32,21,ink);letters(c,'N',u+33,v+24,2.32,mint,{align:'center'})
  const left=small?x+22:u+mw+26,top=small?v+mh+12:y+20
  const width=x+w-22-left,bottom=y+h-18,room=bottom-top
  const mini=room<386
  if(!mini)letters(c,'PORT AZURE   /   96',left,top+4,2.05,mint,{slant:.15})
  const titleY=top+(mini?14:52)
  label(c,'포트 애저',left,titleY,mini?23:30,cream,'left',960)
  const count=p.items.length
  label(c,(p.selected+1)+' / '+count,left+width-55,titleY,17,ash,'right')
  slab(c,left+width-41,titleY-19,41,38,violet,5)
  label(c,'✕',left+width-21,titleY+1,17,cream,'center',950)
  add(left+width-48,titleY-23,57,49,life.panels.back)
  const tabY=titleY+(mini?22:32),tabW=width/tabs.length
  for(let i=0;i<tabs.length;i++){
    const select=p.category===i
    slab(c,left+i*tabW,tabY,tabW-3,39,select?mint:violet,3)
    label(c,tabs[i],left+(i+.5)*tabW-2,tabY+20,17,select?ink:cream,'center',900)
    add(left+i*tabW,tabY,tabW-3,39,()=>p.change(i))
  }
  const begin=tabY+53
  const available=bottom-begin-(mini?39:66)
  const slots=clamp(Math.floor(available/44),2,11),rh=Math.min(49,available/slots)
  const offset=clamp(p.selected-Math.floor(slots/2),0,Math.max(0,count-slots))
  for(let j=0;j<slots&&j+offset<count;j++){
    const i=j+offset,q=p.items[i]
    const active=p.selected===i,py=begin+j*rh
    slab(c,left,py,width-9,rh-4,active?gold:j%2===0?'#372751':'#2d2045',3)
    const yy=py+rh*.5-2
    if(q.point)mapSign(c,q.point,left+23,yy-1,10.5,active)
    tight(c,q.name,left+46,yy+1,width-140,19,active?ink:cream,'left',850)
    if(q.right)label(c,q.right,left+width-22,yy,17,active?ink:mint,'right')
    add(left,py,width-10,rh,()=>life.panels.choose(i),i)
  }
  if(count>slots){
    paint(c,violet,left+width-4,begin,4,rh*slots-3)
    paint(c,mint,left+width-4,begin+(rh*slots-35)*offset/(count-slots),4,32)
  }
  if(!mini)tight(c,'지도를 끌거나 원하는 곳을 눌러 길을 찾으세요.',left,bottom-49,width,16,cream)
  const next=()=>life.panels.move(1),prev=()=>life.panels.move(-1)
  for(const [xx,txt,fn] of [[left,'▲  위',prev],[left+width-81,'아래  ▼',next]]){
    slab(c,xx,bottom-30,81,31,violet,3)
    label(c,txt,xx+41,bottom-14,15,cream,'center',850)
    add(xx,bottom-37,81,42,fn)
  }
  tight(c,'선택  Enter',left+width/2,bottom-14,width-175,15,mint,'center')
}
function blueRed(t){return Math.floor(t*5)%2?'#449eff':'#ff436a'}
