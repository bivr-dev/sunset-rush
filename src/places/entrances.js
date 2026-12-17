import * as T from 'three'
import {places} from './index.js'
import {distance} from '../world.js'
import {chalk,ink,night,fade,gradient,marker,rect,sign,studio,type} from './studio.js'

const emblems={
  store:['........','..####..','.#....#.','########','#.#..#.#','#.#..#.#','.######.','........'],
  diner:['........','..####..','.######.','########','........','##.##.##','########','.######.'],
  arms:['........','......##','...####.','.#####..','######..','##..##..','....##..','........'],
  wear:['........','.##..##.','########','########','#.####.#','..####..','..####..','........'],
  arcade:['..#..#..','...##...','..####..','.##..##.','########','#.####.#','#.#..#.#','...##...'],
  club:['.....###','..######','..#....#','..#....#','..#...##','.##..###','###...#.','.#......'],
  dealer:['........','..####..','.#....#.','.#....#.','########','#.####.#','########','.#....#.'],
  shop:['....#..#','....#..#','....####','...####.','..###...','.###....','###.....','##......'],
  bank:['...##...','..####..','########','........','.#.##.#.','.#.##.#.','........','########'],
  clinic:['...##...','...##...','...##...','########','########','...##...','...##...','...##...'],
  police:['.######.','########','###..###','##....##','###..###','.######.','..####..','...##...'],
  home:['...##...','..####..','.######.','########','.#....#.','.#.##.#.','.#.##.#.','.######.']
}

function blade(s,place){
  return s.canvas(48,48,(c,w,h)=>{
    rect(c,0,0,w,h,ink)
    rect(c,1,1,w-2,h-2,place.color)
    rect(c,3,3,w-6,h-6,night)
    fade(c,24,24,28,28,place.color,.43)
    const art=emblems[place.id]||emblems.home
    for(const [j,row] of art.entries())for(const [i,ch] of [...row].entries())if(ch==='#'){
      rect(c,8+4*i,8+4*j,4,4,j>4?place.color:chalk)
    }
  })
}

function doors(s,p){
  return s.canvas(96,96,(c,w,h)=>{
    gradient(c,w,h,0x262443,0x783c6b)
    if(p.id==='store'||p.id==='wear')for(let j=0;j<3;j++){
      rect(c,3,35+j*16,90,2,ink)
      for(let i=0;i<21;i++){
        const tone=[0x5fcdbb,0xeaa071,0xd24567,0x805d93,0xfccd8a][s.rnd()*5|0]
        rect(c,5+i*4,24+j*16,3,11,tone)
      }
    }else{
      fade(c,48,38,78,71,p.color,.62)
      for(let i=0;i<46;i++){
        const u=Math.floor(s.rnd()*96),v=Math.floor(s.rnd()*61)
        rect(c,u,v,2,3,i%4?chalk:p.color)
      }
      for(let j=0;j<2;j++){
        const x=7+j*53
        rect(c,x,59,31,23,night)
        rect(c,x,58,31,3,p.color)
        rect(c,x+1,65,29,3,ink)
      }
    }
    rect(c,0,0,w,h,'#100f3566')
    c.fillStyle='#ffdfab27'
    c.transform(1,0,-.47,1,0,0)
    for(const x of [22,47,55,104,128])c.fillRect(x,0,x===47?3:12,96)
    c.resetTransform()
    for(const x of [4,52]){
      rect(c,x,41,40,3,p.color)
      rect(c,x,68,40,2,p.color)
    }
    rect(c,24,14,48,18,ink)
    rect(c,25,15,46,16,p.color)
    rect(c,26,16,44,14,night)
    type(c,'OPEN',48,19,1.4,chalk)
  })
}

const displays={
  store:'24 HRS', diner:'DINER', arms:'AMMO', wear:'SURF',
  bank:'ATM', clinic:'24 HRS', dealer:'CARS', arcade:'GAMES', club:'LIVE',
  shop:'AUTO', police:'P.D.'
}

function poster(s,p){
  return s.canvas(64,80,(c,w,h)=>{
    gradient(c,w,h,ink,0x3d2a54)
    fade(c,32,32,47,47,p.color,.43)
    for(let j=0;j<7;j++){
      rect(c,4,13+j*6,56,2,'#150f38a1')
      rect(c,4,14+j*6,56,1,'#fff8cf2a')
    }
    rect(c,5,58,54,16,ink)
    type(c,displays[p.id],32,62,1.27,p.color)
    for(const [j,row] of emblems[p.id].entries())for(const [i,ch] of [...row].entries())if(ch==='#'){
      rect(c,12+5*i,10+5*j,5,5,j>4?p.color:chalk)
    }
    for(const x of [2,61])rect(c,x,5,1,70,p.color)
    for(const y of [2,77])rect(c,5,y,54,1,p.color)
  })
}

