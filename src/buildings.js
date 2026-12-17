import { Group } from 'three'
import { createAtlas, styles } from './buildings/atlas.js'
import { BlockMesh } from './buildings/mesh.js'
import { random } from './world.js'
import { tank, stacks, crane, cornerFins, flowerBoxes } from './buildings/details.js'

const groundHeight = 4.9
const storeNames = ['COFFEE','MART','PIZZA','GAMES','NOODLES','DONUTS','VIDEO','RECORDS','SALON','AUTO','TACOS','HOT DOGS']
const coastNames = ['SURF CLUB','CAPRI','DRIFT','PALM BAR','PIER 96','SUNDOWN','SODA','CASCADE']
const bankNames = ['METRO','BAY BANK','ECHO','NOVA','AZURE','PACIFIC','UNION']
const freightNames = ['DOCK 07','MARINE','ICE','FREIGHT']
const decoStyles = ['sorbet','lagoon','custard','lilac','pearl']
const officeStyles = ['sea','sky','shadow','bronze']
const homeStyles = ['linen','periwinkle','salmon','white']
const brickStyles = ['peach','concrete','plum']
const industrialStyles = ['steel','sand','rust']
const marquees = new Map([[-144,'ARCADE'],[-48,'VIDEO'],[48,'MOVIES'],[144,'GAMES']])

function pick(r, a) {
  return a[Math.floor(r()*a.length)]
}

function faces(m, lot) {
  return [0,1,2,3].map(i=>m.wall(lot.x,lot.z,lot.w,lot.d,i))
}

function courses(m, lot, y, h, overhang, color) {
  m.box(lot.x, y, lot.z, lot.w+overhang*2, h, lot.d+overhang*2, color)
}

function floors(m, lot, y, count, key, variant = 0, story = 3.4) {
  if (!count) return y
  for (const f of faces(m,lot)) {
    const n = Math.max(1, Math.round(f.length/16))
    const width = f.length/n
    for (let i=0;i<n;i++) {
      const offset = (i+.5)*width-f.length/2
      for (let j=0;j<count;j+=3) {
        const rows = Math.min(3,count-j)
        const reflected = styles[key].kind === 'glass' ? (i + f.side + j/3) % 3 * 2 : 0
        const tile = key + (variant + reflected) + (rows < 3 ? ':' + rows : '')
        f.panel(offset,y+j*story,0,width,story*rows,tile)
      }
    }
  }
  const top = y + count * story
  m.surface(lot.x,top,lot.z,lot.w,lot.d,styles[key].shade)
  return top
}

function canopy(m, f, u, y, width, tile, depth = 1.46) {
  m.overhang=Math.max(m.overhang,depth)
  const p = f.point, a = u-width/2, b = u+width/2
  m.quad(p(a,y,depth),p(b,y,depth),p(b,y+.66,.02),p(a,y+.66,.02),4,'#fff',tile)
  m.quad(p(a,y,.02),p(b,y,.02),p(b,y,depth),p(a,y,depth),5,'#ffcca5')
  f.panel(u,y-.24,depth,width,.25,tile)
  for (const side of [a,b]) {
    const start=p(side,y,.02),end=p(side,y,depth),top=p(side,y+.66,.02)
    if (side===a) m.quad(start,end,top,top,0,'#f4cb96')
    else m.quad(end,start,top,top,0,'#f4cb96')
  }
}

function marquee(f, u, y, width, height, name, depth=.24) {
  f.box(u,y-.08,depth/2,width+.16,height+.16,depth,'#4e3153')
  f.panel(u,y,depth+.014,width,height,name,'#fff',6)
}

