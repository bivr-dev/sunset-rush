import {clamp,random} from '../world.js'
import {listPanel,row} from './shop.js'
import {cash} from './state.js'
import {drawMini} from './mini-art.js'

const instructions={
  dj:['미라지 · 믹스테이프','금빛 노트가 중앙 선을 지날 때마다 스페이스나 화면을 누르세요. 16번 중 8번을 맞히면 성공합니다.','턴테이블 돌리기'],
  arcade:['네온 캐니언','A D 또는 화면 양쪽으로 운전하세요. 분홍색 차와 충돌하면 내구도가 깎여요. 금화를 모으고 25초를 버티세요.','동전 넣기 · 무료'],
  fish:['애저만 낚시','찌가 잠기면 스페이스나 화면을 한 번 누르세요. 물고기가 걸리면 눌렀다 놓으며 초록 구간에 장력을 유지하세요.','미끼 던지기']
}
const species=[
  ['은빛 청어',0x89e8ed,68],['줄무늬 농어',0x83dfb7,120],['산호 도미',0xff7775,178],['푸른새치',0x43c4ff,280],['노을 황새치',0xffd143,430]
]
export const beat=i=>2+i*.5
const pulse=k=>['KeyE','Enter','Space','KeyJ'].includes(k)
export function createMinigames(game,notify){
  const l=game.life,s=game.career.save
  const sound=name=>notify({sound:name})
  const r=random(199619+s.fish*311+s.day)
  let hold=false,pad=0
  function stop(){
    l.activity=null
    l.onPanel?.(false)
    release()
  }
  function release(){hold=false;pad=0}
  function start(type){
    l.close()
    release()
    l.onPanel?.(true)
    const a=l.activity={type,time:0,score:0,streak:0,flash:0}
    if(type==='dj')Object.assign(a,{next:0,grade:'',hits:0,best:0,notes:[]})
    if(type==='fish'){
      const rare=clamp(r()*.95+(s.rain?.11:0)+(s.clock>1150?.04:0)+(game.p.x>72?.06:0))
      const i=rare>.986?4:rare>.88?3:rare>.62?2:rare>.28?1:0
      const [name,color,value]=species[i]
      const size=Math.round((.8+r()*1.26)*(i+1)*100)/10
      Object.assign(a,{time:0,phase:'cast',bite:r()*1.8+1.34,tension:.47,reel:0,danger:0,name,color,size,rarity:i,prize:Math.round(value*.86+size*2.3)})
      sound('splash')
    }
    if(type==='arcade')Object.assign(a,{x:0,v:0,next:0,items:[],hp:3,miss:0,hits:0,inv:0,coins:0,lap:25,seed:r()*4})
  }
  function play(type){
    if(game.traffic.heat||game.taxi.current||game.career.active)return l.say('지금은 진행 중인 일에 집중하세요')
    const [title,desc,button]=instructions[type]
    l.open(listPanel(title,desc,[row(button,()=>start(type)),row('다음에 하기',l.close)],'talk'))
  }
  function finish(ok,summary,prize=0){
    const a=l.activity
    stop()
    if(ok){
      s.won++
      if(prize)l.money.earn(prize,a.type==='fish'?'솔라나 직송':a.type==='dj'?'연주 수당':'오락실 상금',1)
      if(a.type==='dj')l.story.decoded()
    }
    game.career.persist()
    sound(ok?'win':'lose')
    const [title]=instructions[a.type]
    const again=row('한 번 더',()=>start(a.type)),back=row('돌아가기',l.close)
    l.open(listPanel(title+'  ·  '+(ok?'성공':'아쉽네요'),summary+(prize?'    +'+cash(prize):''),ok?[back,again]:[again,back],'talk'))
  }
  function tap(){
    const a=l.activity
    if(!a)return
    if(a.type==='fish'){
      if(a.phase==='cast')return finish(false,'미끼가 움직였어요. 찌가 물속으로 들어갈 때까지 기다리세요.')
      if(a.phase==='bite'){a.phase='fight';a.flash=.38;sound('fish')}
      return
    }
    if(a.type!=='dj'||a.next>=16)return
    const offset=a.time-beat(a.next)
    if(offset<-.19){
      if(a.time>1.3){a.streak=0;a.grade='너무 빨라요';a.flash=.24;sound('djMiss')}
      return
    }
    if(offset>.19)return
    const bull=Math.abs(offset)<.077
    a.hits++
    a.streak++
    a.best=Math.max(a.streak,a.best)
    a.score+=(bull?120:70)+15*Math.min(a.streak-1,8)
    a.grade=bull?'완벽해요':'좋아요'
    a.notes[a.next++]=bull?2:1
    a.flash=.32
    sound(bull?'djHat':'checkpoint')
  }
  function key(k){
    if(k==='Escape'||k==='KeyP'){stop();return}
    if(pulse(k))tap()
  }
  function pointer(x,y,w,h){
    if(y<Math.max(72,h*.12)&&x>w-110){stop();return}
    const a=l.activity
    if(!a)return
    if(a.type==='arcade')pad=x>w*.5?1:-1
    else {hold=true;tap()}
  }
  function tick(dt,input){
    const a=l.activity
    a.time+=dt
    a.flash=Math.max(0,a.flash-dt)
    if(a.type==='dj'){
      if(a.next<16&&a.time>beat(a.next)+.19){
        a.notes[a.next++]=-1
        a.streak=0;a.grade='놓쳤어요';a.flash=.3
        sound('djMiss')
      }
      if(a.time>10.1){
        const won=a.hits>=8
        s.rhythm=Math.max(s.rhythm,a.score)
        finish(won,a.hits+' / 16 성공  ·  '+a.score+'점  ·  최고 '+a.best+'연속'+(won?'':'  ·  중앙선에서 8회 이상 누르세요.'),won?40+Math.round(a.score*.06):0)
      }
    }else if(a.type==='fish'){
      if(a.phase==='cast'&&a.time>=a.bite){a.phase='bite';sound('bite')}
      if(a.phase==='bite'&&a.time>a.bite+1.18)return finish(false,'물고기가 미끼만 물고 달아났습니다.')
      if(a.phase==='fight'){
        const down=hold||input.hand||input.fire
        const pull=Math.sin(a.time*3.94)*.125+Math.sin(a.time*6.25)*.107
        a.tension=clamp(a.tension+dt*(down?.72+pull:-.52+pull))
        const high=a.tension>.72,low=a.tension<.27,inZone=!high&&!low
        a.reel=clamp(a.reel+dt*(inZone?1/(2.42+a.rarity*.56):-.055))
        a.danger=clamp(a.danger+dt*(a.tension<.06||a.tension>.94?1.35:-1.1))
        if(a.danger>=1)return finish(false,a.tension>.5?'낚싯줄이 끊어졌습니다. 장력이 높아지면 잠깐 놓으세요.':'줄이 느슨해져 물고기를 놓쳤습니다.')
        if(a.reel>=1){
          s.fish++
          return finish(true,a.name+'  '+a.size+'cm  ·  솔라나 식당에서 바로 매입했습니다.',a.prize)
        }
      }
    }else{
      const steer=pad||input.turn||0
      a.v+=(steer*2.25-a.v)*(1-Math.exp(-dt*12))
      a.x=clamp(a.x+a.v*dt,-.89,.89)
      a.inv=Math.max(0,a.inv-dt)
      const pace=.45+a.time*.015
      if(a.next<=a.time){
        const lane=(Math.floor(r()*3)-1)*.62
        const coin=r()>.67
        a.items.push({x:lane,y:-.08,coin,tint:Math.floor(r()*3)})
        if(!coin&&r()<.61)a.items.push({x:lane===0?(r()>.5?.62:-.62):0,y:-.08,coin:true})
        a.next+=1.07-a.time*.019
      }
      for(const o of a.items){
        o.y+=dt*pace
        if(o.collected||o.y<.715||o.y>.911||Math.abs(o.x-a.x)>(o.coin?.25:.31))continue
        o.collected=true
        if(o.coin){a.score+=125;a.coins++;sound('coin');a.flash=.32}
        else if(a.inv<=0){a.hp--;a.inv=1.12;sound('hit')}
      }
      while(a.items[0]?.y>1.16)a.items.shift()
      if(a.hp<=0||a.time>=a.lap){
        a.score+=Math.floor(a.time*24)
        s.score=Math.max(s.score,a.score)
        return finish(a.hp>0,a.score+'점  ·  동전 '+a.coins+'개  ·  최고 기록 '+s.score+'점',a.hp>0?150+25*a.coins:0)
      }
    }
  }
  function describe(){
    const a=l.activity
    if(!a)return
    return {type:a.type,time:+a.time.toFixed(2),phase:a.phase,score:a.score,hp:a.hp,notes:a.notes,next:a.next,coins:a.coins,tension:a.tension,reel:a.reel}
  }
  return {play,start,stop,key,release,tick,pointer,describe,draw(c,w,h){drawMini(c,l.activity,w,h)}}
}
