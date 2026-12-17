import * as T from 'three'
import {identity} from './identities.js'
import {random} from '../../world.js'

const brands={
  'WAVE 24':['#72ffd1','#0c5771','FOOD & DRINKS'],
  SOLANA:['#ff804a','#7d2445','RESTAURANT'],
  HARBOR:['#ffbd29','#47261b','EQUIPMENT'],
  REEF:['#ff7970','#763960','RACING  GEAR'],
  CAPRI:['#c79dff','#3b205a','GAME ROOM'],
  MIRAGE:['#ff4791','#331539','NIGHTCLUB'],
  PALMS:['#99ffe9','#334d46','RESIDENCES'],
  MIDTOWN:['#ffba76','#582f30','TOWN HOUSE'],
  CORAL:['#ffe0a2','#315957','ESTATE'],
  'AUTO BEL':['#ffcb54','#2a374c','AZURE MOTORS'],
  INDIGO:['#56ccff','#344455','SERVICE STATION'],
  AZURE:['#50e4ff','#294453','BANK & TRUST'],
  'ST. PALM':['#b1ffe4','#27574e','MEDICAL CENTER'],
  POLICE:['#afc9fb','#253c5f','PORT AZURE'],
  GAMES:['#ff3175','#230f2e',''],
  TROPIC:['#ffb2a9','#612045','FRESH FRUIT'],
  'SURF CLUB':['#77ffea','#153f5a','BOARD RENTAL'],
  CASCADE:['#92d9ff','#22476e','OCEANFRONT'],
  SUNDOWN:['#ff895b','#702f3a','SANDWICH SHOP'],
  'PIER 96':['#ffe7ae','#333a4c','SEAFOOD'],
  'PALM BAR':['#5cff96','#143f38','OPEN LATE'],
  RECORDS:['#ff6435','#3c2624','USED RECORDS'],
  CHILL:['#fff2c6','#137484','ICE CREAM SHOP'],
  PHARMACY:['#eaffab','#15523c','SUNDRIES'],
  'NEON TAXI':['#ffee5c','#3e360d','DEPOT'],
  'PIZZA':['#ffbb80','#8a2818','SICILIAN'],
  'CINEMA':['#ff8aa7','#591b3c','MATINEE'],
  'TACOS':['#faffb3','#435334','LAS PALMAS'],
  'HOT DOGS':['#ffb477','#71231c','DELIVERY'],
  'NOVA':['#dbc6ff','#452545','DANCE HALL'],
  'COFFEE':['#ffdd7f','#542e23','FRESH ROAST'],
  'MARINE':['#9fdeff','#214659','PORT INDIGO'],
  'DOCK 07':['#ffd48a','#594a36','NO ADMITTANCE'],
  'AZURE BAY':['#f5edd2','#31547b','WATERFRONT'],
  'VIDEO':['#aff4ff','#575494','RENTALS'],
  'ARCADE':['#f9a1ff','#462350','HIGH SCORE'],
  'CASA':['#eab996','#603645','APARTMENTS'],
  'ECHO':['#b2e0ed','#324d66','PROPERTIES'],
  'RECORD':['#ffca73','#623438','WAREHOUSE'],
  'UNION':['#ecf7ff','#405d76','MUTUAL'],
}
const bright=['#ff5e34','#469aff','#3ad7c2','#dd65ff','#f12286','#7dfd70','#ffc23b','#8d6dff']
const ink='#111121'

function text(c,txt,x,y,size,color,width,bold=800,italic=false){
  c.fillStyle=color
  c.font=(italic?'italic ':'')+bold+' '+size+'px Helvetica, Arial, sans-serif'
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillText(txt,x,y,width)
}

