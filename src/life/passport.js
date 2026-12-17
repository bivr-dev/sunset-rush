import {letters,label,ink,cream,mint,magenta,gold} from '../letter.js'
import {paint,polygon} from '../art.js'
import {glyph,slab,tight} from './pixels.js'
import {stampGoal,stamps,countStamps} from './stamps.js'

const paper='#ffe9be',card='#fae0ae',shadow='#ccb383',dim='#867565'
const shades=['#bc384d','#247677','#5b487e','#1d6288']
const seal=(c,x,y,r,angle,symbol,shade,earned)=>{
  c.save()
  c.translate(Math.round(x),Math.round(y));c.rotate(angle)
  const circle=(d,w,color)=>{
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(0,0,d,0,Math.PI*2);c.stroke()
  }
  if(earned){
    circle(r,3,shade);circle(r-5,1.5,shade)
    for(let i=0;i<20;i++){
      paint(c,shade,-1.15,r-4,2.3,2.4)
      c.rotate(Math.PI/10)
    }
  }else{c.setLineDash([4,5]);circle(r-1,1.8,shadow);c.setLineDash([])}
  glyph(c,symbol,0,0,r*1.16,earned?shade:'#ae9575',earned?'#efae69':'#dcc195',paper)
  c.restore()
}
export function passport(c,game,W,H,add){
  const {life,career}=game,p=life.panel,s=career.save
  const compact=W<820,cols=compact?3:4
  p.cols=cols
  const w=compact?566:948,h=compact?833:642
  const scale=Math.min((W-26)/w,(H-24)/h,compact?1.13:1.18)
  const left=(W-w*scale)/2,top=(H-h*scale)/2
  const hit=(x,y,a,b,i,run=()=>life.panels.choose(i))=>add(left+x*scale,top+y*scale,a*scale,b*scale,run,i)
  const n=countStamps(s),total=stamps.length,earned=s.owned.includes('solar')
  const foot=h-124,selected=p.selected
  paint(c,'#140d28ad',0,0,W,H)
  c.save();c.translate(left,top);c.scale(scale,scale)
  slab(c,5,8,w,h,ink,8)
  slab(c,0,0,w,h,paper,8)
  slab(c,0,0,w,88,'#29334c',8)
  paint(c,'#29334c',0,67,w,20)
  for(let i=0;i<11;i++){
    const x=w-222+i*5
    polygon(c,i<4?magenta:i<7?gold:mint,[[x,0],[x+4,0],[x-30,86],[x-34,86]])
  }
  letters(c,'PORT AZURE   /   96',28,16,1.97,mint,{slant:.14})
  label(c,'리오의 주민 수첩',28,58,31,cream,'left',950)
  letters(c,String(n).padStart(2,'0'),w-164,30,4.6,gold,{slant:.11})
  letters(c,'/12',w-101,40,2.85,cream,{slant:.1})
  label(c,'×',w-28,27,28,cream,'center',900)
  hit(w-58,0,58,63,-1,life.panels.back)
  const note=n===total?'전부 완성!  ·  정비소에서 전용 금색 도색과 무료 수리 가능':earned?'솔라 96을 차고에서 부를 수 있습니다. 12개를 채우면 금색 도색과 수리가 무료!':
    n>=stampGoal?'솔라 96 준비 완료! 오토벨에서 직접 받아 가세요.':'도장 여섯 개를 모으면 오토벨에서 솔라 96을 드립니다.'
  tight(c,note,w/2,113,w-50,20,'#873740','center',900)
  const cw=(w-48)/cols,ch=(foot-144)/(total/cols)
  for(let i=0;i<total;i++){
    const [name,id,,,condition]=stamps[i],ok=condition(s)
    const x=24+(i%cols)*cw,y=136+Math.floor(i/cols)*ch,active=i===selected
    const tone=shades[(i*3+Math.floor(i/4))%4]
    slab(c,x+3,y+3,cw-6,ch-6,active?'#534067':shadow,6)
    slab(c,x+5,y+5,cw-10,ch-10,active?'#ffce53':ok?'#fff2d4':card,4)
    letters(c,String(i+1).padStart(2,'0'),x+15,y+14,1.52,active?ink:ok?tone:dim)
    seal(c,x+cw/2,y+ch*.385,ch*.244,ok?((i*7)%5-2)*.11:0,id,tone,ok)
    tight(c,name,x+cw/2,y+ch*.803,cw-24,20,active?ink:ok?tone:'#766251','center',920)
    hit(x,y,cw,ch,i)
  }
  paint(c,'#ebca97',0,foot,w,49)
  const tip=p.items[selected]?.hint||''
  tight(c,tip,w*.5,foot+24,w-38,20,ink,'center',880)
  const widths=[.34,.32,.34]
  let bx=22
  for(const [i,f] of widths.entries()){
    const index=i+total,active=selected===index,bw=(w-44)*f
    slab(c,bx+3,h-60,bw-6,47,active?'#f79142':i===0?'#af3857':'#29334c',5)
    tight(c,p.items[index].name,bx+bw*.5,h-36,bw-16,19,active?ink:cream,'center',900)
    hit(bx,h-68,bw,62,index)
    bx+=bw
  }
  c.restore()
}
