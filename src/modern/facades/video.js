import * as T from 'three'
import echo from './echo.webp'
import kiosks from './kiosks.webp'

// One sRGB atlas for the media wall, fascia signs and point-of-sale displays.
// Artwork is mapped onto each screen in local coordinates at construction time.
const type={
  R:'M0 100V0H76L95 19V49L77 67H69L96 100H63L38 68H26V100ZM26 22V47H64L69 42V27L64 22Z',
  E:'M0 100V0H90V22H26V39H79V60H26V78H90V100Z',
  F:'M0 100V0H90V22H26V41H73V63H26V100Z',
  G:'M20 0H93V22H32L26 28V72L32 78H72V61H51V41H96V100H20L0 80V20Z',
  A:'M-2 100L30 0H71L103 100H75L69 81H31L25 100ZM37 59H63L50 19Z',
  M:'M0 100V0H30L53 40L75 0H105V100H81V34L61 70H45L24 34V100Z',
  S:'M0 100V78H66L70 74V65L66 61H18L0 43V18L18 0H94V22H30L26 26V35L30 39H78L96 57V82L78 100Z',
  N:'M0 100V0H29L71 58V0H96V100H67L25 41V100Z',
  O:'M19 0H77L96 19V81L77 100H19L0 81V19ZM26 28V72L32 78H64L70 72V28L64 22H32Z',
  V:'M-2 0H26L50 75L74 0H103L70 100H31Z'
}

function lettering(c,title,x,y,w,h,face,edge,fill){
  const p=new Path2D()
  Array.from(title).forEach((char,i)=>{
    p.addPath(new Path2D(type[char]),new DOMMatrix().translate(i*112,0))
  })
  c.save()
  c.translate(x,y)
  c.scale(w/(title.length*112+5),h/100)
  c.transform(1,0,-.181,1,18,0)
  if(edge){
    c.lineJoin='round'
    c.lineWidth=5
    c.strokeStyle=edge
    c.stroke(p)
  }
  if(fill){
    c.fillStyle=fill
    c.fill(p,'evenodd')
  }
  c.fillStyle=face
  if(fill){
    c.lineWidth=2
    c.strokeStyle=face
    c.stroke(p)
  }else c.fill(p,'evenodd')
  c.restore()
}

function words(c,label,x,y,size,w,ink='#ffffff',align='left'){
  c.textBaseline='middle'
  c.textAlign=align
  c.fillStyle=ink
  c.font='bold '+size+'px Helvetica, Arial, "Apple SD Gothic Neo", sans-serif'
  c.fillText(label,x,y,w)
}
function slats(c,x,y,n,step,h,color){
  c.save()
  c.translate(x,y);c.transform(1,0,-.35,1,h*.35,0)
  c.fillStyle=color
  for(let i=0;i<n;i++)c.fillRect(i*step,0,step*.58,h)
  c.restore()
}

function echoVideo(c,portrait){
  c.drawImage(portrait,0,0,1536,865)
  const fade=c.createLinearGradient(0,580,0,865)
  fade.addColorStop(0,'#060b2000')
  fade.addColorStop(1,'#150423af')
  c.fillStyle=fade
  c.fillRect(0,580,1536,285)
  for(const d of [-1,1]){
    c.fillStyle='#ffe7cc'
    c.fillRect(768+729*d,37,-42*d,4)
    c.fillRect(768+729*d,37,-4*d,39)
  }
  c.fillStyle='#ff2739'
  c.fillRect(61,78,83,24)
  words(c,'L I V E',101,91,17,67,'#fffbdd','center')
  words(c,'S T E R E O    /    P O R T   A Z U R E',164,92,17,300)
  words(c,'단  독    공  연     +     애  저    돔',1472,94,21,320,'#250911','right')
  words(c,'RED   TIDE      /      노바     라이브',243,597,28,443,'#fff0cd')
  lettering(c,'NOVA',239,635,604,121,'#ffedc7')
  slats(c,240,782,29,11,8,'#ff2739')
  words(c,'W O R L D   T O U R',834,793,18,220,'#ffc8c6','right')
  c.fillStyle='#fcf2e2'
  c.fillRect(1328,616,135,6)
  words(c,'09',1458,685,112,138,'#fff4da','right')
  words(c,'2 0 9 6',1458,777,27,134,'#ffd7de','right')
}

