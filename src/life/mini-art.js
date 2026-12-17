import {ink,cream,mint,magenta,gold,label,letters} from '../letter.js'
import {paint,polygon} from '../art.js'
import {clamp} from '../world.js'
import {dot} from '../atlas.js'
import {glyph,panelDark,violet,slab,trim,vinyl,tight,blue} from './pixels.js'

const coral='#ff796c'
function segment(c,x,y,w,h,n,col){
  slab(c,x-3,y-3,w+6,h+6,ink,3)
  paint(c,'#685777',x,y,w,h)
  if(n>0)paint(c,col,x,y,w*n,h)
}
function dj(c,a){
  const time=a.time,phase=time*2%1
  const bass=Math.max(0,1-phase*3)
  const shade=c.createLinearGradient(0,78,0,453)
  shade.addColorStop(0,'#281338');shade.addColorStop(.64,'#8c397d');shade.addColorStop(1,'#2a1e53')
  paint(c,shade,13,75,734,372)
  for(let j=0;j<2;j++){
    const x=j?584:176
    vinyl(c,x,216,j?-time:time,106+8*bass)
    dot(c,x,216,17,j?mint:gold,ink,5)
    c.save()
    c.translate(x+(j?89:-89),121);c.rotate((j?1:-1)*(.46+.1*Math.cos(time)))
    paint(c,ink,-9,-8,20,125);paint(c,cream,-5,-6,12,121)
    paint(c,magenta,-10,99,22,24)
    c.restore()
  }
  for(let i=0;i<9;i++){
    const h=4+Math.round(6*(1+Math.sin(time*7+i*2.41))*.5+bass*3)
    for(let v=0;v<h;v++)paint(c,v>8?magenta:v>6?gold:mint,317+i*14,270-v*9,10,6)
  }
  if(a.flash>0||time<1.9){
    const text=time<1.9?String(4-Math.floor(time*2)):a.grade
    label(c,text,380,132,31,a.grade==='놓쳤어요'?coral:gold,'center',950,5)
  }
  letters(c,'X'+a.streak,381,164,3.3,cream,{align:'center',slant:.14,edge:2})
  paint(c,ink,32,301,696,79)
  for(let j=-5;j<=5;j++)paint(c,violet,380+74*j,305,1,69)
  paint(c,'#e9cb6b66',354,304,52,73)
  for(let i=0;i<16;i++){
    const dt=2+i*.5-time,x=380+dt*235
    if(x<57||x>703)continue
    const hit=a.notes[i]
    const col=hit<0?'#775580':hit?mint:gold
    dot(c,x,340,20,col,ink,3);dot(c,x,340,8,ink,cream,2)
  }
  paint(c,cream,378,290,4,102)
  polygon(c,magenta,[[366,290],[394,290],[380,304]])
  polygon(c,magenta,[[366,391],[394,391],[380,377]])
  for(let i=0;i<16;i++)paint(c,a.notes[i]>0?mint:a.notes[i]<0?coral:'#784477',119+i*33,407,26,12)
  label(c,'노트가 중앙에 닿을 때 스페이스 또는 터치',380,481,21,cream,'center')
  letters(c,String(a.score).padStart(5,'0'),717,27,3.18,gold,{align:'right',slant:.12})
  label(c,a.hits+' / 16',503,40,21,mint,'right')
}
function fish(c,a){
  const t=a.time,on=a.phase==='fight',bite=a.phase==='bite'
  paint(c,'#633571',13,75,734,372)
  for(let i=0;i<13;i++)paint(c,i>7?'#ffab78':i>3?'#f57c85':'#b95799',13,100+8*i,734,8)
  dot(c,539,158,40,'#ffec86')
  for(let i=0;i<40;i++){
    const h=8+i*117%36,x=i*17+24
    paint(c,'#3c2958',x,204-h,16,h)
    if(i%3)paint(c,'#ffc76b',x+2,208-h,5,3)
  }
  const water=c.createLinearGradient(0,197,0,447)
  water.addColorStop(0,'#38bec8');water.addColorStop(1,'#182857')
  paint(c,water,13,197,734,250)
  for(let i=0;i<143;i++){
    const x=27+(i*719.31+t*2.6)%679,y=202+i*43%231
    paint(c,i%2?'#8dfff44a':'#172f694a',x+Math.sin(t+i)*5,y,4+i*17%35,2+i%2)
  }
  const bob=on?18:Math.sin(t*5.3)*4+(bite?21:0),x=on?387+Math.sin(t*3.7)*115:365
  const y=260+bob
  c.beginPath();c.moveTo(68,88);c.quadraticCurveTo(x-175,108,x,y)
  c.strokeStyle=cream;c.lineWidth=2;c.stroke()
  c.strokeStyle=ink;c.lineWidth=13;c.beginPath();c.moveTo(24,204);c.lineTo(68,88);c.stroke()
  c.strokeStyle=gold;c.lineWidth=7;c.stroke()
  dot(c,x,y,14,magenta,ink,3)
  paint(c,cream,x-13,y-4,26,8)
  paint(c,ink,x-2,y-28,5,16)
  if(on){
    glyph(c,'fish',x+40,y+39,84,ink,'#'+a.color.toString(16).padStart(6,'0'),cream,true)
    segment(c,105,383,550,21,a.tension,a.tension<.27||a.tension>.72?coral:mint)
    paint(c,'#75ffc480',105+550*.27,379,550*.45,29)
    paint(c,cream,101+550*a.tension,375,8,37)
    segment(c,153,428,454,8,a.reel,gold)
    label(c,'줄',67,394,18,cream,'center',900,4)
    label(c,Math.round(a.reel*100)+'%',690,396,18,gold,'center',900,4)
    if(a.danger>0)label(c,a.tension>.7?'줄을 푸세요':'당기세요',380,131,26,coral,'center',950,5)
  }else{
    glyph(c,'fish',190+t*62,355+Math.sin(t*3)*10,67,'#276390','#367e9c','#425880')
    if(bite)label(c,'지금!',x,y-77,38,gold,'center',950,7)
  }
  label(c,on?'누르고 떼며 초록 구간에 유지':bite?'스페이스나 화면을 누르세요':'찌가 잠길 때까지 잠시 기다리세요',380,483,21,on?mint:bite?gold:cream,'center')
  letters(c,'FISHING',717,30,2.77,mint,{align:'right',slant:.17})
}
function racecar(c,x,y,color,tilt=0){
  c.save()
  c.translate(x,y)
  c.rotate(tilt)
  paint(c,ink,-24,-26,48,53)
  slab(c,-21,-33,42,66,ink,7);slab(c,-18,-30,36,60,color,6)
  paint(c,'#281540',-15,-14,30,14)
  paint(c,'#5cc9df',-11,-11,22,5)
  paint(c,'#412b53',-12,13,24,9)
  paint(c,cream,-13,-28,8,5);paint(c,cream,5,-28,8,5)
  paint(c,magenta,-15,25,10,4);paint(c,magenta,5,25,10,4)
  paint(c,'#ffcbc1',-18,-19,3,34)
  c.restore()
}
function arcade(c,a){
  const t=a.time,travel=(t*.45+t*t*.0075)*368
  c.save()
  c.beginPath();c.rect(13,75,734,372);c.clip()
  paint(c,'#392657',13,75,734,372)
  for(let i=-1;i<14;i++){
    const y=75+i*32+travel%32
    paint(c,'#533c75',12,y,736,3)
  }
  for(let j=0;j<2;j++){
    const x=j?553:180
    paint(c,ink,x-9,75,36,372);paint(c,magenta,x,75,24,372)
    for(let i=-1;i<7;i++)paint(c,cream,x,75+i*68+travel%68,24,34)
  }
  paint(c,'#252342',203,75,351,372)
  for(const x of [321,437])for(let i=-1;i<7;i++)paint(c,'#bfb2de',x,75+i*60+travel%60,4,30)
  for(const o of a.items){
    if(o.collected)continue
    const x=380+o.x*175,y=75+o.y*368
    if(o.coin){
      dot(c,x,y,16,gold,ink,4)
      letters(c,'$',x,y-8,2.06,ink,{align:'center'})
    }else racecar(c,x,y,[magenta,coral,'#a669ff'][o.tint])
  }
  if(a.inv<=0||Math.floor(12*a.inv)%2)racecar(c,380+a.x*175,375,mint,a.v*.08)
  for(let i=0;i<a.hp;i++)glyph(c,'hp',57+40*i,112,28,cream,magenta,magenta,true)
  for(let i=0;i<2;i++){
    const x=i?664:94,d=i?1:-1
    dot(c,x,282,47,ink,'#795195',4)
    polygon(c,gold,[[x-16*d,257],[x+21*d,282],[x-16*d,307]])
    letters(c,i?'D':'A',x,351,3.3,cream,{align:'center'})
  }
  if(a.flash>0)letters(c,'+125',647,162,2.55,gold,{edge:3,align:'center'})
  c.restore()
  label(c,'남은 시간  '+Math.ceil(a.lap-a.time)+'초',520,39,19,mint,'right')
  letters(c,String(Math.floor(t*24)+a.score).padStart(5,'0'),717,27,3.18,gold,{align:'right',slant:.12})
  label(c,'A D  또는 화면 양쪽으로 운전해 금화를 모으세요',380,482,20,cream,'center')
}
export function drawMini(c,a,w,h){
  const k=Math.min((w-38)/760,(h-82)/517,1.4)
  paint(c,'#10072386',0,0,w,h)
  c.save()
  c.translate(w*.5-380*k,h*.5-254*k)
  c.scale(k,k)
  trim(c,0,0,760,517,a.type==='fish'?mint:magenta)
  const name=a.type==='fish'?'애저만 낚시':a.type==='dj'?'미라지 믹스':'네온 캐니언'
  label(c,name,38,40,28,cream,'left',950)
  if(a.type==='dj')dj(c,a)
  else if(a.type==='fish')fish(c,a)
  else arcade(c,a)
  c.restore()
  slab(c,w-104,12,89,47,ink)
  label(c,'닫기',w-60,36,20,cream,'center',800)
}
