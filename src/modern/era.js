export const coastStart=Object.freeze({x:-10.69,z:117.65,yaw:-.032,driving:true})
export function coastProfile(){
  return {version:2,owned:['sedan','comet'],kind:'comet',paint:0xff343f,position:{...coastStart},
    balance:140,clock:1055,storyOn:false,opened:true}
}

export function prepareDrive(query,lib,settings){
  if(!query.has('drive')){
    settings.coastEntry=()=>{
      const dest=new URL(location.href)
      dest.searchParams.set('drive','1')
      for(const key of ['modern','future','retro'])dest.searchParams.delete(key)
      dest.searchParams.set(settings.modern?'future':'retro','1')
      location.href=dest.href
    }
    return
  }
  settings.coastDrive=true
  settings.coastExit=()=>{
    const dest=new URL(location.href)
    for(const key of ['drive','take','modern','future','retro','quality','split','merge'])dest.searchParams.delete(key)
    location.href=dest.href
  }
  if(!lib.data||query.has('take')&&!lib.resume)lib.data=coastProfile()
  lib.resume=true
}

export function createEraSwitch({settings,life,unlock,resize,blocked,split,onLock}){
  const button=document.getElementById('era')
  const frameButton=document.getElementById('frameLock')
  const comparison=document.getElementById('comparison')
  const seam=document.getElementById('seam')
  let disabled=false,dirty=false,ratio=.5,drag
  settings.splitVisible=false
  settings.frameLocked=false
  function outdoor(){
    return !disabled&&life.started&&!life.room&&!life.range.active&&!life.transition&&!life.panel&&!life.activity&&!life.capture&&!life.postcards?.shooting&&!blocked()
  }
  function divide(value){
    ratio=Math.max(.02,Math.min(.98,value))
    seam.style.left=ratio*100+'%'
    seam.setAttribute('aria-valuenow',Math.round(ratio*100))
  }
  seam.addEventListener('pointerdown',e=>{
    drag=e.pointerId
    seam.setPointerCapture(drag)
    e.stopPropagation()
    unlock()
  })
  seam.addEventListener('pointermove',e=>{
    if(drag===e.pointerId)divide(e.clientX/innerWidth)
  })
  seam.addEventListener('lostpointercapture',()=>{drag=null;seam.blur()})
  seam.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault()
    e.stopPropagation()
    divide(ratio+(e.key==='ArrowLeft'?-.05:.05))
  })
  function hold(){
    if(!settings.frameLocked&&!outdoor())return
    settings.frameLocked=!settings.frameLocked
    frameButton.textContent=settings.frameLocked?'▶　계속하기':'Ⅱ　구도 고정'
    frameButton.setAttribute('aria-pressed',String(settings.frameLocked))
    frameButton.setAttribute('aria-label',settings.frameLocked?'플레이 재개':'촬영용 구도 고정')
    onLock(settings.frameLocked)
  }
  frameButton.addEventListener('click',()=>{
    unlock()
    frameButton.blur()
    hold()
  })
  function compare(){
    if(!outdoor())return
    split=!split
  }
  comparison.addEventListener('click',()=>{
    unlock()
    comparison.blur()
    compare()
  })
  function adjust(dt,step){
    if(step&&split&&outdoor())divide(ratio+step*dt*.52)
  }
  function update(){
    seam.hidden=!settings.splitVisible||life.clean
    const cover=!life.started&&life.panel?.type==='title'
    button.parentElement.toggleAttribute('data-intro',cover)
    button.hidden=disabled||blocked()||!cover&&(!life.started||life.clean||life.panel!==null||!!life.transition||!!life.activity&&life.activity.type!=='range')
    comparison.hidden=button.hidden||!outdoor()
    frameButton.hidden=comparison.hidden||(!settings.splitVisible&&!settings.frameLocked)
  }
  function reflect(){
    const name=settings.modern?'2096':'1996'
    button.dataset.era=name
    document.getElementById('controls').dataset.era=name
    button.setAttribute('aria-label','그래픽 전환 · 현재 '+name+' · 마침표 또는 F2')
  }
  function toggle(){
    if(disabled||blocked())return
    split=false
    settings.modern=!settings.modern
    // Resizing clears the drawing buffer. Defer it to the first draw of the
    // new era so an input arriving between frames cannot present a blank view.
    dirty=true
    reflect()
    if(life.panel?.type==='options'){
      const item=life.panel.items.find(choice=>choice.graphics)
      if(item)item.right=settings.modern?'2096 · 미래':'1996 · 레트로'
    }
    life.prefs?.()
  }
  settings.toggleEra=toggle
  button.addEventListener('click',()=>{
    unlock()
    button.blur()
    toggle()
  })
  reflect()
  return {toggle,update,compare,adjust,hold,get ratio(){return ratio},beginFrame(){
    if(settings.frameLocked&&!outdoor())hold()
    const visible=!!split&&outdoor()
    settings.splitRatio=ratio
    if(visible!==settings.splitVisible){
      settings.splitVisible=visible
      button.dataset.split=visible?'on':'off'
      comparison.setAttribute('aria-pressed',String(visible))
      dirty=true
    }
    if(dirty){resize();dirty=false}
  },disable(){
    disabled=true
    split=settings.splitVisible=false
    settings.modern=false
    delete settings.toggleEra
    resize()
    reflect()
    frameButton.hidden=comparison.hidden=button.hidden=true
  }}
}
