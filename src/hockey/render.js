import {paint,polygon} from '../art.js'
import {letters,label,cream,gold} from '../letter.js'
import {slab,glyph} from '../life/pixels.js'
import {portrait} from '../people/portraits.js'
import {clamp,TAU} from '../world.js'
import {width as H,half as C,mid as M,handle,disk,win,rivals,rival} from './physics.js'
import {cabinet,skyline,badge,mascot,cyan,rose,base,ice,sub,disc,ring,segment,bloom} from './cabinet.js'

const center={align:'center'}
const text=(c,str,x,y,size,col=cream,outline=0)=>label(c,str,x,y,size,col,'center',900,outline)
const title=(c,str,x,y,size,col,shadow=base)=>{
  const options={align:'center',slant:.23,bold:.26}
  letters(c,str,x-2,y+size*.71,size,shadow,{...options,edge:3})
  letters(c,str,x,y,size,col,{...options,edge:1.6})
}
function panel(c,x,y,w,h,col,bg=base){
  slab(c,x-2,y-2,w+4,h+6,'#09081a',8)
  slab(c,x,y,w,h,col,7)
  slab(c,x+2.5,y+2.5,w-5,h-5,bg,5)
}
function button(c,str,x,y,w,col,sz=21){
  slab(c,x,y+6,w,52,col===gold?'#aa4e38':'#48377d',5)
  slab(c,x,y,w,52,col,5)
  paint(c,'#ffffff66',x+5,y+1,w-10,3)
  text(c,str,x+w/2,y+27,sz,col===gold||col===cyan?base:cream)
}
function striker(c,o,player,a,vertical){
  const fill=player?cyan:rose,light=player?'#a0fffe':'#ffb488'
  const mid=player?'#14b4c3':'#d22065',shade=player?'#164574':'#622053'
  const r=handle,t=a.clock
  c.save()
  c.translate(o.x,o.y)
  if(vertical)c.rotate(Math.PI/2)
  if(player&&(a.charge===3||a.hot>0)){
    const full=a.armed||a.hot>0,n=full?5:3
    bloom(c,0,0,90,90,full?'#ffe03797':'#ffc02349')
    for(let i=0;i<n;i++){
      const f=i*TAU/n+t*(full?4:1.7)
      ring(c,0,0,r+9+Math.sin(t*8)*1.7,gold,full?5:3,f,f+TAU/(n+2))
    }
  }
  bloom(c,0,2,79,79,fill+'62')
  disc(c,3,7,r+2,'#060c2f8c')
  disc(c,0,2,r+2,base)
  disc(c,0,3,r,shade)
  disc(c,0,0,r,fill)
  disc(c,0,-3,r-2,mid)
  disc(c,0,-6,r-5,fill)
  ring(c,0,-6,r-6,light,3,Math.PI*1.04,Math.PI*1.8)
  ring(c,0,-6,r-9,mid,2)
  disc(c,2,-3,r-13,shade)
  disc(c,0,-8,r-14,mid)
  disc(c,0,-13,r-16,light)
  disc(c,1,-12,r-18,fill)
  ring(c,0,-13,r-20,ice,2,Math.PI,Math.PI*1.5)
  glyph(c,'star',0,-12,18,player?'#096991':'#982547',player?'#21c2c7':'#db256d',mid)
  c.restore()
}
function drawPuck(c,a){
  const p=a.puck,trail=a.trail,heat=a.hot>0
  if(a.phase==='goal')return
  for(let i=0;i<trail.length-1;i++){
    const u=i/trail.length,t=trail[i],next=trail[i+1]
    c.globalAlpha=u*.74
    segment(c,heat?'#ff6539':'#ffbf48',disk*1.8*u,t.x,t.y,next.x,next.y)
    disc(c,next.x,next.y,disk*u,heat?'#ffc232':'#ffee90')
  }
  c.globalAlpha=1
  c.save()
  c.translate(p.x,p.y)
  bloom(c,0,0,heat?75:50,heat?75:50,heat?'#ff5312f2':'#ffcb48ce')
  disc(c,0,3,disk+1,base)
  disc(c,0,1,disk,'#d65119')
  disc(c,0,-2,disk,gold)
  ring(c,0,-2,disk-1,'#fff7b5',3)
  disc(c,0,-2,disk-6,'#fff3a3')
  ring(c,0,-2,disk-7,'#d37315',2.2)
  c.translate(0,-2)
  c.rotate(a.spin*.13+a.time*2)
  polygon(c,'#e48825',[[0,-7],[2,-2],[7,0],[2,2],[0,7],[-2,2],[-7,0],[-2,-2]])
  c.restore()
}
function particles(c,a){
  for(const b of a.bursts){
    const large=b.kind==='win'||b.kind==='miss'
    const u=clamp(b.age/(large?.72:.32))
    if(u>=1)continue
    const col=b.kind==='ply'||b.kind==='win'?cyan:b.kind==='cpu'||b.kind==='miss'?rose:gold
    c.globalAlpha=1-u
    ring(c,b.x,b.y,18+u*(large?190:48),col,3*(1-u)+1)
    for(let i=0;i<(large?58:13);i++){
      const ang=2.4*i+b.x*.006
      const r=14+u*(large?166:43)*(1+Math.sin(i*48)*.45)
      const x=b.x+Math.cos(ang)*r,y=b.y+Math.sin(ang)*r
      paint(c,i%3?col:cream,x,y,large?9:4,large?6:4)
    }
  }
  c.globalAlpha=1
}
function lamps(c,a){
  for(const side of [-1,1]){
    const color=side<0?cyan:rose
    for(let i=0;i<4;i++){
      const j=(Math.floor(a.clock*7)+i)%5
      if(j<3&&a.phase!=='goal')continue
      const x=C+side*(67+i*99)
      for(const y of [-17,H+17]){
        paint(c,j===4?ice:color,x-38,y-2,78,4)
        bloom(c,x,y,78,24,color+'6d')
      }
    }
  }
}
function board(c,a,v,shake){
  const wobble=shake!==false&&!a.paused?a.shake:0
  c.save()
  c.translate(v.cx+wobble*Math.sin(111*a.time),v.cy+wobble*Math.cos(172*a.time))
  c.scale(v.s,v.s)
  if(v.vertical)c.rotate(-Math.PI/2)
  c.translate(-C,-M)
  c.drawImage(cabinet(),-40,-40)
  badge(c,v.vertical)
  lamps(c,a)
  striker(c,a.ply,true,a,v.vertical)
  striker(c,a.cpu,false,a,v.vertical)
  drawPuck(c,a)
  particles(c,a)
  c.restore()
}
function header(c,a,v){
  const tiny=v.vertical
  c.save()
  c.translate(v.cx,v.top)
  c.scale(v.u,v.u)
  const spread=tiny?225:306
  for(const side of [-1,1]){
    const left=side<0,col=left?cyan:rose
    const x=spread*side
    const points=a.goals[left?0:1]
    const avatar=left?portrait('rio'):mascot(a.expert)
    panel(c,x-31,-30,62,61,col,left?'#144666':'#59204e')
    c.drawImage(avatar,x-27,-27,54,54)
    const offset=side*(spread-(tiny?79:112))
    text(c,left?'리오':rival(a).name,offset,-11,21,col,3)
    for(let k=0;k<win;k++){
      const on=k<points
      slab(c,offset-36+k*15,10,12,10,on?col:'#493861',2)
    }
    const n=side*(tiny?68:103)
    title(c,points,n,-23,tiny?5.7:6.6,col,left?'#166074':'#a41559')
  }
  text(c,'5점 선취',0,-11,tiny?16:18,cream,3)
  text(c,rival(a).mode,0,12,16,sub,3)
  if(!tiny){
    title(c,'WAVE',-426,-27,3.31,cyan,'#5842ad')
    title(c,'PUCK 96',-421,3,3.28,rose,'#5b2e95')
    text(c,'이번 경기',420,-15,16,sub,3)
    letters(c,String(a.score).padStart(5,'0'),420,-1,3.25,gold,{...center,slant:.13,edge:2})
  }
  c.restore()
}
function footer(c,a,v,touch){
  const tiny=v.vertical
  c.save()
  c.translate(v.cx,v.bottom)
  c.scale(v.u,v.u)
  const px=tiny?-274:-493,bw=tiny?99:147
  panel(c,px,-23,bw,46,'#8c7abb','#241e49')
  text(c,tiny||touch?'일시정지':'ESC  도움말',px+bw/2,1,18)
  const note=a.message>0?a.event:tiny?String(a.score).padStart(5,'0')+' 점':a.rally>1?a.rally+'회 랠리':'5점 선취'
  if(!tiny)text(c,touch?'청록색 채를 끌어 움직이세요':'WASD · 방향키 · 드래그',-180,1,20,ice,4)
  text(c,note,tiny?-56:89,1,21,a.message>0?gold:cyan,4)
  const full=a.charge===3
  const tint=full?gold:'#9a83e3'
  const x=tiny?75:224,w=tiny?199:268
  panel(c,x,-24,w,48,tint,full?a.armed?'#ff9853':'#f8cf52':'#231e4a')
  for(let i=0;i<3;i++){
    const p=x+14+i*16
    polygon(c,a.charge>i?(full?base:gold):'#544584',[[p,11],[p+6,-11],[p+18,-11],[p+12,11]])
  }
  const textX=x+w/2+29
  text(c,a.armed?'다음 타격 강화':tiny||touch?'스매시':'SPACE  스매시',textX,1,tiny?18:20,full?base:ice)
  c.restore()
}
function pop(c,a,v){
  c.save()
  c.translate(v.cx,v.cy)
  c.scale(v.u,v.u)
  if(a.phase==='ready'){
    const val=clamp(Math.ceil(a.wait/.5),1,3)
    title(c,val,0,-85,8.2,gold,'#b23e35')
    if(a.goals[0]+a.goals[1]===0){
      const x=v.vertical?0:-278,y=v.vertical?222:74
      text(c,v.vertical?'아래쪽 골대를 지키세요':'왼쪽 골대를 지키세요',x,y,23,cyan,5)
    }
  }
  if(a.phase==='goal'){
    const mine=a.lastGoal===0
    const tint=mine?cyan:rose
    const k=1+.12*Math.sin(clamp((1.12-a.wait)*5)*Math.PI)
    c.scale(k,k)
    polygon(c,base,[[-184,-65],[216,-65],[180,57],[-220,57]])
    segment(c,tint,5,-186,-63,217,-63)
    segment(c,tint,5,-219,55,182,55)
    title(c,mine?'GOAL!':'OH NO!',0,-46,7.9,tint,mine?'#14678b':'#a01655')
    text(c,mine?a.lastSmash?'스매시 득점!':a.lastBank?'벽을 맞힌 뱅크 슛!':'리오 득점!':rival(a).name+' 득점',0,31,21)
  }
  c.restore()
}
function rivalsRow(c,a){
  for(const [expert,x] of [[false,-266],[true,6]]){
    const d=expert?rivals.expert:rivals.casual
    const selected=expert===a.expert,col=selected?gold:'#615584'
    panel(c,x,-72,260,84,col,selected?'#463055':'#251b46')
    c.drawImage(mascot(expert),x+13,-63,68,68)
    text(c,d.name+'  ·  '+d.mode,x+164,-44,21,selected?gold:cream)
    text(c,'승리  $'+(d.reward+10)+' ~ '+(d.reward+50),x+164,-15,17,selected?cream:sub)
    if(selected)polygon(c,gold,[[x+4,-68],[x+23,-68],[x+4,-49]])
  }
}
function help(c,a,v,h,touch){
  const controls=touch?'손가락으로 드래그':'WASD · 방향키 · 드래그'
  if(a.paused){
    title(c,'TIME OUT',0,-180,6.2,cyan,'#4c4394')
    text(c,'경기를 멈췄어요',0,-110,22,cream)
    text(c,'채 가장자리로 퍽을 치면 옆으로 튕겨요.',0,-53,20,ice)
    text(c,'벽을 맞혀 넣으면 뱅크 슛 보너스 80점!',0,-18,20,gold)
  }else{
    title(c,'WAVE PUCK 96',0,-190,5.47,cyan,'#633687')
    text(c,'카프리 에어하키   /   '+(touch?'상대를 선택하세요':'←   상대 선택   →'),0,-109,21)
    rivalsRow(c,a)
  }
  const side=v.vertical?'아래':'왼쪽'
  text(c,side+' 청록색 채로 골대를 지키고 5점을 먼저 따세요.',0,43,20,cyan)
  text(c,'채 이동    '+controls,0,78,20)
  text(c,'3번 받아치고 '+(touch?'스매시 버튼을 누르면':'SPACE를 누르면')+' 다음 타격이 강해져요.',0,113,19,gold)
  if(!a.paused&&h.played)text(c,'최고 '+h.best.toLocaleString('en-US')+'점    '+h.played+'전 '+h.wins+'승   ·   최장 '+h.longest+'회 랠리',0,-244,17,cream,4)
}
function result(c,a,h){
  const row=(k,y,value,col=ice)=>{
    label(c,k,-212,y,21,sub)
    label(c,value,212,y,22,col,'right',920)
  }
  const color=a.won?cyan:rose
  title(c,a.won?'VICTORY!':'GAME OVER',0,-192,6,color,'#922366')
  text(c,'리오    '+a.goals[0]+'   :   '+a.goals[1]+'    '+rival(a).name,0,-109,24)
  paint(c,'#514275',-211,-78,422,2)
  row(a.record?'개인 신기록!':'이번 경기',-50,a.score.toLocaleString('en-US')+' 점',gold)
  row('최장 랠리',-13,a.longest+' 회')
  row('뱅크 슛  /  스매시',24,a.banked+' 골  /  '+a.smashes+' 회')
  row('누적 전적',61,h.played+'전 '+h.wins+'승'+(h.streak?'   '+h.streak+'연승':''))
  text(c,a.won?'상금  +$'+a.prize+'    평판  +'+(a.expert?2:1):'최고 기록  '+h.best.toLocaleString('en-US')+'점',0,112,24,a.won?gold:sub)
}
function dialog(c,a,v,history,touch){
  c.save()
  paint(c,'#07081a8c',0,0,v.w,v.h)
  c.translate(v.cx,v.cy)
  c.scale(v.dialog,v.dialog)
  panel(c,-293,-224,586,453,'#9881ef','#191233')
  for(const side of [-1,1]){
    const x=side<0?-289:0,col=side<0?cyan:rose
    paint(c,col,x,-222,288,5)
    for(let i=0;i<5;i++)paint(c,col,side*279-2,-54+i*14,4,7)
  }
  if(a.phase==='result')result(c,a,history)
  else help(c,a,v,history,touch)
  button(c,touch?'나가기':'ESC  나가기',-266,149,160,'#534478',19)
  const action=a.paused?'계속하기':a.phase==='result'?'재대결':'경기 시작'
  button(c,(touch?'':'ENTER   ')+action,-92,149,358,gold,22)
  c.restore()
}
export function drawHockey(c,a,v,history,settings={}){
  c.save()
  c.imageSmoothingEnabled=false
  c.drawImage(skyline(),0,0,v.w,v.h)
  board(c,a,v,settings.shake)
  if(a.paused||a.phase==='intro'||a.phase==='result')dialog(c,a,v,history,settings.touch)
  else{
    header(c,a,v)
    footer(c,a,v,settings.touch)
    pop(c,a,v)
  }
  c.restore()
}
