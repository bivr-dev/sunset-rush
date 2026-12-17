import {paint} from '../art.js'
import {cream,gold,ink,letters,magenta,mint,label} from '../letter.js'
import {slab,tight} from '../life/pixels.js'
import {clamp} from '../world.js'

function timing(ctx,lock,w,h){
  const width=Math.min(354,w-40),x=(w-width)*.5,y=h*.44-42
  const bar=width-42
  slab(ctx,x,y,width,89,'#170f2be8',5)
  const name=lock.kind==='focus'?'초점 맞추기':'회로 연결'
  label(ctx,name,x+19,y+21,17,gold)
  label(ctx,'E  ·  '+lock.hits+' / '+lock.total,x+width-19,y+21,16,lock.green?mint:cream,'right')
  paint(ctx,ink,x+16,y+40,bar+10,32)
  paint(ctx,'#77546d',x+21,y+45,bar,22)
  paint(ctx,lock.green?'#adffe4':mint,x+21+bar*.322,y+45,bar*.356,22)
  for(let i=1;i<16;i++)paint(ctx,ink,x+20+bar*i/16,y+45,1,i===8?11:5)
  const pointer=x+21+lock.position*bar
  paint(ctx,ink,pointer-5,y+36,10,39)
  paint(ctx,lock.green?gold:cream,pointer-2,y+38,4,35)
}

export function drawCase(ctx,c,w,h){
  ctx.save()
  const stealth=c.quiet?mint:magenta
  if(w>885&&h>475){
    const x=w-267,y=166
    slab(ctx,x,y,235,118,'#140e2ce6',4)
    paint(ctx,stealth,x,y,235,3)
    for(let i=0;i<16;i++)paint(ctx,'#533458',x+8+i*14,y+9,8,5)
    label(ctx,c.alarm?'경보 발령':'잠입 중',x+13,y+33,16,stealth)
    letters(ctx,c.elapsed.toFixed(1)+' S',x+219,y+26,1.95,cream,{align:'right',slant:.11})
    const pressure=c.phase==='escort'?c.danger:c.phase==='project'?c.screenTime/14:c.watch
    const desc=c.phase==='escort'?'증인 위험':c.phase==='project'?'상영 시간':'발각 위험'
    const color=c.phase==='project'?gold:pressure>.67?magenta:pressure>.24?gold:mint
    label(ctx,desc,x+13,y+62,14,cream)
    paint(ctx,'#59425d',x+91,y+56,128,12)
    paint(ctx,color,x+91,y+56,clamp(pressure)*128,12)
    const count=c.guards.filter(n=>n.hp>0).length
    const details=c.phase==='contact'?c.mark.name+' 우산  ·  에디':
      c.phase==='escort'?'에디와 거리 '+Math.round(c.separation)+'m':
      '경비 '+count+'명  ·  '+(c.quiet?'잠입 보너스 유지':'정면 돌파')
    tight(ctx,details,x+13,y+93,208,15,gold,'left',840)
  }
  if(c.phase==='escort'&&c.danger>.25){
    label(ctx,'에디를 지켜 주세요',w*.5,h*.29,19,magenta,'center',900,4)
    paint(ctx,ink,w*.5-89,h*.29+13,178,11)
    paint(ctx,magenta,w*.5-87,h*.29+15,174*c.danger,7)
  }
  if(c.lock)timing(ctx,c.lock,w,h)
  ctx.restore()
}