function facade(scene,p){
  const root=new T.Group()
  root.position.set(p.wall,0,p.z)
  root.rotation.y=p.yaw
  scene.add(root)
  const s=studio(root),{box,panel,glow}=s
  const color=p.color
  const home=!emblems[p.id],garage=p.id==='shop'
  const depth=home?.39:garage?.23:.22
  const tile=blade(s,p)
  if(home) {
    box(0,.12,depth,2.21,2.55,.24,0x482b42)
    box(0,.14,depth+.146,1.98,2.43,.07,0x9a5261)
    for(const dir of [-1,1]){
      box(dir*.48,.26,depth+.184,.79,.93,.049,0x642f4b)
      box(dir*.48,1.27,depth+.184,.79,1.16,.045,0x553252)
      for(let j=0;j<4;j++)box(dir*.48,1.33+j*.27,depth+.226,.67,.22,.012,0xffbe81)
      box(dir*.14,1,depth+.25,.09,.24,.09,color)
    }
  }else{
    const print=poster(s,p)
    box(0,.12,depth,3.12,2.63,.27,ink)
    panel(doors(s,p),0,.22,depth+.145,2.91,2.38)
    for(const dir of [-1,1]){
      box(dir*.055,.2,depth+.18,.082,2.46,.064,0x83a3ad)
      box(dir*.21,1.12,depth+.24,.045,.47,.073,chalk)
      box(dir*1.6,.12,depth,.29,2.67,.38,night)
      box(dir*1.6,.18,depth+.217,.091,2.49,.069,color)
      if(p.id!=='diner'){
        box(dir*2.655,.18,depth,1.809,2.441,.316,night)
        panel(print,dir*2.655,.266,depth+.168,1.685,2.242)
        box(dir*2.655,.148,depth+.064,1.867,.089,.446,color)
      }
    }
  }
  const awning=garage?1.51:1.68
  box(0,2.61,.88,3.77,.095,1.64,ink)
  box(0,2.71,awning,3.74,.075,.068,color)
  box(0,2.76,awning+.036,3.55,.022,.036,chalk)
  box(0,2.582,1,2.85,.04,.34,chalk)
  glow(0,2.62,1.54,color,4.1,.29)
  box(0,.126,1.03,3.11,.045,1.28,ink)
  for(const z of [.49,1.6])box(0,.171,z,3.08,.033,.06,color)
  const signWidth=p.id==='diner'?5.7:home?5:8.95
  const signDepth=home?1.39:garage?.6:.53
  const y=home?2.97:garage?3.15:3.4
  const h=p.id==='flat'?1.91:home?1.20:1.46
  // Keep the marquee aligned with the building while the door clears the lamp post.
  const center=p.id==='police'?2.5:p.id==='arms'?2:0
  box(center,y,signDepth*.5,signWidth,h,signDepth,ink)
  panel(sign(s,p.brand,color,p.name),center,y+.038,signDepth+.019,signWidth-.072,h-.075)
  const bracket=center+p.side*(signWidth*.5-.48)
  const bladeWidth=1.25
  for(const h of [3.64,4.4])box(bracket,h,1.2,.11,.092,2.45,night)
  box(bracket,3.27,2.17,.16,bladeWidth+.1,bladeWidth+.1,ink)
  box(bracket,3.42,2.86,.09,1.04,.024,color)
  for(const i of [-1,1]) panel(tile,bracket+.087*i,3.32,2.17,bladeWidth,bladeWidth,-i*Math.PI/2)
  s.flush()
  const focus=marker(scene,p.x,p.z,.91,color,.159)
  return {p,root,focus}
}

export function addEntrances(scene,game) {
  const doors=places.map(place=>facade(scene,place))
  return function update(time) {
    const p=game.p
    for(const door of doors){
      const d=distance(door.p,p)
      door.root.visible=d<115
      door.focus.group.visible=d<32&&!game.life?.clean
      if(door.focus.group.visible)door.focus.tick(time,d<3.45&&p.onFoot)
    }
  }
}
