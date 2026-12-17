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
function layout(mode){
  const walk=['walk','room','swim'].includes(mode),wet=mode==='swim'||mode==='boat',cab=mode==='cab'
  const extra=mode==='walk'?'<div class="weaponKeys">'+key('KeyC','잠입')+key('KeyQ','무기')+key('KeyR','장전')+key('KeyI','조준')+key('KeyJ','공격','shot')+'</div>':
    wet?'<div class="weaponKeys waterKeys">'+key('KeyT','귀항')+'</div>':''
  const turn=walk?'<button class="pad" aria-label="이동 스틱"><i></i></button>':
    key('KeyA','좌회전','steer',graphic('left'))+key('KeyD','우회전','steer',graphic('left',true))
  const camera=walk?'':key('KeyV','시점','thin auxiliary')
  const horn=walk||cab?'':key('KeyB','경적','thin auxiliary')
  const dash=key('ShiftLeft',wet?'가속':'달리기','run',graphic('spark')+(wet?'가속':'달리기'))
  const accel=walk?(mode==='walk'?key('Space','점프','jump',graphic('gas')+'점프'):'')+dash:cab?
    key('Space','바로 이동','thin')+key('KeyR','라디오','thin'):
    key('Space',wet?'급제동':'드리프트','thin drift')+key('ShiftLeft','니트로','thin nitro',graphic('spark'))+
    key('KeyS','제동과 후진','brake',graphic('gas',true))+key('KeyW','가속','pedal',graphic('gas'))
  return '<div class="deck left">'+key('Tab','휴대폰','thin wanted')+key('KeyE',walk?'행동':'내리기','thin door')+(cab?'':turn)+camera+'</div>'+
    '<div class="deck right">'+accel+horn+'</div>'+key('KeyP','일시 정지','pause',graphic('pause'))+extra
}