function blade(c,name,tint){
  c.fillStyle='#101720'
  c.fillRect(0,0,92,448)
  c.shadowBlur=9;c.shadowColor=tint;c.strokeStyle=tint;c.lineWidth=3
  c.strokeRect(5,5,82,438)
  c.shadowBlur=16;c.lineJoin='round'
  for(const [i,ch] of Array.from(name).entries()){
    const h=408/name.length,y=23+(i+.5)*h
    text(c,ch,46,y+4,Math.min(81,h),tint,73,600)
    text(c,ch,46,y+4,Math.min(81,h),tint,73,600)
    text(c,ch,46,y+4,Math.min(81,h),'#fafefa',73,500)
  }
}

function game(c,i,r){
  const tint=bright[i],other=bright[(i+3)%bright.length],glow=(x,y,w,h)=>{
    const fill=c.createLinearGradient(0,y,0,y+h)
    fill.addColorStop(0,'#160e40')
    fill.addColorStop(.82,tint);fill.addColorStop(1,other)
    c.fillStyle=fill;c.fillRect(x,y,w,h)
  }
  c.fillStyle=ink;c.fillRect(0,0,164,145)
  glow(3,4,158,94)
  for(let j=0;j<77;j++){
    c.fillStyle=r()>.4?'#ffffff':'#d8f3ff96'
    c.fillRect(r()*164,4+r()*64,r()*2+1,1)
  }
  c.fillStyle='#ffe285';c.beginPath();c.arc(i%2?47:118,58,23,0,Math.PI*2);c.fill()
  if(i%2){
    for(let j=0;j<32;j++){
      const h=5+r()*46
      c.fillStyle=ink;c.fillRect(5*j,92-h,5,h+4)
      for(let w=0;w<h-3;w+=5){c.fillStyle=other;c.fillRect(5*j,92-h+w+1,2,2)}
    }
    c.fillStyle='#171422';c.fillRect(0,96,164,46)
    for(let x=2;x<=165;x+=18){
      c.strokeStyle=tint;c.lineWidth=1;c.beginPath();c.moveTo(82,86);c.lineTo(x,144);c.stroke()
    }
    for(let j=0;j<6;j++)c.fillRect(0,98+j*j*1.2,164,1)
    c.fillStyle=other;c.fillRect(54,106,54,14);c.fillRect(63,101,36,8)
    for(const x of [58,91]){c.fillStyle='#ff3933';c.fillRect(x,110,13,4)}
  } else {
    c.fillStyle='#162142';c.fillRect(0,66,164,70)
    for(let j=0;j<50;j++){
      c.fillStyle=r()>.6?other:tint
      c.fillRect(7+r()*151,68+r()*69,2+r()*13,1)
    }
    for(let j=0;j<7;j++){
      c.fillStyle=other;c.fillRect(r()*131,38+r()*27,7,6)
      c.fillStyle='#fcf3df';c.fillRect(r()*128,40+r()*24,5,5)
    }
    c.fillStyle=tint;c.beginPath();c.moveTo(64,119);c.lineTo(81,88);c.lineTo(98,119);c.fill()
    c.fillStyle='#fff8dc';c.fillRect(79,76,3,17)
  }
  c.shadowColor=other;c.shadowBlur=5
  text(c,'1UP    026480     2UP',82,12,10,'#feeb94',151)
  text(c,'INSERT COIN',82,132,12,'#fffbd2',137)
  for(let y=0;y<142;y+=3){c.fillStyle='#05052148';c.fillRect(0,y,164,1)}
}
const gameNames=['ORBIT-9','HORIZON','SHOOT!','SLIDE 77','PULSAR','HIGHWAY','ACE WAVE','NITRO']
function fascia(c,i){
  const t=bright[i]
  c.fillStyle='#160a28';c.fillRect(0,0,166,45)
  c.shadowColor=t;c.shadowBlur=8
  for(let y=0;y<5;y++){c.fillStyle=t;c.fillRect(0,5+y*8,166,2)}
  text(c,gameNames[i],82,25,29,ink,154,900,true)
  text(c,gameNames[i],82,22,28,'#fff4cc',154,900,true)
}