function shopfront(m, lot, style, name, r, stripe, hero = false) {
  const s = styles[style]
  m.box(lot.x,.07,lot.z,lot.w,groundHeight-.07,lot.d,s.shade,null,true)
  for (const f of faces(m,lot)) {
    const corner = f.side === lot.main || f.side === lot.other
    const n = Math.max(1, Math.round(f.length/11))
    const span = f.length/n
    const offset = Math.floor(r()*6)
    for (let i=0;i<n;i++) {
      const u=(i+.5)*span-f.length/2
      f.panel(u,.18,.035,span-.35,3.16,'shop'+((i+offset)%6),corner ? '#fff' : '#cbb8d9')
      if (corner) {
        const [x,,z]=f.point(u,0,.94)
        m.atlas.shops.push({x,z,span,side:f.side,display:(i+offset)%6})
      }
      if (corner && stripe!==null) canopy(m,f,u,2.82,span-.34,'stripe'+stripe)
      if (i) f.box(u-span/2,.08,.15,.48,groundHeight-.09,.4,s.trim)
    }
    if (corner) {
      for (let i=0;i<3;i++) f.box(0,3.77+i*.33,.09,f.length,.083,.16,i===1?s.accent:s.trim)
      f.box(0,.1,.06,f.length,.14,.17,'#624764')
      f.box(0,3.33,.12,f.length,.17,.35,s.accent)
      const label = f.side===lot.main ? name : (hero ? 'PALM BAR' : pick(r,storeNames))
      if (stripe===null) {
        f.box(0,3.09,.62,f.length,.24,1.44,s.trim)
        f.box(0,3.17,1.35,f.length,.11,.07,s.accent)
      }
      if (label) {
        const heroName = label==='Solana'
        const height = heroName ? 2.3 : 1.31
        const width = Math.min(f.length-.6, heroName ? 8.5 : Math.max(5.2,.91*label.length))
        marquee(f, heroName ? -5.35 : 0, heroName ? 3.14 : 3.44, width, height, label, heroName ? 1.39 : .45)
      }
    } else {
      f.box(0,3.31,.12,f.length,.1,.28,s.accent)
    }
  }
  courses(m,lot,groundHeight-.09,.24,.23,s.trim)
}

function roofUnit(m, x, y, z, w, h, d, color='#b69ba0') {
  m.box(x,y,z,w,h,d,color,'vents')
  m.box(x,y+h,z,w+.15,.1,d+.15,'#e1beb0')
}

function roofDetails(m, lot, y, r, small = false) {
  const { x,z,w,d } = lot
  roofUnit(m,x-w*.21,y,z-d*.22,3.1,1.2,2.35)
  if (!small) {
    m.box(x,y,z,5.6,2.13,4.9,'#ad828b')
    m.box(x,y+2.13,z,5.9,.18,5.2,'#efccaa')
    if (r()>.25) {
      m.box(x,y+2.26,z,.14,4.6,.14,'#553962')
      m.box(x,y+5.42,z,1.88,.09,.09,'#674065')
      m.box(x,y+6.79,z,.24,.22,.24,'#ff4145')
    }
    roofUnit(m,x+w*.21,y,z+d*.23,2.55,1.67,2.5)
  }
}

function bladeSign(f,u,y,width,height,name,standOff=.05) {
  const offset = width/2+standOff
  for (const h of [y+.4,y+height-.55]) f.box(u,h,(offset+.02)/2,.32,.18,offset+.04,'#423458')
  f.box(u,y,offset,.46,height,width,'#482046')
  f.box(u,y,offset+width/2,.32,height,.09,'#ffb973')
  f.box(u,y,offset+width/2+.05,.12,height,.045,'#f6316f')
  for (const du of [-.245,.245]) f.blade(u+du,y,offset,width,height,'blade'+name)
}

function balconies(f, startY, count, width, u, trim) {
  for (let i=0;i<count;i++) {
    const y=startY+i*3.4
    f.box(u,y,.59,width,.2,1.28,trim)
    f.panel(u,y+.2,1.21,width,1.07,'rails')
    for (const sign of [-1,1]) f.box(u+sign*(width-.17)/2,y+.18,.62,.16,1.03,1.14,trim)
  }
}

