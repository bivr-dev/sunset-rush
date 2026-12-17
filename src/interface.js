import {clamp,PI} from './world.js'

const shapes={
  left:'M4 10h3V7h3V4h4v4h-3v3h9v4h-9v3h3v3h-4v-3H7v-3H4z',
  gas:'M2 13h3v-3h3V7h3V4h2v3h3v3h3v3h3v4h-6v-3h-2v7h-4v-7H8v3H2z',
  spark:'M10 2h10v2h-2v3h-3v3h5v2h-2v2h-2v2h-3v2h-3v2H7v2H4v-3h2v-3h2v-3H3v-3h2V7h3V4h2z',
  pause:'M5 4h5v16H5zM14 4h5v16h-5z'
}
const graphic=(id,flip=false)=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+shapes[id]+'" fill="currentColor" '+(flip?'transform="rotate(180,12,12)"':'')+'/></svg>'
const key=(id,title,extra='',display=title)=>'<button type="button" data-key="'+id+'" aria-label="'+title+'" class="'+extra+'">'+display+'</button>'
const zone=(id,title)=>key(id,title,'zone','')
function layout(walk){
  const turn=walk?'<button class="pad" aria-label="이동 스틱"><i></i></button>':
    key('KeyA','좌회전','steer',graphic('left'))+key('KeyD','우회전','steer',graphic('left',true))
  const accel=walk?key('Space','점프','jump',graphic('gas')+'점프')+key('ShiftLeft','달리기','run',graphic('spark')+'달리기'):
    key('Space','드리프트','thin drift')+key('ShiftLeft','니트로','thin nitro',graphic('spark'))+
    key('KeyS','제동과 후진','brake',graphic('gas',true))+key('KeyW','가속','pedal',graphic('gas'))
  return '<div class="deck left">'+key('KeyH','추격','thin wanted')+key('KeyE',walk?'타기':'내리기','thin door')+turn+'</div>'+
    '<div class="deck right">'+accel+'</div>'+key('KeyP','일시 정지','pause',graphic('pause'))
}

export function createInterface(game,inputs,hud,settings,unlock) {
  const wrap=document.getElementById('controls')
  const scene=document.getElementById('view')
  const buttonLayer=document.createElement('div')
  const zones=new Map()
  for(const [code,label] of [['Escape','조작법과 설정'],['KeyM','지도와 임무'],['KeyG','차고'],['KeyR','라디오 변경'],['Enter','결과 닫기'],['KeyJ','택시 영업']]){
    wrap.insertAdjacentHTML('beforeend',zone(code,label))
    zones.set(code,wrap.lastElementChild)
  }
  wrap.appendChild(buttonLayer)
  const presses=new Map()
  let drag=null,previous='',lastZones='',measure=true
  window.addEventListener('resize',()=>{measure=true})
  function release(id){
    const b=presses.get(id)
    if(!b)return
    presses.delete(id)
    if([...presses.values()].includes(b))return
    b.classList.remove('pressed')
    if(b.dataset.key)inputs.key(b.dataset.key,false)
    else{
      inputs.move(null)
      b.firstElementChild.style.transform=''
    }
  }
  function releaseAll(){
    for(const id of presses.keys())release(id)
    drag=null
    game.view.looking=false
  }
  function joystick(b,e){
    const r=b.getBoundingClientRect()
    const x=e.clientX-r.x-r.width*.5,y=e.clientY-r.y-r.height*.5
    const len=Math.hypot(x,y)
    const scale=Math.min(1,r.width*.32/(len||1))
    b.firstElementChild.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
    inputs.move(len<r.width*.095?null:{gas:-y/len,turn:x/len})
  }
  wrap.addEventListener('pointerdown',e=>{
    const b=e.target.closest('button')
    if(e.button!==0||!b)return
    unlock()
    if(b.matches('.zone,.pause'))return
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    presses.set(e.pointerId,b)
    b.classList.add('pressed')
    if(b.dataset.key)inputs.key(b.dataset.key,true)
    else joystick(b,e)
  })
  wrap.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(!button || e.detail!==0&&!button.matches('.zone,.pause'))return
    button.blur()
    const k=button.dataset.key
    if(k){inputs.key(k,true);inputs.key(k,false)}
  })
  wrap.addEventListener('pointermove',e=>{
    const b=presses.get(e.pointerId)
    if(b&&!b.dataset.key)joystick(b,e)
  })
  scene.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag)return
    unlock()
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
    scene.setPointerCapture(e.pointerId)
    game.view.looking=true
  })
  scene.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=(e.clientX-drag.x)/Math.min(innerWidth,925)*3.9
    const dy=(e.clientY-drag.y)/Math.min(innerHeight,860)
    if(game.p.onFoot)game.p.yaw+=dx
    else game.view.orbit=clamp(game.view.orbit+dx*1.58,-PI,PI)
    game.view.tilt=clamp(game.view.tilt-dy,-.32,.23)
    drag.x=e.clientX
    drag.y=e.clientY
  })
  function end(e){
    release(e.pointerId)
    if(drag?.id===e.pointerId){drag=null;game.view.looking=false}
  }
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(evt,end)
  window.addEventListener('blur',releaseAll)
  document.addEventListener('contextmenu',e=>e.preventDefault())
  function refresh(){
    const mode=settings.clean?'clean':settings.touch?(game.p.onFoot?'walk':'drive'):'keyboard'
    if(previous!==mode){
      releaseAll()
      previous=mode
      buttonLayer.innerHTML=(settings.touch&&!settings.clean)?layout(mode==='walk'):''
      wrap.hidden=settings.clean
      lastZones=''
      measure=true
    }
    if(settings.clean)return
    if(measure){
      measure=false
      const deck=buttonLayer.querySelector('.deck')
      const height=deck?Math.max(0,innerHeight-deck.getBoundingClientRect().top):0
      if(height!==hud.state.padHeight){
        hud.state.padHeight=height
        return true
      }
    }
    const {width:w,height:h,scale:s,pad,rx,ry,rr,radio,taxi,taxiY}=hud.geometry
    const id=[w,h,s,ry,radio,taxi,taxiY,!!game.career.results].join(',')
    if(id===lastZones)return
    lastZones=id
    function set(k,x,y,width,height,active=true){
      const zone=zones.get(k)
      zone.hidden=!active
      zone.style.cssText='left:'+x*s+'px;top:'+y*s+'px;width:'+width*s+'px;height:'+height*s+'px'
    }
    set('Escape',12,8,w<975?188:242,109)
    set('KeyM',rx-rr-10,ry-rr-11,2*rr+20,2*rr+50)
    set('KeyG',w-pad-186,10,193,97)
    set('KeyR',22,119,245,57,radio)
    set('KeyJ',taxi,taxiY-4,175,54,!!taxi)
    set('Enter',w*.5-166,h*.16-12,332,148,!!game.career.results)
  }
  return {refresh,suspend(on){
    releaseAll()
    wrap.hidden=on||settings.clean
    if(!on)refresh()
  }}
}