export function createInterface(game,inputs,hud,settings,unlock) {
  const wrap=document.getElementById('controls')
  const scene=document.getElementById('view')
  const buttonLayer=document.createElement('div')
  const zones=new Map()
  for(const [code,label] of [['Escape','조작법과 설정'],['KeyM','지도와 임무'],['KeyE','근처 행동'],['KeyG','회복'],['KeyR','라디오 변경'],['Enter','결과 닫기'],['KeyJ','택시 영업']]){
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
    if(e.button!==0||!b||game.life?.capture)return
    unlock()
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    presses.set(e.pointerId,b)
    b.classList.add('pressed')
    if(b.dataset.key)inputs.key(b.dataset.key,true)
    else joystick(b,e)
  })
  wrap.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(!button||e.detail!==0)return
    button.blur()
    const k=button.dataset.key
    if(k){inputs.key(k,true);inputs.key(k,false)}
  })
  wrap.addEventListener('pointermove',e=>{
    const b=presses.get(e.pointerId)
    if(b&&!b.dataset.key)joystick(b,e)
  })
  scene.addEventListener('pointerdown',e=>{
    if(settings.frameLocked||game.life?.panel||game.life?.activity||game.life?.capture)return
    unlock()
    if(e.pointerType==='mouse'&&game.p.onFoot&&!game.life?.room){
      if(e.button===2||e.button===0){
        inputs.key('Mouse'+e.button,true)
        if(e.button===0&&!inputs.down('Mouse2'))return
      }
    }
    if(drag||e.button!==0&&e.button!==2)return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
    scene.setPointerCapture(e.pointerId)
    game.view.looking=true
  })
  // Pointer events only signal the first and last held mouse buttons.
  // Listen for individual clicks as well so firing while aiming is reliable.
  scene.addEventListener('mousedown',e=>{
    if(settings.frameLocked||!drag||!game.p.onFoot||game.life?.panel||game.life?.activity||game.life?.room||game.life?.capture)return
    if(e.button===0||e.button===2)inputs.key('Mouse'+e.button,true)
  })
  window.addEventListener('mouseup',e=>{
    if(e.button===0||e.button===2)inputs.key('Mouse'+e.button,false)
    if(e.button===2&&game.p.onFoot&&drag){drag=null;game.view.looking=false}
  })
  scene.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const sensitivity=(settings.sensitivity||1)*(game.p.combatPose?.scope?.36:game.p.combatPose?.aim?.72:1)
    const dx=(e.clientX-drag.x)/Math.min(innerWidth,925)*3.9*sensitivity
    const dy=(e.clientY-drag.y)/Math.min(innerHeight,860)*sensitivity
    if(game.p.onFoot)game.p.yaw+=dx
    else game.view.orbit=clamp(game.view.orbit+dx*1.58,-PI,PI)
    game.view.tilt=clamp(game.view.tilt-dy,-.32,.23)
    drag.x=e.clientX
    drag.y=e.clientY
  })
  function end(e){
    if(e.pointerType==='mouse'){
      if(e.type==='pointerup'&&e.buttons===0||e.type==='pointercancel'){
        inputs.key('Mouse0',false);inputs.key('Mouse2',false)
      }else inputs.key('Mouse'+e.button,false)
    }
    release(e.pointerId)
    if(drag?.id===e.pointerId){drag=null;game.view.looking=false}
  }
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(evt,end)
  window.addEventListener('blur',releaseAll)
  document.addEventListener('contextmenu',e=>e.preventDefault())
  function refresh(){
    const hidden=settings.clean||!!game.life?.capture
    const mode=game.life?.capture?'capture':settings.clean?'clean':!settings.touch?'keyboard':game.life?.room?'room':game.life?.cab?.riding?'cab':game.p.swim?'swim':game.p.onFoot?'walk':game.p.kind==='boat'?'boat':'drive'
    const layoutId=mode==='walk'&&game.life?.offshore?'island':mode
    if(previous!==layoutId){
      releaseAll()
      if(game.life?.capture)inputs.clear()
      previous=layoutId
      buttonLayer.innerHTML=(settings.touch&&!hidden)?layout(mode):''
      buttonLayer.dataset.mode=mode
      if(layoutId==='island'){
        buttonLayer.querySelector('.deck.left').insertAdjacentHTML('beforeend',key('KeyT','귀항','thin jump'))
      }
      wrap.hidden=hidden
      lastZones=''
      measure=true
    }
    if(hidden)return
    if(measure){
      measure=false
      const deck=buttonLayer.querySelector('.deck')
      if(layoutId==='island'){
        // On very narrow displays the free space is next to the stick, below the action row.
        const home=deck.querySelector('[data-key=KeyT]')
        home.style.cssText='position:absolute;top:0;left:calc(100% + 7px);width:clamp(40px,12vw,68px)'
        if(home.getBoundingClientRect().right+4>buttonLayer.querySelector('.weaponKeys').getBoundingClientRect().left){
          home.style.cssText='position:absolute;top:calc(100% - var(--key)*1.62);left:calc(var(--key)*1.62 + 5px);width:32px;height:36px'
        }
      }
      const height=deck?Math.max(0,innerHeight-deck.getBoundingClientRect().top):0
      if(height!==hud.state.padHeight){
        hud.state.padHeight=height
        return true
      }
    }
    const {width:w,height:h,scale:s,pad,rx,ry,rr,radio,radioY,taxi,taxiY,promptX,promptY,promptWidth}=hud.geometry
    const prompt=settings.touch&&game.life?.prompt?.()
    const working=!!game.taxi?.current
    const id=[w,h,s,ry,radio,radioY,taxi,taxiY,working,!!game.career.results,prompt?.name,promptX,promptY,promptWidth].join(',')
    if(id===lastZones)return
    lastZones=id
    function set(k,x,y,width,height,active=true){
      const zone=zones.get(k)
      zone.hidden=!active
      zone.style.cssText='left:'+x*s+'px;top:'+y*s+'px;width:'+width*s+'px;height:'+height*s+'px'
    }
    set('Escape',12,8,w<975?188:242,109)
    set('KeyM',rx-rr-10,ry-rr-11,2*rr+20,2*rr+50)
    set('KeyG',w-pad-221,15,209,100,false)
    const slim=w<960
    const base=!slim?h-141:h-(hud.state.padHeight||145)/s-83
    const width=promptWidth??Math.min(slim?w-366:w-48,Math.max(174,(prompt?.name?.length||0)*20+96))
    set('KeyE',(promptX??w/2)-width/2,(promptY??base)-24,width,48,!!prompt&&!!settings.touch)
    if(mode==='drive'||mode==='boat'||mode==='cab'){
      const button=buttonLayer.querySelector('.door')
      const action=prompt?.name&&!['내리기','보트에서 내리기','중도 하차'].includes(prompt.name)
      button.textContent=action?'행동':'내리기'
      button.setAttribute('aria-label',button.textContent)
      button.classList.toggle('mission',!!action)
    }
    set('KeyR',22,(radioY??156)-29,245,58,radio)
    set('KeyJ',taxi-4,taxiY-4,179,54,!!taxi)
    const fare=zones.get('KeyJ')
    const title=working?'영업 종료':'택시 영업'
    fare.setAttribute('aria-label',title)
    fare.classList.toggle('fare',!!taxi&&settings.touch)
    fare.textContent=taxi&&settings.touch?title:''
    set('Enter',w*.5-166,h*.16-12,332,148,!!game.career.results)
  }
  return {refresh,suspend(on){
    releaseAll()
    wrap.hidden=on||settings.clean||!!game.life?.capture
    if(!on)refresh()
  }}
}
