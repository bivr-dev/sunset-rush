import {arm,newMatch,rival,simulate,start} from './physics.js'
import {layout,field,actionAt} from './layout.js'
import {initHockey} from './state.js'
import {drawHockey} from './render.js'

const accept=k=>['Enter','Space','KeyE','KeyJ'].includes(k)
const point=o=>({x:Math.round(o.x),y:Math.round(o.y),vx:Math.round(o.vx),vy:Math.round(o.vy)})

export function createHockey(game,notify){
  const l=game.life,s=game.career.save
  const history=s.hockey??initHockey(s,s)
  const sound=name=>notify({sound:name})
  const current=()=>l.activity?.type==='hockey'?l.activity:null
  let target=null,pointerId,vertical=false,matches=0
  function release(id){
    if(id===undefined||id===pointerId){target=null;pointerId=undefined}
  }
  function stop(){
    if(!current())return
    l.activity=null
    l.onPanel?.(false)
    release()
  }
  function prepare(expert=false){
    release()
    const seed=199611+(s.day||0)*815+history.played*37+matches++*5323
    const a=l.activity=newMatch(seed,expert)
    l.onPanel?.(true)
    return a
  }
  function play(){
    if(l.activity)return
    if(game.traffic.heat||game.taxi.current||game.career.active)return l.say('진행 중인 일을 먼저 마쳐 주세요')
    l.close()
    prepare()
    sound('menu')
  }
  function pay(a){
    if(a.paid)return
    a.paid=true
    a.record=a.score>history.best
    history.played++
    history.best=Math.max(history.best,a.score)
    history.longest=Math.max(history.longest,a.longest)
    a.prize=0
    if(a.won){
      history.streak++
      history.wins++
      if(a.expert)history.expert++
      s.won++
      a.prize=rival(a).reward+10*(a.goals[0]-a.goals[1])
      // The economy persists the complete save with the prize deposit.
      l.money.earn(a.prize,'에어하키 상금',a.expert?2:1)
    }else{
      history.streak=0
      game.career.persist()
    }
    release()
  }
  function pause(){
    const a=current()
    if(!a||a.phase==='intro'||a.phase==='result'||a.paused)return
    a.paused=true
    release()
    sound('menu')
    l.onPanel?.(true)
  }
  function act(action){
    const a=current()
    if(!a)return
    switch(action){
      case 'exit':stop();sound('menu');break
      case 'accept':
        if(a.paused){a.paused=false;sound('menu')}
        else if(a.phase==='result')start(prepare(a.expert))
        else if(a.phase==='intro')start(a)
        break
      case 'pause':pause();break
      case 'power':arm(a,sound);break
      case 'casual':
      case 'expert':
        a.expert=action==='expert'
        sound('menu')
        break
    }
  }
  function key(k){
    const a=current()
    if(!a)return
    if(a.paused){
      if(k==='Escape')act('exit')
      else if(accept(k)||k==='KeyP'||k==='KeyH')act('accept')
      return
    }
    if(a.phase==='intro'||a.phase==='result'){
      if(k==='Escape'||k==='KeyP')act('exit')
      else if(accept(k))act('accept')
      else if(a.phase==='intro'&&['KeyA','KeyW','ArrowLeft','ArrowUp','KeyD','KeyS','ArrowRight','ArrowDown'].includes(k)){
        const expert=['KeyD','KeyS','ArrowRight','ArrowDown'].includes(k)
        act(expert?'expert':'casual')
      }
      return
    }
    if(k==='Escape'||k==='KeyP'||k==='KeyH')act('pause')
    else if(accept(k))act('power')
  }
  function pointer(x,y,w,h,down=true,id){
    const a=current()
    if(!a)return
    const v=layout(w,h),action=actionAt(x,y,v,a)
    if(action==='striker'&&down&&!target){target=field(x,y,v);pointerId=id}
    else act(action)
  }
  function drag(x,y,w,h,id){
    if(target&&id===pointerId)target=field(x,y,layout(w,h))
  }
  function tick(dt,input={}){
    const a=current()
    if(!a)return
    a.clock+=dt
    const {turn=0,gas=0}=input
    simulate(a,dt,{target,x:vertical?gas:turn,y:vertical?turn:-gas},sound)
    if(a.phase==='result'&&!a.paid)pay(a)
  }
  function describe(){
    const a=current()
    if(!a)return
    return {type:a.type,time:+a.time.toFixed(2),phase:a.paused?'pause':a.phase,expert:a.expert,score:a.score,goals:[...a.goals],
      puck:point(a.puck),player:point(a.ply),opponent:point(a.cpu),rally:a.rally,charge:a.charge,armed:a.armed,smashes:a.smashes,prize:a.prize,won:a.won,vertical}
  }
  function draw(c,w,h){
    const a=current()
    if(!a)return
    const v=layout(w,h)
    vertical=v.vertical
    drawHockey(c,a,v,history,l.settings)
  }
  return {play,stop,pause,release,key,pointer,drag,tick,describe,draw}
}