function backdrop(c,i,r){
  const tint=bright[i]
  c.fillStyle='#19121c';c.fillRect(0,0,280,157)
  const p=c.createLinearGradient(0,0,0,157)
  p.addColorStop(0,'#08080f')
  p.addColorStop(1,'#664033')
  c.fillStyle=p;c.fillRect(0,0,280,157)
  c.shadowBlur=8;c.shadowColor=tint
  for(const x of [0,100,200]){
    c.fillStyle='#ffe6c1'
    c.fillRect(x,10,75,1.8)
  }
  c.shadowBlur=0
  for(let x=0;x<280;x+=40){
    c.fillStyle=r()>.5?'#352833':'#201e28';c.fillRect(x,40,38,104)
    c.fillStyle='#121217';c.fillRect(x+1,30,33,10)
    c.fillStyle=bright[(x/40+i)%bright.length];c.fillRect(x+2,32,31,3)
  }
  if(i===1||i===2||i===4){
    c.fillStyle='#2d1d22';c.fillRect(0,21,280,96)
    for(let j=0;j<5;j++){
      const x=8+j*56
      c.fillStyle=i===1?'#b87c5b':i===4?'#7d6568':'#475067';c.fillRect(x,38,43,39)
      c.fillStyle='#291f27';c.fillRect(x+3,41,37,33)
      if(i===2){
        for(let k=0;k<6;k++){
          c.fillStyle='rgba(205,191,168,.3)'
          c.fillRect(x+3,41+k*5,36,2)
        }
        c.fillStyle='#886456';c.fillRect(x-5,92,55,37)
        c.fillStyle='#251d29';c.fillRect(x+7,75,29,22)
        c.fillStyle='#526180';c.fillRect(x+10,78,23,16)
      }else if(i===1){
        c.fillStyle='#99613e';c.fillRect(x+16,8,2,37)
        c.fillStyle='#edc078';c.fillRect(x+8,39,17,5)
        c.fillStyle='#933439';c.fillRect(x-3,83,50,33)
        c.fillStyle='#57373b';c.fillRect(x-3,113,50,24)
        c.fillStyle='#bf9d75';c.fillRect(x-2,93,39,7)
        c.fillStyle='#765740';c.fillRect(x+15,100,3,27)
      }else{
        c.fillStyle='#a0907c';c.fillRect(x-4,67,61,3)
        for(let k=0;k<4;k++){
          const p=x+12*k
          c.fillStyle='#b4a391';c.fillRect(p+3,68,1,12)
          c.fillStyle=bright[(k+j*3)%8];c.fillRect(p,79,9,26)
          c.fillRect(p-2,79,13,8)
        }
      }
    }
  }else if(i===3||i===5){
    for(let j=0;j<10;j++){
      const x=j*29
      c.fillStyle='#100b20';c.fillRect(x,81,27,63)
      c.fillStyle=bright[(i+j)%8];c.fillRect(x,63,27,9)
      c.fillStyle=bright[(i+j+1)%8];c.fillRect(x+3,80,21,14)
      for(let y=0;y<19;y++){
        c.fillStyle=bright[(i+j+Math.floor(r()*4))%8];c.fillRect(x+4+r()*16,81+r()*10,5,3)
      }
    }
  }else for(let j=0;j<4;j++){
    for(let k=0;k<53;k++){
      const x=k*5.2
      c.fillStyle=bright[Math.floor(r()*8)]
      c.fillRect(x,52+j*24+r()*8,4,10+r()*7)
    }
    c.fillStyle='#c38c52';c.fillRect(0,68+j*24,280,1.5)
    c.fillStyle='#1c1920';c.fillRect(0,69+j*24,280,3)
  }
  c.fillStyle='#130e1899';c.fillRect(0,133,280,24)
  const shade=c.createRadialGradient(147,102,0,147,91,155)
  shade.addColorStop(0,'#00000000');shade.addColorStop(1,'#09030d99')
  c.fillStyle=shade;c.fillRect(0,0,280,157)
}

