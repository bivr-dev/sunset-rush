import {gold,cream,ink,mint,letters,label} from '../letter.js'
import {paint} from '../art.js'
import {clamp} from '../world.js'
import {glyph,slab,tight} from '../life/pixels.js'

const driver=[
  '....######....',
  '...#111111#...',
  '..#11133311#..',
  '..#11#######..',
  '.#22#######2#.',
  '.#2233333332#.',
  '.#2234434432#.',
  '.#233#333#32#.',
  '..#33355333#..',
  '..#23333332#..',
  '...#33###3#...',
  '..#1#3333#1#..',
  '.#111####111#.',
  '#11111##11111#'
]
function face(ctx,c,time){
  const colors=[ink,c.driver==='마누'?mint:c.driver==='패티'?gold:'#f45f86','#593343',
    c.driver==='올리'?'#ae6352':c.driver==='패티'?'#ffb48a':'#e88c68',cream,'#bd5e5e']
  const blink=time%4.51>4.32
  for(let y=0;y<driver.length;y++)for(let x=0;x<driver[y].length;x++){
    const k=driver[y][x]
    if(k==='.'||blink&&y===6&&k==='4')continue
    const smile=y===10&&x===7&&Math.sin(time*16)>.2
    paint(ctx,smile?cream:colors[+k]||ink,7+4*x,34+4*y,4,4)
  }
}

export function drawMeter(ctx,c,w,h,fare){
  if(w<960||h<480)return
  const {trip,boarded,driver,destination}=c
  const d=Math.ceil(Math.max(0,(trip.stopAt??trip.path.length)-trip.s))
  const bottom=boarded?'남은 거리 '+d+' m':c.ready?'도착  ·  '+Math.ceil(85-c.wait)+'초 대기':'승차장까지 '+d+' m'
  const title=boarded?driver+'  ·  '+(trip.stopAt?'하차 중':trip.reason||'운행 중'):driver+'  ·  '+(c.ready?'탑승 대기':'배차 완료')
  ctx.save()
  ctx.translate(w-268,119)
  slab(ctx,0,0,235,123,'#1a102fe6',4)
  paint(ctx,gold,0,0,235,25)
  glyph(ctx,'cab',17,12,19,ink,cream,mint)
  label(ctx,title,34,13,14,ink)
  for(let j=0;j<2;j++)for(let i=0;i<7;i++)if((i+j)%2)paint(ctx,ink,171+i*8,4+j*8,8,8)
  paint(ctx,'#683974',6,33,58,58)
  face(ctx,c,trip.time+c.wait)
  tight(ctx,destination.name,71,43,158,15,cream,'left',860)
  letters(ctx,'$'+(boarded?fare:c.fare),72,59,2.35,gold,{slant:.12})
  if(boarded)label(ctx,'/ $'+c.fare,130,69,14,cream)
  if(trip.signal){
    const color=trip.signal==='green'?mint:trip.signal==='red'?'#ff4972':gold
    paint(ctx,ink,196,56,31,24)
    paint(ctx,color,205,61,13,13)
  }
  const ratio=clamp(trip.s/trip.path.length)
  label(ctx,bottom,9,105,13,mint)
  paint(ctx,'#614761',134,102,91,7)
  paint(ctx,gold,134,102,91*ratio,7)
  ctx.restore()
}