function hotel(m, lot, r, hero, second) {
  const key = hero ? 'sorbet' : second ? 'lagoon' : pick(r,decoStyles)
  const s=styles[key]
  const stories = hero ? 4 : second ? 5 : 2+Math.floor(r()*4)
  const front = faces(m,lot)[lot.main]
  const name = hero ? 'Solana' : second ? 'CAPRI' : pick(r,coastNames)
  shopfront(m,lot,key,name,r,hero ? 0 : Math.floor(r()*4),hero)
  const top = floors(m,lot,groundHeight,stories,key,hero ? 0 : Math.floor(r()*2))
  for (let j=1;j<stories;j++) {
    const y=groundHeight+j*3.4
    courses(m,lot,y-.24,.16,.17,s.accent)
    courses(m,lot,y-.08,.25,.38,s.trim)
  }
  courses(m,lot,top-.12,.21,.48,s.trim)
  courses(m,lot,top+.09,.37,.17,s.accent)
  courses(m,lot,top+.46,.18,.34,s.trim)
  const {x,z,w,d}=lot
  const u = hero ? z-216 : (r()-.5)*front.length*.26
  const hasBlade = hero || second || r()<.45
  const crown = hero ? 2 : second ? 4.32 : 1.3+r()*3.4
  front.box(u,groundHeight,-.1,3.95,top+crown-groundHeight,.65,s.wall)
  for (const i of [-1,0,1]) {
    const h = top+crown+1-Math.abs(i)*1.26
    front.box(u+i,groundHeight,.25,.67,h-groundHeight,.22,s.trim)
    front.box(u+i,groundHeight+.3,.374,.29,h-groundHeight-.52,.056,s.accent)
  }
  if (hasBlade) {
    const length = hero ? 11.48 : Math.min(12.1,stories*3.4+1.27)
    const width = hero ? 2.96 : Math.min(length*.275,2.41)
    const label = hero ? 'HOTEL' : second ? 'PALMS' : pick(r,['MOTEL','CLUB','PALMS'])
    bladeSign(front,u,5.44,width,length,label,.446)
  }
  if (!hasBlade || hero || second) {
    const f=faces(m,lot)[lot.other]
    const wingWidth=f.length*.34
    for (const i of [-1,1]) balconies(f,groundHeight,stories,wingWidth,i*f.length*.24,s.trim)
    if (hero) balconies(front,groundHeight+.46,stories,8.5,-5.35,s.trim)
  }
  if (hero) flowerBoxes(front,-5.35,groundHeight+.46,stories)
  if (second) {
    cornerFins(m,lot,top,s)
    for (const dir of [-1,1]) flowerBoxes(faces(m,lot)[lot.other],dir*lot.w*.24,groundHeight,stories)
  }
  m.box(x,top+.07,z,w-.1,.48,d-.1,s.wall)
  roofDetails(m,lot,top+.55,r)
}

function billboard(f, y, name, width = 12) {
  const h = width*.4
  for (const i of [-1,1]) f.box(i*width*.29,y,-1.05,.26,h+1,.26,'#453556')
  f.box(0,y+1,-.77,width+.26,h+.26,.32,'#3c2c4b')
  f.panel(0,y+1.13,-.59,width,h,name,'#fff',6)
  f.box(0,y+.96,-.47,width+.45,.22,1.1,'#78617b')
  for (let i=-1;i<=1;i++) f.box(i*width*.32,y+1.19,.03,.96,.17,.17,'#ffe695')
}