const products=[
  ['VOLT','볼트    /    탄산 충전','CITRUS   +   ION','335 mL','#ffac3a'],
  ['ARC 7','아크   /   커스텀 헬멧','FIELD   DIVISION','R – 07','#27efff'],
  ['PELAGIC','심해   /   미디어 전시','AZURE   GALLERY','4F  →','#ff49bb']
]
function ad(c,img,i){
  const [name,kr,byline,no,color]=products[i]
  c.drawImage(img,i*450+3,3,444,894,0,0,450,900)
  const fade=c.createLinearGradient(0,0,0,900)
  fade.addColorStop(0,'#09061983');fade.addColorStop(.21,'#09061900')
  fade.addColorStop(.59,'#09061900');fade.addColorStop(1,'#080617f4')
  c.fillStyle=fade
  c.fillRect(0,0,450,900)
  slats(c,27,30,4,12,26,color)
  words(c,byline,97,44,19,200)
  words(c,no,422,44,21,113,'#ffffff','right')
  c.save()
  c.translate(23,727);c.transform(1,0,-.13,1,0,0)
  words(c,name,198,0,133,392,'#fffcdf','center')
  c.restore()
  words(c,kr,225,813,25,345,color,'center')
  c.fillStyle=color;c.fillRect(29,861,392,5)
}

function fascia(c,reefer){
  const bg=c.createLinearGradient(0,0,0,216)
  bg.addColorStop(0,reefer?'#360a1d':'#2d0a3f')
  bg.addColorStop(.5,reefer?'#85152a':'#760435')
  bg.addColorStop(1,'#0e081e')
  c.fillStyle=bg;c.fillRect(0,0,748,216)
  const title=reefer?'REEF':'GAMES'
  const strip=reefer?'#ff6739':'#ff0e76'
  if(reefer){
    c.fillStyle='#fe3c2b'
    c.beginPath()
    c.moveTo(0,0);c.lineTo(162,0);c.lineTo(106,216);c.lineTo(0,216);c.fill()
    for(let i=0;i<3;i++){
      const p=new Path2D('M33 0H112L64 21H9Z')
      c.fillStyle=i===2?'#0d1126':'#ffe4af'
      c.save();c.translate(12-i*7,60+i*33);c.fill(p);c.restore()
    }
  }
  c.shadowColor=strip
  c.shadowBlur=29
  lettering(c,title,reefer?188:37,27,reefer?521:680,122,'#fff3d7',strip,reefer?null:'#ff326f')
  c.shadowBlur=0
  if(reefer){
    words(c,'리  프    /    레  이  싱    웨  어',186,183,21,259,'#ffdcc8')
    slats(c,470,174,15,8,16,'#ff5946')
    words(c,'B  –  0 9',685,183,16,81,'#ffded1','right')
  }else{
    words(c,'아  케  이  드    클  럽',373,185,23,270,'#ffbeda','center')
    slats(c,59,172,11,11,18,'#ff3399')
    slats(c,551,172,11,11,18,'#ff3399')
  }
}

function tower(c,nice){
  const tint=nice?'#34f7ff':'#ff4977'
  c.fillStyle=nice?'#05243a':'#370d35'
  c.fillRect(0,0,221,1093)
  const arr=nice?['오','로','라']:['심','야','상','영']
  const text=nice?'AURORA':'CINEMA'
  c.fillStyle=tint;c.fillRect(26,26,169,107)
  words(c,nice?'24H':'7F',111,83,78,151,'#091225','center')
  c.shadowColor=tint;c.shadowBlur=20
  arr.forEach((s,i)=>words(c,s,110,176+(i+.5)*668/arr.length,176,153,'#e5e9ff','center'))
  c.shadowBlur=0
  words(c,text,111,911,52,167,tint,'center')
  slats(c,28,981,9,16,67,tint)
}

