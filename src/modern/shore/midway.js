import * as T from 'three'
import {TAU} from '../../world.js'
import {art,painted} from './mesh.js'

export const stalls=[
  ['anode','#ff8263','SUNRAY','CITRUS BAR','Orange fizz','Ice tea','Grapefruit'],
  ['petrol','#73ffe4','REEL GOOD','FISH & CHIPS','Calamari','Lemon cod','Basket'],
  ['steel','#75deff','SWIRL','ICE CREAM','Vanilla','Sundae','Milkshake'],
  ['copper','#ffd06a','LUCKY DIP','BOARDWALK GAMES','Duck pond','Ring toss','Jackpot'],
  ['composite','#fa779a','FIRECRACKER','HOT DOGS','Regular','Jumbo','Chili dog']
]

function manta(c,x,y,scale,light){
  c.save()
  c.translate(x,y);c.scale(scale,scale)
  c.beginPath()
  c.moveTo(-106,12)
  c.bezierCurveTo(-58,1,-14,25,-3,64)
  c.quadraticCurveTo(13,5,106,12)
  c.lineTo(18,-35);c.lineTo(12,-55)
  c.lineTo(2,-37);c.lineTo(-7,-37);c.lineTo(-17,-55);c.lineTo(-22,-35)
  c.closePath();c.fillStyle=light;c.fill()
  c.beginPath();c.moveTo(-42,-4);c.lineTo(-4,9);c.lineTo(41,-4);c.lineTo(-4,24)
  c.closePath();c.fillStyle='#0b1844';c.fill()
  c.restore()
}

export function marquee(){
  const c=art(1536)
  const bar=c.createLinearGradient(0,0,1536,282)
  for(const [t,color] of [[0,'#100d43'],[.26,'#132e58'],[.65,'#08112d'],[1,'#723de1']])bar.addColorStop(t,color)
  c.fillStyle='#070e26';c.fillRect(0,0,1536,1536)
  c.fillStyle=bar;c.fillRect(0,0,1536,282)
  c.save();c.translate(0,0)
  c.fillStyle='#89eaff15'
  for(let j=0;j<134;j++){
    c.fillRect(1454-2*j,289-2.32*j,134,1)
    c.fillRect(383+2*j,2+2.32*j,146,1)
  }
  c.strokeStyle='#49cdda';c.lineWidth=6
  c.beginPath();c.arc(155,142,98,.13,TAU-.13);c.stroke()
  c.beginPath();c.arc(155,142,112,2.94,5.83);c.strokeStyle='#547dff';c.lineWidth=14;c.stroke()
  manta(c,155,142,.843,'#82faff')
  c.shadowColor='#00e5ff';c.shadowBlur=16
  c.fillStyle='#e4ffff'
  c.font='italic 900 140px "Arial Black",sans-serif'
  c.fillText('STARLIGHT',306,195,825)
  c.shadowBlur=0;c.fillStyle='#71f4ff'
  c.fillRect(311,222,788,7)
  c.font='900 98px "Arial Black",sans-serif'
  c.fillStyle='#fff5cf';c.fillText('PIER',1172,182,269)
  c.fillStyle='#7affe9';c.fillRect(1180,75,71,8)
  c.fillStyle='#38b7f6';c.fillRect(1258,75,71,8)
  c.fillStyle='#fb9f58';c.fillRect(1336,75,105,8)
  c.restore()
  stalls.forEach(([,color,title,kind,...menu],i)=>{
    const y=292+i*136,x=i*304,tag=i===3?' P L A Y ':' M E N U '
    c.fillStyle='#121637';c.fillRect(0,y,1536,134)
    c.fillStyle=color;c.fillRect(0,y,156,134);c.fillRect(1486,y,15,134)
    c.fillStyle='#0b152d';c.textAlign='left'
    c.font='900 72px "Arial Black",sans-serif';c.fillText('0'+(i+1),20,y+92,114)
    c.font='italic 900 82px "Arial Black",sans-serif';c.fillStyle=color;c.fillText(title,206,y+98,736)
    c.fillStyle='#eeffff';c.font='bold 45px sans-serif';c.textAlign='right';c.fillText(kind,1423,y+83,432)
    c.fillStyle='#0b1934';c.fillRect(x,985,298,546)
    c.fillStyle=color;c.fillRect(x,985,298,73);c.fillRect(x+22,1481,256,4)
    c.fillStyle='#071124';c.textAlign='center';c.font='900 31px sans-serif';c.fillText(tag,x+149,1031)
    c.fillStyle=color;c.font='italic 900 33px "Arial Black",sans-serif';c.fillText(title,x+149,1118,252)
    for(let j=0;j<3;j++){
      const v=1169+93*j
      c.fillStyle='#a9dbed4b';c.fillRect(x+28,v-18,240,2)
      c.fillStyle='#d7f2ff';c.font='bold 26px sans-serif'
      c.textAlign='left';c.fillText(menu[j],x+33,v+34,154)
      c.textAlign='right';c.fillStyle=color;c.fillText('$'+(j+2)+'.50',x+264,v+34,61)
    }
    for(let j=0;j<37;j++){
      const h=7+(Math.sin(j*7.83)*.5+.5)*21
      c.fillRect(x+31+j*6.35,1453-h,4,h)
    }
  })
  return painted(c)
}

export function wallArt(){
  const c=art(1024,768)
  c.fillStyle='#0a1627';c.fillRect(0,0,1024,768)
  const sea=c.createLinearGradient(70,69,932,730)
  for(const [t,col] of [[0,'#171040'],[.22,'#261f86'],[.47,'#0479a1'],[.707,'#0ba5cb'],[1,'#a645fc']])sea.addColorStop(t,col)
  c.fillStyle=sea;c.fillRect(17,17,990,734)
  c.save();c.beginPath();c.rect(17,17,990,734);c.clip()
  c.strokeStyle='#afebff38'
  for(let k=0;k<33;k++){
    c.beginPath();c.arc(738,378,171+k*21,0,TAU);c.stroke()
  }
  c.strokeStyle='#cafaff';c.lineWidth=7;c.beginPath();c.arc(738,378,219,-2.271,2.27);c.stroke()
  c.strokeStyle='#82efef';c.lineWidth=15;c.beginPath();c.arc(738,378,249,1.46,4.91);c.stroke()
  c.save();c.translate(743,367);c.rotate(-.341)
  manta(c,0,0,2.109,'#dcfaff')
  c.restore()
  c.fillStyle='#ffe596';c.beginPath();c.arc(858,161,13,0,TAU);c.fill()
  c.fillStyle='#82ffeb';c.fillRect(69,77,127,11)
  c.fillStyle='#cceaff';c.font='bold 25px sans-serif'
  c.fillText('STARLIGHT    /    09',70,132)
  c.fillStyle='#f1ffff';c.font='italic 900 121px "Arial Black",sans-serif'
  c.fillText('MANTA',53,315,426);c.fillText('RAY',54,427,282)
  c.fillStyle='#c2faff';c.font='bold 34px sans-serif';c.fillText('DEEP BLUE SERIES',69,498)
  for(let i=0;i<7;i++){
    c.strokeStyle='#bcfbff64';c.lineWidth=4
    c.beginPath();c.moveTo(56,589+i*14);c.bezierCurveTo(421,524+i*17,650,787+i*14,976,639+i*13);c.stroke()
  }
  c.restore()
  const map=painted(c)
  return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,roughness:.326,metalness:.31})
}