function office(c,i,r){
  const accent=['#e6d3bc','#777c90','#c5a787','#b78058'][i%4]
  const g=c.createLinearGradient(0,0,0,108)
  g.addColorStop(0,'#3c3436');g.addColorStop(.42,accent);g.addColorStop(1,'#282431')
  c.fillStyle=g;c.fillRect(0,0,224,108)
  c.fillStyle='#574943';c.fillRect(0,84,224,25)
  c.fillStyle='#75645f';c.fillRect(0,15,224,3)
  const lamp=i%3===0
  if(lamp){
    c.shadowBlur=23;c.shadowColor='#ffc471'
    c.fillStyle='#f6d69a';c.fillRect(62,12,53,11)
    c.shadowBlur=0
    c.fillStyle='#55433d';c.fillRect(85,0,5,14)
  } else {
    c.fillStyle='#61504b';c.fillRect(72,30,73,38)
    c.fillStyle='#bfad97';c.fillRect(75,33,67,32)
    c.fillStyle='#66484b';c.fillRect(77,38,59,25)
    c.fillStyle=accent;c.fillRect(83,39,47,19)
  }
  for(let j=0;j<4;j++){
    const x=Math.floor(16+r()*176)
    c.fillStyle='#483936';c.fillRect(x,59,15+r()*27,23)
    c.fillStyle='#735a56';c.fillRect(x+2,58,36,3)
  }
  for(const side of [0,1]){
    const end=(i%5===0?112:15+r()*66)
    for(let k=0;k<end;k++){
      const v=(Math.sin(k*.57)+1)*31+100
      c.fillStyle='rgb('+v+','+v+','+(v-11)+')'
      c.fillRect(side?224-k:k,4,1.1,100)
    }
  }
  if(i===3||i===6||i===9){
    const x=i===3?133:i===6?169:80
    const halo=c.createRadialGradient(x,59,3,x,59,41)
    halo.addColorStop(0,'#ffae43d7');halo.addColorStop(1,'#ff9e2000')
    c.fillStyle=halo;c.fillRect(x-42,18,84,81)
    c.fillStyle='#4c3119';c.fillRect(x-2,62,4,23)
    c.fillRect(x-10,82,20,3)
    c.fillStyle='#fff1ac';c.beginPath();c.moveTo(x-11,65);c.lineTo(x-6,51);c.lineTo(x+6,51);c.lineTo(x+11,65);c.fill()
  }
  if(i%3===1){
    c.fillStyle='rgba(148,144,138,.85)'
    for(let j=0;j<7+(i%6);j++)c.fillRect(0,4+j*4,224,2.4)
  }
}

