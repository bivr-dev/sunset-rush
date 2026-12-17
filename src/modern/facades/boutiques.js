import {face,finish as mat} from './mesh.js'
import {carbon,nickel,silver,pink,milk,screen,ring} from './industrial.js'

const drinks=new Set(['PIZZA','TACOS','SUNDOWN','CHILL','PIER 96','COFFEE','PALM BAR','HOT DOGS'])
const records=new Set(['RECORD','RECORDS','NOVA','CINEMA','VIDEO'])
const glassLine=.042
const depth=.967

// Keep the same footprint. This rebuilds just the street face as shallow
// lit displays, without removing either side of the adjacent corner shop.
export function boutique(lot){
  return !lot.front&&!lot.near&&!lot.games&&(lot.kind==='commercial'||lot.kind==='walkup')
}

export function bays(shell,lot){
  const {w,d,wall,brick,base,main}=lot
  const f=face(shell,lot,main)
  const lateral=main%2
  const height=Math.min(base-1.43,3.54)
  const finish=brick?mat.brick:mat.shield
  const [cx,,cz]=f.origin(0,0,-((lateral?w:d)+depth)*.5)
  const width=f.length
  shell.box(cx,.068,cz,lateral?w-depth:w,base-.071,lateral?d:d-depth,wall,finish)
  f.box(0,.068,-depth*.5,width,.163,depth,nickel,mat.alloy)
  f.box(0,height-.036,-depth*.5,width,base-height+.033,depth,wall,finish)
  const sill=.231,lintel=height-.036
  f.box(0,sill,-depth*.5,2.765,lintel-sill,depth,wall,finish)
  for(const dir of [-1,1])f.box((width*.5-.238)*dir,sill,-depth*.5,.476,lintel-sill,depth,wall,finish)
}

function pharmacy(d,x,w,h,near){
  if(near){
    const tint='#67ffae'
    d.box(x,1.173,-.343,1.644,1.63,.148,carbon,mat.fret)
    d.panel(x,1.371,-.259,.393,1.203,tint,mat.tube,2.27)
    d.panel(x,1.774,-.258,1.186,.398,tint,mat.tube,2.27)
    d.panel(x,2.617,-.255,1.297,.028,milk,mat.led,1.249)
    d.box(x,2.798,-.376,.063,h-2.798,.061,nickel,mat.alloy)
    return
  }
  const accent=['#206f63','#d08754','#ab4676','#387e8a']
  const width=Math.min(w-.47,3.457)
  for(let i=0;i<2;i++){
    const y=1.147+i*.631
    d.box(x,y,-.411,width,.084,.314,nickel,mat.alloy)
    d.panel(x,y+.046,-.251,width-.069,.024,'#94e8c1',mat.tube,1.38)
    for(let j=0;j<9;j++){
      const u=x+(j-4)*width*.105
      const size=(j+i)%4===0?.368:.241
      d.panel(u,y+.084,-.341,.232,size,'#e6dabc',mat.tube,.661)
      d.panel(u,y+.124,-.335,.229,.062,accent[(i+j)%4],mat.tube,.723)
    }
  }
}

function diner(d,x,w,h,art,dir,name){
  const spread=Math.min(w*.244,1.429)
  for(const sign of [-1,1]){
    const u=x+spread*sign
    d.box(u,.276,-.338,.516,.476,.373,'#8a3f31',mat.shield)
    d.box(u,.751,-.338,.599,.096,.421,silver,mat.alloy)
    d.box(u,2.491,-.401,.036,h-2.491,.031,silver,mat.alloy)
    d.box(u,2.446,-.396,.569,.092,.33,milk,mat.tube,1.874)
  }
  d.box(x,1.024,-.496,w-.422,.16,.644,'#875439',mat.alloy)
  d.panel(x,1.047,-.169,w-.648,.024,'#ff8045',mat.led,1.236)
  const label=dir>0?'card-OPEN':name==='COFFEE'?'plate-BREAKFAST':name==='PALM BAR'?'plate-COCKTAILS':'card-LATE'
  d.panel(x,1.994,-.417,1.513,.594,'#fff',mat.sign,1.038,art.uv(label))
}

function music(d,x,w,art,dir){
  if(dir>0){
    const width=Math.min(w-.223,4.804)
    d.box(x,.436,-.481,width+.152,width*.563+.163,.312,nickel,mat.alloy)
    screen(d,art,'nova',x,.521,-.31,width,width*.563,1.76,mat.nova)
    return
  }
  ring(d,x,1.924,-.347,.953,.863,0,pink,mat.led,1.763)
  ring(d,x,1.924,-.376,.927,0,.122,carbon,mat.alloy)
  ring(d,x,1.924,-.314,.346,.07,0,'#ff7c56',mat.tube,1.396)
  for(let sign of [-1,1]){
    const u=x+sign*Math.min(w*.367,1.798)
    d.box(u,.617,-.512,.53,2.344,.269,carbon,mat.fret)
    for(let i=0;i<3;i++)d.panel(u,.768+i*.767,-.373,.373,.047,pink,mat.led,1.321)
  }
}

export function displayBay(f,d,g,x,w,h,art,name,dir,i,count,seed){
  const chemist=name==='PHARMACY'
  const musicHall=records.has(name)
  const cafe=drinks.has(name)
  const near=dir<0?i===count-1:i===0
  const variant=(seed+(dir<0?3:0)+i)%7
  const panel=chemist?(near?0:6):musicHall?(near?3:5):cafe?(near?1:0):variant
  const tint=chemist?'#55feca':musicHall?pink:cafe?'#ffb06a':art.tint(name)
  f.panel(x,.226,-depth+.019,w-.023,h-.238,chemist?'#94fbd4':musicHall?'#c291ec':'#e0d5c8',mat.panel,variant*.093,art.uv('shop'+panel))
  f.box(x,.148,.046,w,.124,.194,nickel,mat.shield)
  // Keep the central glass free of mullions across the main display.
  if(!(musicHall&&!near)){
    const offset=(chemist||cafe)&&near?dir*w*.327:0
    f.box(x+offset,.259,.012,.069,h-.296,.088,nickel,mat.alloy)
  }
  d.box(x+w*.5,.177,-depth*.5,.157,h-.188,depth+.104,carbon,mat.shield)
  g.panel(x,.266,glassLine,w-.063,h-.301,'#858cac',mat.polish,.307+.047*variant)
  d.panel(x,h-.277,.053,w-.152,.039,tint,mat.tube,1.218)
  d.panel(x,.361,.055,w-.21,.043,tint,mat.tube,.897)
  d.box(x,h-.117,-.572,w-.341,.054,.144,tint,mat.tube,1.71)
  if(chemist)pharmacy(d,x,w,h,near)
  else if(near&&cafe)diner(d,x,w,h,art,dir,name)
  else if(!near&&musicHall)music(d,x,w,art,dir)
  else{
    const off=x+dir*(w*.5-1.389)
    const promo=cafe?0:musicHall?2:(seed+i)%3
    if((seed+i)%2||cafe){
      d.box(off,.317,-.479,1.471,h-.628,.413,carbon,mat.alloy)
      screen(d,art,'ad'+promo,off,.418,-.257,1.342,h-.879,1.457)
    }else{
      d.box(off,1.736,-.545,1.513,.724,.233,carbon,mat.shield)
      d.panel(off,1.778,-.407,1.38,.622,'#fff',mat.sign,1.454,art.uv(musicHall?'card-LIVE':'card-OPEN'))
      d.box(off,2.443,-.513,.067,h-2.437,.079,nickel,mat.alloy)
    }
  }
}

