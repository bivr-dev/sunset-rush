import {clamp,distance} from '../world.js'
import {initPostcards,sights,freeSlot,inSeason,cleanCaption,validPhoto} from './state.js'

export const stocks=[
  {name:'애저 96',need:0},{name:'살구빛',need:0},
  {name:'실버 400',need:3},{name:'네온 크롬',need:7}
]
export const rewardBase=96

export function closest(p){
  return sights.reduce((a,b)=>distance(p,a.target)<=distance(p,b.target)?a:b)
}

export function createPostcards(game,notify=()=>{}){
  const {life,career}=game,s=career.save
  if(!Array.isArray(s.postcards))initPostcards(s,s)
  const ui={
    mode:'closed',selected:0,columns:5,filter:0,frame:null,pending:false,
    tripod:false,yaw:0,pitch:0,zoom:1,aligned:false,draft:null,
    get active(){return life.panel?.type==='postcards'},
    get shooting(){return ui.active&&ui.mode==='camera'},
    get site(){return sights[ui.selected]},
    get card(){return ui.draft||s.postcards[ui.selected]},
    get station(){return closest(game.p)},
    get gold(){return s.photoGold.includes(ui.selected)},
    get complete(){return sights.every(o=>s.postcards[o.id])},
    album,camera,close,back,key,sitePage,route,move,filterStep,turn,zoomBy,compose,
    shoot,review,keep,caption,changeLens,computeReward,fail,describe
  }
  const ping=sound=>notify({sound})
  function page(mode){
    ui.mode=mode
    ui.pending=false
    ui.at=life.uiTime
    if(!ui.active)life.open({type:'postcards',title:'96 관광 사진 수첩',items:[],back})
    else ping('menu')
  }
  function close(){
    if(!ui.active)return
    ui.mode='closed'
    ui.draft=ui.frame=null
    ui.pending=false
    life.close()
  }
  function back(){
    if(ui.mode==='review')return camera(ui.selected,true)
    if(ui.mode==='site'||ui.mode==='camera')return album()
    close()
  }
  function album(){
    if(!ui.active){
      const near=ui.station
      ui.selected=sights.includes(career.waypoint)?career.waypoint.id:near.id
    }
    ui.draft=null
    page('album')
  }
  function sitePage(index=ui.selected){
    ui.selected=index
    ui.draft=null
    page('site')
  }
  function move(d){
    const n=freeSlot+Number(!!s.postcards[freeSlot])
    ui.selected=(ui.selected+d+n)%n
    ping('menu')
  }
  function route(){
    if(ui.site){
      const place=ui.site
      close()
      life.story.go(place)
    }
  }

  function camera(index,again=false){
    const near=ui.station
    if(!again){
      ui.selected=Number.isInteger(index)?index:near.id
      ui.zoom=1
      ui.pitch=0
      ui.yaw=life.room?0:game.p.yaw
      ui.tripod=false
      ui.aligned=!life.room&&distance(game.p,near.target)<near.reach*1.18
    }
    ui.draft=ui.frame=null
    page('camera')
  }
  function changeLens(){
    if(life.room)return
    ui.tripod=!ui.tripod
    compose()
  }
  function compose(){
    ui.aligned=true
    ping('menu')
  }
  function filterStep(){
    const n=stocks.filter(v=>v.need<=s.found.length).length
    ui.filter=(ui.filter+1)%n
    ping('menu')
  }
  function turn(yaw,pitch){
    if(life.room){
      ui.yaw=clamp(ui.yaw+yaw,-1,1)
      ui.pitch=clamp(ui.pitch+pitch,-1,1)
    }else{
      ui.yaw=(ui.yaw+yaw)%(2*Math.PI)
      ui.pitch=clamp(ui.pitch+pitch,-1.08,1.30)
    }
    ui.aligned=false
  }
  function zoomBy(k){
    ui.zoom=clamp(ui.zoom*k,life.room?1:.57,4)
    ui.aligned=false
  }
  function shoot(){
    if(!ui.shooting||ui.pending)return
    ui.pending=true
    ping('shutter')
  }
  function fail(text){
    ui.pending=false
    ui.error=text
    ui.errorUntil=life.uiTime+3
  }
  function review(image){
    if(!ui.shooting||!ui.pending)return
    if(!validPhoto(image))return fail('사진 저장 실패 · 다시 시도하세요')
    ui.selected=ui.frame?.id??freeSlot
    const previous=s.postcards[ui.selected]
    const caption=previous?.caption||ui.site?.caption||life.room?.place.name||'오늘의 포트 애저'
    ui.draft={image,day:s.day,clock:Math.floor(s.clock),rain:!!s.rain,caption,filter:ui.filter}
    page('review')
  }
  function computeReward(){
    const id=ui.selected
    if(!ui.site||!ui.draft)return {amount:0}
    const first=!s.found.includes(id)
    const gold=!ui.gold&&inSeason(ui.site,ui.draft.clock,ui.draft.rain)
    const complete=first&&s.found.length===sights.length-1
    const allGold=gold&&s.photoGold.length===sights.length-1
    const amount=(first?rewardBase:0)+(gold?48:0)+(complete?960:0)+(allGold?480:0)
    return {amount,first,gold,complete,allGold}
  }
  function keep(){
    if(ui.mode!=='review'||!ui.draft)return
    const id=ui.selected
    const {first,gold,amount,complete,allGold}=computeReward()
    if(first)s.found.push(id)
    if(gold)s.photoGold.push(id)
    s.postcards[id]=ui.draft
    ui.draft=null
    const award=allGold?'금박 도장 완성':complete?'관광 수첩 완성':'관광 엽서'
    ui.receipt={id,first,amount,at:life.uiTime,title:amount?award:'사진 보관 완료'}
    if(amount)life.money.earn(amount,award,first?1:0)
    if(career.waypoint===ui.site)career.waypoint=null
    sitePage()
    if(life.save('auto')===false&&life.lib?.temporary)fail('저장 공간 부족 · 원본을 내려받으세요')
  }
  function caption(value){
    if(!ui.card)return
    ui.card.caption=cleanCaption(value)
    if(!ui.draft&&life.save('auto')===false&&life.lib?.temporary)fail('저장 공간 부족 · 이번 플레이에서만 보관됩니다')
  }
  function key(k){
    const enter=k==='Enter'||k==='KeyE'||k==='Space'
    if(k==='Escape'||k==='Backspace'||k==='KeyP')return back()
    if(k==='Tab'||k==='KeyO')return close()
    const next=k==='KeyD'||k==='ArrowRight',prev=k==='KeyA'||k==='ArrowLeft'
    if(ui.mode==='camera'){
      if(enter||k==='Digit8')return shoot()
      if(k==='KeyF')return filterStep()
      if(k==='KeyV')return changeLens()
      if(k==='KeyH')return compose()
      if(k==='KeyB')return album()
      if(k==='Equal'||k==='NumpadAdd')return zoomBy(1.2)
      if(k==='Minus'||k==='NumpadSubtract')return zoomBy(1/1.2)
      return
    }
    if(ui.mode==='review'){
      if(enter)return keep()
      if(k==='KeyR')return back()
    }else{
      if(next||prev)return move(next?1:-1)
      if(k==='ArrowUp'||k==='KeyW')return move(-ui.columns)
      if(k==='ArrowDown'||k==='KeyS')return move(ui.columns)
      if(k==='KeyM')return route()
      if(k==='Digit8')return camera(ui.selected)
      if(enter)return ui.mode==='album'?sitePage():camera(ui.selected)
      if(k==='KeyG'&&ui.complete)return ui.poster?.()
    }
    if(k==='KeyC'&&ui.card)return ui.edit?.()
    if(k==='KeyR'&&ui.card)return ui.download?.()
    if(k==='KeyJ'&&ui.card)return ui.postcard?.()
  }
  function describe(){
    return {mode:ui.active?ui.mode:'closed',selected:ui.selected,found:s.found.length,gold:s.photoGold.length,
      target:ui.frame?.id,angle:ui.yaw,zoom:ui.zoom,filter:stocks[ui.filter].name}
  }
  return ui
}
