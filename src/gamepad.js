import {clamp,PI} from './world.js'

// Standard Gamepad mapping. A radial dead zone preserves half-speed walking.
export function stick(x=0,y=0){
  const size=Math.hypot(x,y)
  if(!Number.isFinite(size)||size<=.17)return [0,0]
  const k=clamp((size-.17)/.83)/size
  return [x*k,y*k]
}
const dirKeys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
const getPads=()=>globalThis.navigator?.getGamepads?.()
const direction=(x,y)=>Math.max(Math.abs(x),Math.abs(y))<.44?-1:
  Math.abs(x)>Math.abs(y)?x<0?0:1:y<0?2:3

export function createPad(game,dispatch,unlock,ending,source=getPads){
  const {life,view}=game
  let last=0,index=null,repeat=0,directionWas=-1,block=0,current=null,used=false
  let previousMenu=false
  function reset(){
    view.padLook=false
    if(index!==null&&used&&life.started&&!life.panel&&!ending.active){
      if(life.activity?.type==='hockey')life.hockey.pause()
      else if(!life.activity&&!life.transition&&!life.capture)life.panels.pause()
    }
    life.padHints=false
    last=block=0;index=null;directionWas=-1;current=null;used=false
  }
  function merge(input){
    if(!current)return input
    for(const k of ['gas','turn','look','pitch'])if(Math.abs(current[k])>Math.abs(input[k]||0))input[k]=current[k]
    for(const k of ['aim','fire','hand','melee','boost','rear'])if(current[k])input[k]=true
    return input
  }
  function poll(dt,keys){
    let pads
    try{pads=source()}catch{reset();return keys}
    let pad
    if(pads){
      for(let i=0;i<pads.length;i++){
        const p=pads[i]
        if(p&&p.connected!==false&&p.mapping==='standard'&&p.buttons?.length>=16&&p.axes?.length>=2){
          if(!pad||p.index===index)pad=p
        }
      }
    }
    if(!pad){if(index!==null)reset();return keys}
    if(index!==null&&pad.index!==index)reset()
    index=pad.index
    const [x,y]=stick(pad.axes[0],pad.axes[1]),[rx,ry]=stick(pad.axes[2],pad.axes[3])
    const val=i=>clamp(pad.buttons[i]?.value||Number(!!pad.buttons[i]?.pressed))
    let mask=0
    for(let j=0;j<16;j++)if(val(j)>(j===6||j===7?.1:.45))mask|=1<<j
    const menu=!!life.panel||ending.active,activity=life.activity
    const photo=menu&&life.panel?.type==='postcards'
    if(previousMenu&&!menu)block=mask&last
    previousMenu=menu
    const pressed=i=>!!(mask&~last&1<<i)
    block&=mask
    const down=i=>!!(mask&~block&1<<i)
    const moving=x||y||rx||ry
    if((mask&~last)||moving)life.padHints=true
    if(!used&&(mask||moving)){used=true;unlock()}
    const foot=game.p.onFoot||!!life.room
    const ax=Number(down(15))-Number(down(14))||x,ay=Number(down(13))-Number(down(12))||y
    const dir=direction(ax,ay)
    const later=repeat<=0
    const nav=dir!==-1&&(dir!==directionWas||later&&menu&&!photo)
    if(nav)repeat=dir===directionWas?.125:.36
    repeat-=dt
    const changed=dir!==directionWas
    directionWas=dir
    view.padLook=false
    let k
    current=null
    if(menu){
      if(photo&&life.postcards.shooting)current={gas:-ay,turn:ax,look:rx||Number(down(7))-Number(down(6))}
      if(pressed(1)||pressed(9))k='Escape'
      else if(pressed(0)||pressed(3))k='Enter'
      else if(photo&&pressed(2))k=life.postcards.shooting?'KeyF':'KeyR'
      else if(photo&&pressed(4))k=life.postcards.shooting?'KeyV':'KeyM'
      else if(photo&&pressed(5))k=life.postcards.shooting?'KeyH':'KeyJ'
      else if(life.panel?.type==='map'&&(pressed(4)||pressed(5)))k=pressed(4)?'Minus':'Equal'
      else if(nav&&(!photo||!life.postcards.shooting))k=dirKeys[dir]
    }else if(activity?.type==='range'){
      const sensitivity=(life.settings.sensitivity||1)*(down(6)?.56:1)
      current={turn:x,gas:-y,aim:down(6),fire:down(7),hand:down(0),
        look:rx*Math.abs(rx)*1.46*sensitivity,pitch:-ry*Math.abs(ry)*1.42*sensitivity}
      if(pressed(1)||pressed(9))k='Escape'
      else if(pressed(0)||pressed(3))k='Enter'
      else if(pressed(2))k='KeyR'
      else if(pressed(4))k='KeyQ'
      else if(pressed(5))k='KeyC'
    }else if(activity){
      current={turn:ax,gas:-ay,hand:down(0)||down(7),fire:down(7)}
      if(pressed(1))k='Escape'
      else if(pressed(9))k='KeyP'
      else if(pressed(0)||pressed(7))k='Space'
      else if(changed&&dir>=0)k=dirKeys[dir]
    }else{
      const canLook=!life.room&&!life.transition&&!life.capture&&!life.cab?.riding
      const aiming=foot&&down(6)
      if(canLook&&(rx||ry)){
        const f=(life.settings.sensitivity||1)*(aiming?(game.career.save.weapon==='silver'?.32:.6):1)
        const dx=rx*Math.abs(rx)*dt*3.4*f
        if(foot)game.p.yaw+=dx
        else view.orbit=clamp((view.orbit||0)+dx,-PI,PI)
        view.tilt=clamp((view.tilt||0)-ry*Math.abs(ry)*dt*1.42*f,-.32,.23)
        view.padLook=true
      }
      const pull=i=>down(i)?clamp((val(i)-.1)/.9):0
      current={turn:x,gas:foot?-y:pull(7)-pull(6),hand:down(1),boost:down(0),aim:aiming,
        fire:foot&&down(7),melee:foot&&down(10),rear:!foot&&down(5)}
      if(pressed(9))k='Escape'
      else if(pressed(3))k='KeyE'
      else if(pressed(1))k='Space'
      else if(pressed(2))k='KeyR'
      else if(pressed(4))k=foot?'KeyQ':'KeyJ'
      else if(pressed(5)&&foot)k='KeyC'
      else if(pressed(8))k='KeyT'
      else if(pressed(10)&&!foot)k='KeyB'
      else if(pressed(11))k='KeyV'
      else if(pressed(12))k='Tab'
      else if(pressed(13))k='Enter'
      else if(pressed(14))k='KeyM'
      else if(pressed(15))k='KeyG'
    }
    last=mask
    const input=merge(keys)
    if(k){
      dispatch(k,input)
      if(!!life.panel!==menu||life.activity!==activity){
        current=null
        return {turn:0,gas:0,look:0}
      }
    }
    return input
  }
  return {poll,merge,get active(){return index!==null&&used}}
}