function tower(m,lot,r,landmark) {
  const key = landmark ? 'shadow' : pick(r,officeStyles)
  const s = styles[key]
  const { x,z,w,d }=lot
  const name = landmark ? 'AZURE' : pick(r,bankNames)
  shopfront(m,lot,key,name,r,null)
  const form = landmark ? 2 : Math.floor(r()*3)
  const count = landmark ? 22 : 5+Math.floor(r()*13)
  const top = floors(m,lot,groundHeight,2,key,1,3.6)
  courses(m,lot,top-.25,.42,.26,s.trim)
  courses(m,lot,top+.17,.32,.06,s.shade)
  const shaft = {x,z,w:w-2.48,d:d-2.48}
  let y = floors(m,shaft,top+.48,count,key,form%2,3.8)
  for (let i=3;i<count;i+=4) {
    const h = top+.45+i*3.8
    courses(m,shaft,h-.55,.66,.12,s.shade)
    courses(m,shaft,h+.09,.16,.2,s.trim)
  }
  courses(m,shaft,y-.56,.58,.31,s.accent)
  courses(m,shaft,y+.02,.25,.35,s.trim)
  for (const face of faces(m,shaft)) {
    const n = form===1 ? 5 : 2
    for (let j=0;j<n;j++) {
      const u = (face.length-.51)*(j/(n-1)-.5)
      face.box(u,top+.49,.16,.57,y-top+.27,.48,s.accent)
      face.box(u,top+.49,.41,.18,y-top+.27,.04,s.trim)
    }
    if (face.side===lot.main || face.side===lot.other) {
      marquee(face,0,y-4.2,Math.min(13,face.length*.7),2.72,name,.64)
    }
  }
  if (form===2) {
    for (let i=0;i<3;i++) {
      const tier = {x,z,w:shaft.w*(.76-i*.24),d:shaft.d*(.76-i*.24)}
      const h=landmark ? 5.4 : 3.8
      m.box(x,y,z,tier.w,h,tier.d,s.shade)
      for (let j=0;j<3;j++) courses(m,tier,y+h-.36-j*.63,.23,.11,j===0?s.trim:s.accent)
      y+=h
    }
    m.box(x,y,z,.55,7,.55,s.trim)
    m.box(x,y+7,z,.18,4,.18,'#763752')
    m.box(x,y+11,z,.37,.41,.37,'#f82662')
  } else {
    roofDetails(m,shaft,y,r)
  }
}

function commercial(m,lot,r,bladeName) {
  const key = bladeName ? pick(r,decoStyles) : pick(r,[...brickStyles,...decoStyles])
  const s=styles[key]
  const name = bladeName === 'MOVIES' ? 'CINEMA' : bladeName || pick(r,storeNames)
  const n=bladeName ? 2 : Math.floor(r()*3)
  const front=faces(m,lot)[lot.main]
  shopfront(m,lot,key,name,r,bladeName ? null : Math.floor(r()*4))
  const top=floors(m,lot,groundHeight,n,key,0)
  courses(m,lot,top-.08,.35,.31,s.accent)
  courses(m,lot,top+.27,.36,.12,s.trim)
  if (bladeName) {
    front.box(0,3.41,.64,front.length-.7,1.73,1.58,'#4b2449')
    for (let j=-1;j<=1;j++) {
      front.box(0,4.25+j*.58,1.45,front.length-.6,.22,.15,'#fd4884')
      front.box(0,4.29+j*.58,1.53,front.length-.6,.06,.05,'#fff2a5')
    }
    marquee(front,0,3.47,9.88,1.62,name,1.6)
    bladeSign(front,0,5.23,2.65,9.78,bladeName)
    for (const i of [-1,1]) {
      front.box(i*4.55,5.15,.18,2.1,top-2.5,.77,s.wall)
      front.box(i*4.55,5.15,.57,1.4,top-2.45,.26,s.accent)
      front.box(i*4.55,5.15,.73,.44,top-2.43,.1,'#ffe8ae')
    }
  } else if (r()<.37) {
    billboard(front,top,pick(r,['ad0','ad1','ad2']))
  }
  roofDetails(m,lot,top,r,true)
}

function walkup(m,lot,r) {
  const key=pick(r,brickStyles)
  const s=styles[key]
  shopfront(m,lot,key,pick(r,storeNames),r,r()<.55 ? Math.floor(r()*4) : null)
  const stories = 2+Math.floor(r()*5)
  const top=floors(m,lot,groundHeight,stories,key,1)
  courses(m,lot,top-.54,.23,.11,s.shade)
  courses(m,lot,top-.31,.28,.28,s.trim)
  courses(m,lot,top-.03,.47,.14,s.wall)
  const f=faces(m,lot)[lot.main]
  const u=lot.w*.07
  balconies(f,groundHeight,stories,7.2,u,'#704761')
  for (let j=0;j<stories-1;j++) {
    const bottom=groundHeight+j*3.4
    for (const du of [-.46,.46]) f.box(u+du,bottom,1.33,.08,3.4,.09,'#37274b')
    for (let i=0;i<9;i++) f.box(u,bottom+.36*i,1.34,.92,.07,.09,'#4d3556')
  }
  if (r()<.3) billboard(f,top,'ad'+Math.floor(r()*3))
  else if (stories>=4) tank(m,lot.x+lot.w*.26,top,lot.z-lot.d*.23)
  roofDetails(m,lot,top,r)
}