export function artwork(){
  const canvas=document.createElement('canvas')
  const N=2048
  canvas.width=canvas.height=N
  const c=canvas.getContext('2d')
  c.fillStyle='#12101b';c.fillRect(0,0,N,N)
  const rects=new Map(),r=random(1982)
  let x=0,y=0,row=0
  function add(id,w,h,paint){
    if(x+w+4>N){x=0;y+=row;row=0}
    if(y+h+4>N)throw Error('Facade atlas overflow '+id)
    c.save()
    c.translate(x+2,y+2)
    c.beginPath();c.rect(0,0,w,h);c.clip()
    paint(c)
    c.restore()
    rects.set(id,[(x+3)/N,1-(y+h+1)/N,(x+w+1)/N,1-(y+3)/N])
    x+=w+4;row=Math.max(row,h+4)
  }
  for(const [key,look] of Object.entries(brands))add(key,396,104,c=>{
    c.scale(396/480,104/128);identity(c,key,look)
  })
  for(const [i,name] of ['MOTEL','HOTEL','MIRAGE','ARCADE','AZURE','CAFE','CINEMA','PALMS','CAPRI','WAVE','OPEN','TACOS'].entries()){
    add('blade-'+name,82,404,c=>{c.scale(82/92,404/448);blade(c,name,name==='MOTEL'?'#00ffe5':bright[(i+3)%8])})
  }
  const startX=x,startY=y,bladeHeight=row
  const plates=['AUTO LOANS','ATM','CONCIERGE','SECURITY','DISPATCH','FIRST AID','RECEPTION','MAILBOXES',
    'CLASSIC','COMET','BREAKFAST','BURGERS','COCKTAILS','LIVE MUSIC','RACING GEAR','FITTING ROOM']
  for(const [i,label] of plates.entries()){
    x=startX+i%4*248;y=startY+Math.floor(i/4)*99
    add('plate-'+label,241,92,c=>{
      const tint=['#e2c595','#acd6c9','#b5c6cf','#efb8a2'][(i>>1)%4]
      c.fillStyle=['#283442','#1f322d','#232334','#442b34'][(i>>1)%4]
      c.fillRect(0,0,241,92)
      c.fillStyle=tint
      c.fillRect(9,8,223,2);c.fillRect(9,82,223,2)
      text(c,label,120,43,i<8?35:47,tint,208,800,i>=8)
      text(c,'P O R T    A Z U R E',120,69,10,tint,224,500)
    })
  }
  x=0;y=startY+bladeHeight;row=0
  for(let i=0;i<8;i++)add('game'+i,164,145,c=>game(c,i,r))
  for(let i=0;i<8;i++)add('slot'+i,166,45,c=>fascia(c,i))
  x=0;y+=row;row=0
  for(let i=0;i<7;i++)add('shop'+i,280,157,c=>backdrop(c,i,r))
  x=0;y+=row;row=0
  for(let i=0;i<16;i++)add('room'+i,224,108,c=>office(c,i,r))
  x=0;y+=row;row=0
  for(let i=0;i<8;i++)add('kick'+i,132,126,c=>{
    const tint=bright[i],accent=bright[(i+3)%8]
    c.fillStyle='#120a11';c.fillRect(0,0,132,126)
    c.strokeStyle=tint;c.lineWidth=1.7
    c.shadowColor=tint;c.shadowBlur=4
    c.beginPath();c.arc(66,61,50,0,Math.PI*2);c.stroke()
    for(let j=0;j<11;j++){
      c.beginPath();c.moveTo(66,50)
      c.lineTo(66+Math.cos(j*.614)*63,54+Math.sin(j*.614)*55);c.stroke()
    }
    c.shadowBlur=0
    c.fillStyle='#170e1d';c.fillRect(30,12,72,88)
    c.fillStyle='#403737';c.fillRect(32,14,68,83)
    c.fillStyle='#15151d';c.fillRect(35,18,62,76)
    c.shadowBlur=4
    for(const x of [40,71]){
      c.fillStyle='#ff492f';c.fillRect(x,21,20,13)
      c.fillStyle='#ffbc5c';c.fillRect(x+6,25,9,5)
      c.fillStyle='#716159';c.fillRect(x+5,42,12,21)
      c.fillStyle='#21141c';c.fillRect(x+8,44,4,17)
      c.fillStyle='#3e3648';c.fillRect(x,71,20,19)
      c.fillStyle='#0f0a13';c.fillRect(x+2,75,16,13)
    }
    text(c,'PUSH   TO   PLAY',66,112,10,accent,94,900)
  })
  for(const [i,label] of ['PLAY','RUSH','OPEN','LATE','LIVE'].entries()){
    add('card-'+label,180,91,c=>{
      const tint=['#20cdff','#11edec','#ff3467','#f84426','#ed4bfd'][i]
      c.fillStyle='#0c0e19';c.fillRect(0,0,180,91)
      c.shadowBlur=12;c.shadowColor=tint;c.strokeStyle=tint;c.lineWidth=4
      c.beginPath();c.roundRect(6,6,168,79,18);c.stroke()
      text(c,label,90,48,61,tint,145,600,true)
      text(c,label,90,48,58,'#e4ffff',142,400,true)
    })
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return {map,uv:name=>{
    if(!rects.has(name))throw Error('Unknown sign '+name)
    return rects.get(name)
  },tint:name=>brands[name]?.[0]||'#ffd99d'}
}
