import {signoffFrame} from './signoff.js'
import {letters,label,cream,gold,mint,ink} from './letter.js'
import {paint} from './art.js'
import {clamp} from './world.js'
import logo from './mark.svg'

const lines=[
  [1.1,4.6,'DJ NOVA','이젠 아무도 안 듣겠지?'],
  [5.1,8.3,'RIO','여기 한 명 남았는데.'],
  [9,12.4,'DJ NOVA','그럼 마지막 한 곡은…'],
  [13,16.8,'DJ NOVA','첫날부터 들어 준 너한테.']
]

export function createEnding(settings,onChange){
  const canvas=document.getElementById('hud'),c=canvas.getContext('2d')
  const btn=document.getElementById('roll')
  const mark=new Image()
  mark.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(logo)
  let active=false,time=0
  function start(){
    time=0
    active=true
    btn.hidden=false
    onChange(true)
    document.getElementById('announce').textContent='애저 FM의 마지막 밤. 여섯 임무를 모두 마쳤습니다. Enter를 누르면 다시 달립니다.'
  }
  function stop(){
    if(!active)return
    active=false
    btn.hidden=true
    onChange(false)
  }
  btn.addEventListener('click',stop)
  function draw(){
    const w=canvas.width,h=canvas.height,scale=Math.min(w/1440,h/810)
    const left=(w-1440*scale)*.5,top=(h-810*scale)*.5
    const portrait=innerWidth/innerHeight<1.02
    const size=portrait?1.52:1
    c.save()
    c.setTransform(1,0,0,1,0,0)
    c.fillStyle='#080e27'
    c.fillRect(0,0,w,h)
    c.imageSmoothingEnabled=false
    c.setTransform(scale,0,0,scale,left,top)
    c.drawImage(signoffFrame(time),0,0,1440,810)
    if(!settings.clean){
      const x=55,y=portrait?-242:55
      c.save()
      c.translate(x,y)
      c.scale(size,size)
      if(time<17.5){
        letters(c,'PORT AZURE    1996',0,0,2.8,mint,{edge:2.5,slant:.12})
        const line=lines.find(([a,b])=>time>=a&&time<b)
        if(line){
          const [a,b,who,text]=line
          c.globalAlpha=clamp(Math.min((time-a)*3.2,(b-time)*3))
          letters(c,who,0,69,3.1,who==='RIO'?mint:'#ff89a4',{edge:3,bold:.24,slant:.11})
          label(c,text,0,129,35,cream,'left',800,6)
        }
      }else{
        c.globalAlpha=clamp((time-17.5)*1.1)
        if(mark.complete&&mark.naturalWidth)c.drawImage(mark,-13,-20,372,181)
        letters(c,'AZURE FM   96.4',0,162,3,mint,{edge:2.5,slant:.12})
        label(c,'여섯 임무 모두 완료',0,218,31,cream,'left',800,5)
      }
      c.restore()
      if(time>.6){
        c.save()
        c.translate(56,portrait?900:724)
        c.scale(size,size)
        c.globalAlpha=clamp((time-.6)*2)
        paint(c,ink,-3,-3,315,57)
        paint(c,gold,0,0,309,51)
        label(c,settings.touch?'눌러서 계속 달리기':'Enter    계속 달리기',155,26,25,ink,'center',900)
        c.restore()
      }
    }
    if(time<.68){
      c.globalAlpha=1-clamp(time/.68)
      paint(c,'#080e27',0,0,1440,810)
    }
    c.restore()
  }
  return {start,stop,draw,tick(dt){time+=dt},get active(){return active},get time(){return time}}
}