function home(m,lot,r) {
  const key=pick(r,homeStyles), s=styles[key]
  const {x,z,w,d}=lot
  const count=1+Math.floor(r()*3)
  const top=floors(m,lot,.1,count,key,Math.floor(r()*2),3.7)
  const f=faces(m,lot)[lot.main]
  f.box(0,.08,.11,7.24,3.45,.28,s.wall)
  f.panel(0,.12,.26,4.8,2.71,'entry')
  f.box(0,2.8,.67,6.4,.21,1.39,s.accent)
  for(const sign of [-1,1]) f.box(sign*2.81,.1,1.15,.22,2.73,.22,s.trim)
  courses(m,lot,top-.2,.4,.59,s.trim)
  const roofY = top+.19
  const high = roofY+2.66
  for (const face of faces(m,lot)) {
    const l=face.length/2+.57
    const depth=(face.side%2?w:d)/2
    const span=face.length*.345
    const p=face.point
    m.quad(p(-l,roofY,.57),p(l,roofY,.57),p(span,high,-.31*depth),p(-span,high,-.31*depth),face.side,'#fff','roof')
  }
  m.surface(x,high,z,w*.69,d*.69,'#c05a5c','roof')
  m.box(x+w*.21,top,z+d*.18,1.24,3.9,1.36,s.wall)
  m.box(x+w*.21,top+3.86,z+d*.18,1.48,.29,1.61,s.accent)
  if (count>1) {
    balconies(f,3.81,count-1,8.81,0,s.trim)
    flowerBoxes(f,0,3.81,count-1)
  }
}

function warehouse(m,lot,r) {
  const key=pick(r,industrialStyles), s=styles[key]
  const {x,z,w,d}=lot
  const h=8+Math.floor(r()*4)
  m.box(x,.1,z,w,h,d,'#fff',key+'0',true)
  const fs=faces(m,lot)
  for (const side of [lot.main,lot.other]) {
    const f=fs[side], n=Math.max(2,Math.floor(f.length/7))
    const spacing=f.length/n
    for (let i=0;i<n;i++) {
      const u=(i+.5)*spacing-f.length/2
      f.panel(u,.13,.03,spacing*.85,4.5,'roll'+(i%4+1))
      f.box(u,4.82,.58,spacing-.2,.18,1.31,s.accent)
    }
  }
  for (const f of fs) {
    f.box(0,5.6,.05,f.length,.32,.14,s.trim)
    if (f.side%2) {
      const p=f.point
      m.quad(p(-d/2,h,0),p(d/2,h,0),p(0,h+3,0),p(0,h+3,0),f.side,s.accent)
      f.panel(0,h+.39,.04,3.33,1.17,'vents')
    } else {
      const p=f.point
      m.quad(p(-w/2-.4,h,.6),p(w/2+.4,h,.6),p(w/2+.4,h+3,-d/2),p(-w/2-.4,h+3,-d/2),f.side,'#674d64')
    }
  }
  marquee(fs[lot.main],0,5.85,10,2.12,pick(r,freightNames))
  if (x < -450 && z<240) stacks(m,lot,h+2.47)
  else if (x>-340 && (z>300 || x<-300 && z<226)) crane(m,lot,h+2.41)
  else for (const dx of [-4,4]) roofUnit(m,x+dx,h+2.44,z,3.21,1.27,4.7)
}

function containers(m, lot, r) {
  m.surface(lot.x,.128,lot.z,22.9,13.1,'#fff','contact')
  const colors = ['#ea595a','#38a7ae','#ffd071','#6689bd','#e68942','#eee2ce']
  for (let i=0;i<3;i++) for (let j=0;j<2;j++) {
    const x = lot.x + (j-.5)*11, z = lot.z + (i-1)*4
    const n = 1+Math.floor(r()*3)
    m.solid(x,z,10.5,3.7,.12+n*3.55,false)
    for (let k=0;k<n;k++) {
      const y=.12+k*3.55, tint=pick(r,colors)
      m.box(x,y,z,10.5,3.55,3.7,tint,'container',k===0)
      for (const face of [1,3]) {
        const f=m.wall(x,z,10.5,3.7,face)
        f.panel(0,y,.03,3.7,3.55,'end',tint)
      }
    }
  }
}

