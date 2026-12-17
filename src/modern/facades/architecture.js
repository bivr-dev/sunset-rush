import {places} from '../../places/index.js'
import {random} from '../../world.js'
import {face,finish as mat} from './mesh.js'
import {levels} from './blocks.js'
import {communicationsHub} from './landmarks.js'
import {ground,blade} from './shops.js'
import {tower,residence,shed,freight,lotParking} from './districts.js'

const beach=[
  ['#843045','#df8c77'],['#164759','#90becd'],['#495165','#d87d47'],
  ['#374257','#a8afbc'],['#242952','#9d8eba'],['#674263','#d794a5']
]
const inland=[
  ['#32333e','#7f92ae'],['#573c3d','#b05a38'],['#335062','#aac6cf'],
  ['#682e36','#c5594b'],['#38324a','#aa9195'],['#3d434a','#918d89']
]
const frame='#101224'

export function lotsFor(city){
  return city.root.userData.lots.map((l,i)=>{
    const seed=(l.block*13+i*15241)>>>0
    const coastal=l.district==='ocean'
    const near=l.x>-36&&Math.abs(l.z-125)<3
    const games=l.x>-36&&Math.abs(l.z-66)<3
    const tall=l.kind==='tower'||l.kind==='landmark'
    const deco=near||games||['hero','second','hotel'].includes(l.kind)
    const brick=l.kind==='walkup'||(l.kind==='commercial'&&seed%8===4)
    const p=places.find(p=>Math.abs(l.x+p.side*l.w*.5-p.wall)<.02&&Math.abs(p.z-l.z)<l.d*.5)
    const front=p?{...p,u:(l.z-p.z)*p.side,face:p.side===1?1:3}:null
    const palette=coastal?beach:inland
    let [wall,trim]=palette[(seed>>8)%palette.length]
    if(near||games||l.kind==='hero'){
      wall=games?'#2e354d':'#633040'
      trim=games?'#66869f':'#84546d'
    }
    if(front?.id==='club'){wall='#52285d';trim='#ae6aae'}
    if(front?.id==='clinic'){wall='#426b80';trim='#cee1da'}
    if(front?.id==='police'){wall='#273356';trim='#839bbc'}
    if(front?.id==='store'){wall='#166761';trim='#4ca185'}
    if(front?.id==='villa'){wall='#494054';trim='#c69073'}
    const h=l.footprint[0]?.h||.15
    const base=near?5.48:games?6.19:tall?5.49:l.kind==='home'?4.21:Math.min(5.08,h-.88)
    return {...l,seed,coastal,near,games,tall,deco,brick,front,wall,trim,h,base}
  })
}

function band(m,lot,y,height,r,color,finish=mat.shield){
  m.box(lot.x,y,lot.z,lot.w+2*r,height,lot.d+2*r,color,finish)
}

function roof(layers,lot,y){
  const {shell:m,ornament:d}=layers
  const {x,z,w,trim,h}=lot
  const allowed=h-y
  if(allowed<.29)return
  const storey=Math.min(2.19,allowed*.71)
  m.box(x,y,z,5.05,storey,4.42,'#535567',mat.shield)
  m.box(x,y+storey,z,5.36,.17,4.74,trim,mat.shield)
  const mast=allowed-storey-.18
  if(mast>.31){
    m.box(x,y+storey+.12,z,.14,mast-.05,.14,'#847973',mat.metal)
    m.box(x,h-.195,z,.21,.192,.215,'#ff311a',mat.tube,1.85)
  }
  if(allowed<1.08)return
  for(const dir of [-1,1]){
    const a=x+dir*w*.27,b=z+dir*lot.d*.19
    d.box(a,y,b,2.96,.88,1.798,'#484959',mat.radiator)
    d.box(a,y+.88,b,3.081,.145,1.97,trim,mat.metal)
    d.box(a,y+.99,b,.948,.082,.948,'#3e3b3b',mat.metal)
  }
}

function midrise(layers,lot,art,r){
  const {shell:m,ornament:d}=layers
  const {x,z,w,h,wall,trim,base}=lot
  const hero=lot.near||lot.games
  const count=hero?5:Math.max(0,Math.floor((h-base-1.027)/3.34))
  const step=hero?(lot.games?3.451:3.58):3.395
  const top=base+count*step
  band(m,lot,base-.102,.176,.206,trim)
  if(count>0){
    if(hero)m.box(x,base,z,w-1,top-base,lot.d-1,frame)
    else band(m,lot,base,top-base,0,wall,lot.brick?mat.brick:mat.shield)
    for(const side of [0,1,2,3]){
      const show=side===lot.main||side===lot.other||side===lot.front?.face
      const f=face(m,lot,side),detail=face(d,lot,side)
      if(hero&&show){
        communicationsHub(layers,lot,art,side,base,count,step,r)
      }else{
        if(hero)f.panel(0,base,.005,f.length,top-base,wall,mat.shield)
        levels(f,detail,art,lot,count,step,r,show)
      }
    }
  }
  const hCap=Math.max(.172,Math.min(.56,h-top-.186))
  band(m,lot,top+.033,hCap,.139,wall)
  band(m,lot,top+hCap,.146,.251,trim)
  if(hero||lot.deco)band(m,lot,top-.163,.171,.247,trim)
  roof(layers,lot,top+hCap+.147)
  if(lot.games)blade(face(m,lot,1),-lot.d*.5+2.1,6.081,10.886,1.914,'AURORA',art,1.992)
  else if(lot.front?.id==='club')blade(face(m,lot,1),-lot.d*.32,6.04,10.7,1.85,'MIRAGE',art,.68)
  else if(lot.front?.id==='arcade')blade(face(m,lot,1),lot.d*.28,5.38,9.803,1.839,'CAPRI',art,.63)
  else if(lot.kind==='hero')blade(face(m,lot,1),-lot.d*.32,5.58,9.32,1.91,'HOTEL',art,.77)
  else if(lot.deco&&lot.seed%4===1&&!hero)blade(face(m,lot,lot.main),lot.d*.296,5.53,7.297,1.573,'HOTEL',art)
  else if(lot.bladeName){
    const names={MOVIES:'CINEMA',GAMES:'ARCADE',ARCADE:'ARCADE',VIDEO:'CINEMA'}
    blade(face(m,lot,lot.main),-.25,5.18,7.7,1.655,names[lot.bladeName],art)
  }
}

export function renderLot(layers,lot,art){
  const r=random(lot.seed)
  if(lot.kind==='park')return lotParking(layers,lot)
  if(lot.kind==='containers')return freight(layers,lot,art,r)
  for(const side of [0,1,2,3]){
    const frontage=face(layers.glass,lot,side)
    frontage.tile(0,.124,.326,frontage.length,.67,'#160d1a',mat.contact,1.)
  }
  if(lot.kind==='warehouse')return shed(layers,lot,art)
  // The upper hotel floors step back from the storefront at the corner cornice.
  const upper=lot.near?{...lot,x:lot.x-.131,z:lot.z+.201,w:lot.w-.262,d:lot.d-.402}:lot
  ground(layers,lot,art,upper)
  if(lot.tall)return tower(layers,lot,art)
  if(lot.kind==='home')return residence(layers,lot,art)
  midrise(layers,upper,art,r)
}
