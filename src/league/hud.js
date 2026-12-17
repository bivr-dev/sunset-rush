import {cream,gold,ink,label,letters,magenta,mint} from '../letter.js'
import {clamp} from '../world.js'

export function timeText(seconds){
  const n=Math.round(seconds*100)
  return Math.floor(n/6000)+':'+String(Math.floor(n/100)%60).padStart(2,'0')+'.'+String(n%100).padStart(2,'0')
}

export function standings(ctx,race,w,h,wanted){
  if(!race)return
  ctx.save()
  const {course,order,elapsed,player}=race
  if(race.countdown>0||elapsed<.72){
    const n=Math.ceil(race.countdown)
    const age=n?n-race.countdown:elapsed
    const size=(w<700?6:10)*(1+.25*Math.exp(-age*11))
    letters(ctx,n||'GO!',w*.5,h*.34,size,n?gold:mint,{align:'center',edge:5,slant:.16})
  }
  if(w>=960&&h>520){
    const x=w-207,y=wanted?165:118
    const left=course.limit-elapsed
    ctx.fillStyle='#180f30e0'
    ctx.fillRect(x,y,174,142)
    ctx.fillStyle=mint
    ctx.fillRect(x,y,174,3)
    letters(ctx,timeText(elapsed),x+11,y+14,2.21,left<15?magenta:cream,{slant:.11})
    label(ctx,Math.ceil(left)+'초',x+162,y+22,13,left<15?magenta:gold,'right',850)
    for(let i=0;i<order.length;i++){
      const r=order[i],you=r===player
      const row=y+39+24*i
      if(you){ctx.fillStyle=mint;ctx.fillRect(x+4,row,166,23)}
      const tint=you?ink:cream
      const gap=Math.round(player.progress-r.progress)
      const split=r.retired?'기권':r.finish?'완주':you?(r.passed+1)+' / '+course.gates.length*course.laps:(gap>0?'+':'')+gap+' m'
      if(!you){
        ctx.fillStyle='#'+r.car.paint.toString(16).padStart(6,'0')
        ctx.fillRect(x+5,row+4,4,16)
      }
      label(ctx,(i+1)+'   '+r.name,x+16,row+12,15,tint)
      label(ctx,split,x+162,row+12,13,you?ink:gold,'right',800)
    }
  }
  if(race.flash>0&&!race.countdown&&w>=960){
    ctx.globalAlpha=clamp(race.flash*3.5)
    label(ctx,race.split,w*.5,h*.252,w<720?14:19,mint,'center',900,3)
  }
  ctx.restore()
}