function carpark(m,lot) {
  const { x,z,w,d }=lot
  m.surface(x,.129,z,w,d,'#725c78')
  const slots = Math.floor(w/3.55)-1
  for (const dir of [-1,1]) {
    const pz=z+(d/2-3.8)*dir
    m.surface(x,.134,pz+dir*2.6,slots*3.55+.16,.15,'#f3c492')
    for (let i=0;i<=slots;i++) {
      m.surface(x+(i-slots*.5)*3.55,.134,pz,.16,5.23,'#f3c492')
    }
  }
}

function buildLot(m, lot, r) {
  m.overhang=0
  const {kind} = lot
  if (kind==='park') return carpark(m,lot)
  if (kind==='containers') return containers(m,lot,r)
  const firstVertex=m.vertices.length
  if (kind==='hero' || kind==='second' || kind==='hotel') hotel(m,lot,r,kind==='hero',kind==='second')
  else if (kind==='tower' || kind==='landmark') tower(m,lot,r,kind==='landmark')
  else if (kind==='walkup') walkup(m,lot,r)
  else if (kind==='warehouse') warehouse(m,lot,r)
  else if (kind==='home') home(m,lot,r)
  else commercial(m,lot,r,lot.bladeName)
  let height=0
  for (let i=firstVertex+1;i<m.vertices.length;i+=3) height=Math.max(height,m.vertices[i])
  m.solid(lot.x,lot.z,lot.w,lot.d,height)
}

function plan(block,r) {
  const { x,z,w,d,district }=block
  const lots = []
  for (const east of [true,false]) {
    for (const north of [true,false]) {
      const sx=east ? 1 : -1, sz=north ? -1 : 1
      const a=east ? 1 : 3, b=north ? 2 : 0
      let wLot=22+r()*6, dLot=21+r()*7, main=r()<.5?a:b
      let kind='commercial', bladeName
      if (district==='ocean') {
        main=a
        kind=east || r()<.45 ? 'hotel' : pick(r,['commercial','park','walkup'])
        if (east && north && z===240) {
          kind='hero'
          wLot=25.6
          dLot=26.4
        }
        if (east && !north && z===144) kind='second'
      } else if (district==='harbor') {
        kind=east && north ? 'warehouse' : pick(r,['warehouse','containers','commercial','park'])
        if (kind==='containers') wLot=24
      } else if (district==='heights') {
        kind=r()<.88 ? 'home' : 'commercial'
        wLot-=r()*7
        dLot-=r()*8
      } else if (district==='downtown') {
        kind=east && !north ? 'tower' : pick(r,['tower','walkup','tower','commercial','park'])
        if (x===-240 && z===-48 && east && !north) kind='landmark'
      } else if (district==='market') {
        if (east && north) {
          if (x>-480) {
            bladeName=marquees.get(z)
            main=1
          }
        } else kind=pick(r,['commercial','park','walkup','commercial'])
      } else kind=pick(r,['walkup','commercial','walkup','park','home'])
      const margin=kind==='hero'?1.5:kind==='home'?2.5:.96
      const cx=x+(w/2-wLot/2-margin)*sx
      const cz=z+(d/2-dLot/2-margin)*sz
      lots.push({ x:cx,z:cz,w:wLot,d:dLot,main,other:main===a?b:a,kind,bladeName })
    }
  }
  return lots
}

export function buildBuildings(blocks) {
  const root=new Group(), solids=[]
  const atlas=createAtlas()
  root.userData.shops=atlas.shops=[]
  const lots=root.userData.lots=[]
  for (const block of blocks) {
    const m = new BlockMesh(atlas,solids)
    const r=random(block.seed)
    for (const lot of plan(block,r)) {
      const start=solids.length
      buildLot(m,lot,r)
      lots.push({...lot, district:block.district, block:block.seed, footprint:solids.slice(start)})
    }
    root.add(m.finish())
  }
  return { root,solids }
}