async function decode(src){
  const img=new Image()
  img.src=src
  await img.decode()
  return img
}

async function bake(anisotropy){
  const [portrait,triptych]=await Promise.all([decode(echo),decode(kiosks)])
  const page=document.createElement('canvas')
  const size=2048
  page.width=page.height=size
  const c=page.getContext('2d',{alpha:false})
  const frames=new Map()
  function part(key,x,y,w,h,draw){
    c.save()
    c.translate(x,y)
    c.beginPath();c.rect(0,0,w,h);c.clip()
    draw()
    c.restore()
    frames.set(key,[(x+1.8)/size,1-(y+h-1.8)/size,(x+w-1.8)/size,1-(y+1.8)/size])
  }
  part('nova',4,4,1536,865,()=>echoVideo(c,portrait))
  for(let i=0;i<3;i++)part('ad'+i,4+i*465,883,450,900,()=>ad(c,triptych,i))
  for(let i=0;i<2;i++){
    part(i?'games':'reef',4+i*766,1807,748,216,()=>fascia(c,!i))
    part(i?'cinema':'aurora',1564+i*238,4,221,1093,()=>tower(c,!i))
  }
  // The unused narrow right edge of the kiosk row carries two vertical UV
  // strips. UV wrapping in the surface shader scrolls them along the facade.
  for(let i=0;i<2;i++){
    part('crawl'+i,1401+i*68,883,60,900,()=>{
      c.translate(60,0);c.rotate(Math.PI*.5)
      const tint=i?'#ffbf84':'#95fff6'
      c.fillStyle='#090d20';c.fillRect(0,0,900,60)
      slats(c,13,13,5,10,34,tint)
      words(c,i?'REEF     /     레이싱 웨어      +      ARC  7      입고':'NOVA    /    월드 투어     +     애저 돔     +     단독 공연',
        467,31,39,738,tint,'center')
      slats(c,840,13,4,10,34,tint)
    })
  }
  const decals=[
    ['C  –  14','저온 유지   /   냉각 중','#ffb53e'],
    ['N Ø  5','환기 시스템   +   5.2K','#55f7ff'],
    ['P  /  7','전력망    +    고압 주의','#ff5457'],
    ['24 H','연중무휴    /    OPEN','#68ffd7'],
    ['F  03','아케이드    +    3층','#ff67aa'],
    ['07.9','기계실    /    AIR','#ff9438'],
    ['B A Y','애저 만    /    PORT','#a7cdff'],
    ['→ →','입구   /    ENTRY','#ffe6ad']
  ]
  for(let i=0;i<decals.length;i++){
    const [name,kor,tint]=decals[i]
    part('tag'+i,1557,1113+i*116,481,103,()=>{
      c.fillStyle='#0a1225';c.fillRect(0,0,481,103)
      c.fillStyle=tint;c.fillRect(4,4,199,95)
      words(c,name,103,56,61,173,'#111426','center')
      words(c,kor,224,40,25,226,tint)
      slats(c,224,69,18,9,13,tint)
      c.fillStyle=tint;c.fillRect(427,68,23,14)
    })
  }
  const screen=key=>{
    const frame=frames.get(key)
    if(!frame)throw new Error('Unknown screen '+key)
    return frame
  }
  const map=new T.CanvasTexture(page)
  map.name='Port Azure 2096 • screen artwork'
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=anisotropy
  return {map,screen}
}

const feeds=new WeakMap()
export function receive(renderer){
  if(!feeds.has(renderer))feeds.set(renderer,bake(Math.min(6,renderer.capabilities.getMaxAnisotropy())))
  return feeds.get(renderer)
}

export async function broadcast(art,renderer){
  const {map,screen}=await receive(renderer)
  art.screen=screen
  return {value:map}
}
