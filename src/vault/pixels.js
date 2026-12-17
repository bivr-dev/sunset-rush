import {paint,polygon} from '../art.js'
import {cream,ink,mint,magenta,gold,label,letters} from '../letter.js'
import {slab,tight,glyph} from '../life/pixels.js'
import {cost,grade,limit} from './maze.js'
import {clamp} from '../world.js'

const sea='#214075',deep='#101c47',violet='#6d5bba',frost='#a4b4ed'
const area={w:822,h:550,x:42,y:88,cell:82}
const actions=[['KeyW',632,316,0,'W'],['KeyA',560,377,-1,'A'],['KeyS',632,377,2,'S'],['KeyD',704,377,1,'D']]
const sprites={
  manta:['0000000000000','1100022200011','1211223221121','1222222222221','0112321232110','0012222222100','0001133311000','0000012100000','0000001100000','0000000100000','0000000010000'],
  coral:['0000001110000','1100001210000','1210001210011','1210111210121','1210121210121','0122121211220','0012222212200','0001122211000','0011322231100','0113111113100','1133333333110'],
  moon:['0000111110000','0011222100000','0122231000000','0122310000000','1223100000000','1223100000000','1223100000010','0122311000110','0122233111210','0011222221100','0000111110000'],
  star:['00000100000','00001110000','00001210000','11112221111','01122322110','00122222100','00122222100','00122122100','01111011110','01100000110'],
  bubble:['01110','12001','10001','10001','01110']
}
function sprite(c,name,x,y,size,colors,flip=false){
  const data=sprites[name],w=data[0].length
  const k=Math.max(1,Math.round(size/w))
  for(let j=0;j<data.length;j++)for(let i=0;i<w;i++){
    const tone=+data[j][flip?w-1-i:i]
    if(tone)paint(c,colors[tone-1],x+(i-w/2)*k,y+(j-data.length/2)*k,k,k)
  }
}
function transform(w,h){
  const s=Math.min((w-22)/area.w,(h-18)/area.h,1.38)
  return {s,x:(w-area.w*s)/2,y:(h-area.h*s)/2}
}
export function actionAt(a,x,y,w,h){
  const t=transform(w,h)
  x=(x-t.x)/t.s;y=(y-t.y)/t.s
  if(x>739&&y<79)return 'Escape'
  for(const [key,u,v] of actions)if(Math.abs(x-u)<=34&&Math.abs(y-v)<=29)return key
  const i=Math.floor((x-area.x)/area.cell),j=Math.floor((y-area.y)/area.cell)
  if(i<0||j<0||i>4||j>4)return null
  if(Math.abs(i-a.x)>Math.abs(j-a.y))return i>a.x?'KeyD':'KeyA'
  if(j!==a.y)return j>a.y?'KeyS':'KeyW'
}

function board(c,a){
  const {x,y,cell}=area
  const wave=Math.sin(a.animation*4)
  slab(c,x-9,y-9,5*cell+18,5*cell+18,'#0d1434',10)
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    const u=x+cell*i,v=y+cell*j
    const k=a.grid[j][i],cx=u+cell/2,cy=v+cell/2
    const number=Number(k),target=number===a.found+1||k==='M'&&a.found===3
    const done=number>0&&number<=a.found
    const trail=a.path.includes(j*5+i)
    const color=k==='#'?'#4a2756':target?'#28647b':(i+j)%2?sea:'#203a6c'
    paint(c,trail?'#45a9ca':target?gold:deep,u,v,cell,cell)
    paint(c,color,u+2,v+2,cell-4,cell-5)
    for(let p=0;p<4;p++){
      const q=(p*19+3*j+i*7)%69
      paint(c,k==='#'?'#7f3860':'#3763a0',u+4+q,v+6+((p*8+i*5)*17)%67,3+p%4,2)
    }
    if(k==='#'){
      sprite(c,'coral',cx,cy+4,58,['#bc3464','#ff6c7c','#ffc296'])
      paint(c,'#842f63',u+7,v+cell-11,cell-14,4)
    }else if(k==='M'){
      sprite(c,'moon',cx,cy+3*wave,53,target?[cream,gold,'#ff9b47']:[violet,'#7767a4',frost])
    }else if(number&&!done){
      sprite(c,'star',cx,cy-2+(target?wave*4:0),55,target?[cream,gold,'#fffedf']:[violet,'#8978be',frost])
      letters(c,k,cx,cy-10+(target?wave*4:0),2.75,target?ink:cream,{align:'center',edge:0})
    }else if(trail){
      paint(c,'#58bcdf',cx-4,cy-4,8,8)
    }else if((i+j)%3===0){
      sprite(c,'bubble',cx-13,cy+5*wave,10,['#4176aa','#5da1ce'])
    }
    if(k==='S'&&!trail)paint(c,mint,cx-2,cy-2,4,4)
  }
  const left=a.step/.11
  const px=x+cell*(a.x+.5+(a.dx-a.x)*left)
  const py=y+cell*(a.y+.5+(a.dy-a.y)*left)
  for(let i=1;i<=4;i++){
    const o=.36*Math.sin(i*8+a.animation*7)
    const r=(1-left)*6
    sprite(c,'bubble',px-a.heading*(i*7+r),py+14+i*3+o*5,6,['#71cdd3',cream])
  }
  sprite(c,'manta',px,py+(a.flash?Math.sin(a.animation*49)*4:wave*2),60,
    a.flash?['#ff7791',magenta,gold]:a.good?[gold,mint,cream]:[mint,'#38c6ce',cream],a.heading<0)
}

export function drawMaze(c,a,w,h){
  const {x,y,s}=transform(w,h),clock=cost(a),stars=grade(clock)
  const danger=stars===3?magenta:stars===2?gold:mint
  c.save()
  paint(c,'#080926b9',0,0,w,h)
  c.translate(Math.round(x),Math.round(y));c.scale(s,s)
  slab(c,0,0,area.w,area.h,ink,12)
  slab(c,5,5,area.w-10,area.h-10,a.flash?'#792546':'#514389',9)
  slab(c,8,8,area.w-16,area.h-16,'#171639',9)
  paint(c,'#473a72',24,61,774,2)
  letters(c,'TIDAL 06',34,23,3.35,mint,{slant:.18})
  label(c,'블랙핀 금고  ·  별을 품은 가오리',230,36,21,cream)
  slab(c,752,15,47,35,'#3d2c63',4)
  label(c,'×',775,32,27,cream,'center')
  board(c,a)
  const rx=481
  label(c,'별 조각',rx,101,18,frost)
  for(let i=0;i<3;i++)sprite(c,'star',617+i*51,102,37,i<a.found?[cream,gold,'#ffe98b']:['#6766a9','#544c87','#826aaa'])
  label(c,a.found<3?'별 '+(a.found+1)+'번으로 이동':'초승달로 이동',rx,142,27,cream)
  label(c,'예상 수배',rx,185,17,frost)
  for(let i=0;i<3;i++)glyph(c,'star',605+i*29,184,23,i<stars?danger:violet,i<stars?danger:ink)
  letters(c,Math.max(0,limit-clock).toFixed(1),777,171,3.16,danger,{align:'right'})
  paint(c,'#3e345b',rx,211,296,12)
  paint(c,danger,rx,211,296*(1-clamp(clock/limit)),12)
  for(const mark of [12,25])paint(c,ink,rx+296*(1-mark/limit),210,3,14)
  label(c,a.flash?'산호 충돌  ·  2초 손실':a.locked?'반짝이는 별을 먼저 찾으세요':a.wait?'처음 움직이면 시간이 시작됩니다':stars===1?'12초 안에 풀면 수배 1단계':stars===2?'25초 안에 풀면 수배 2단계':'달까지 서두르세요',rx,249,16,a.flash?magenta:danger)
  for(const [key,u,v,n,ch] of actions){
    const on=a.last===key&&a.step>.015
    const dark=on?ink:cream
    slab(c,u-31,v-25,62,50,on?mint:'#373165',5)
    c.save();c.translate(u-9,v);c.rotate(Math.PI*.5*n)
    polygon(c,dark,[[-9,4],[0,-7],[9,4]]);c.restore()
    letters(c,ch,u+11,v-7,2.08,dark,{align:'center'})
  }
  paint(c,'#44366f',rx,425,296,2)
  label(c,'별 1 → 2 → 3 → 초승달',rx,449,19,gold)
  label(c,'분홍 산호는 피하세요.',rx,481,17,frost)
  label(c,'W A S D  ·  방향키  ·  칸 누르기',42,522,15,frost)
  label(c,'Esc   중단',779,522,16,frost,'right')
  c.restore()
}

export function drawDelivery(c,job,game,w,h){
  if(!job||job.phase==='puzzle'||w<835||h<464)return
  const x=w-281,y=172,atBank=job.phase==='exit',plan=job.plan
  const remain=Math.max(0,plan.limit-job.elapsed)
  const urgent=remain<20
  const color=atBank?gold:job.phase==='chase'?magenta:mint
  slab(c,x,y,251,121,'#180f31ec',5)
  paint(c,color,x,y,251,3)
  glyph(c,'parcel',x+25,y+29,24,cream,color,ink)
  label(c,'증거 보관함',x+45,y+29,17,cream)
  letters(c,Math.ceil(remain)+' S',x+235,y+21,2.1,urgent?magenta:gold,{align:'right'})
  tight(c,plan.who+'  ·  '+plan.goal.name,x+17,y+60,218,16,color,'left',850)
  paint(c,'#63456a',x+16,y+79,219,6)
  paint(c,urgent?magenta:color,x+16,y+79,219*clamp(remain/plan.limit),6)
  const hint=atBank?'입구에서 E로 도주 시작':job.phase==='chase'?
    game.life.response?.concealed?'엄폐 성공  ·  몸을 낮춰요':job.blocks.length?'검문선  ·  바깥 차선 이용':'C로 몸을 숨기세요':
    job.travel>20&&!job.dented?'개인 차 무사고  +$100':'내려서 수취인에게 E'
  tight(c,hint,x+17,y+102,218,14.5,cream,'left',800)
}
