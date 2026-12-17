import * as T from 'three'
import {Batch,flat} from '../art.js'
import {chalk,pink,ink,night,bark,metal,ice,peach,sand,sun,type,rect,gradient,circle,sign} from './studio.js'
import {tin,bottle,snacks,rug} from './objects.js'

function bed(s,{x,z,w,d},room){
  const {box,post}=s
  const {id}=room.place
  const color=room.theme.accent??room.place.color
  const blanket=room.theme.cover??(id==='villa'?0x456589:id==='house'?0x328e89:0xd94d68)
  const frame=id==='villa'?0x452d45:0x8e4e58
  const top=z-d*.5
  box(x,.026,z,w-.25,.21,d-.24,night)
  box(x,.24,z,w,.24,d,frame)
  box(x,.46,z,w-.12,.228,d-.03,chalk)
  box(x,.39,top,w+.03,1.027,.152,frame)
  for(let i=-6;i<=6;i++)box(x+i*.196,.75,top+.091,.156,.562,.032,id==='villa'?0xcb764b:bark)
  box(x,1.404,top,w,.048,.178,color)
  for(const sd of [-1,1]){
    box(x+sd*.596,.687,top+.554,.94,.19,.546,0xfff0df,sd*.09)
    box(x+sd*.596,.846,top+.554,.886,.042,.519,chalk,sd*.09)
  }
  box(x,.634,z+.479,w-.049,.146,d-.916,blanket)
  box(x,.741,z-.437,w-.036,.119,.265,0xffdbbb)
  for(let i=0;i<3;i++)box(x,.78,z+1.43-.132*i,w-.061,.026,.052,i===1?sand:peach)
  box(x,.79,z+.18,w-.101,.021,.031,peach)
  rug(s,x,z+1.253,w+.63,2.48,color)
  // A swing-arm reading light above the pillow.
  const u=x-.892
  box(u,1.65,-5.068,.126,.47,.147,frame)
  box(u,1.81,-4.87,.065,.084,.488,sun)
  post(u,1.535,-4.626,.264,.313,peach,.129)
  post(u,1.49,-4.626,.117,.065,chalk)
  s.glow(u,1.602,-4.436,sun,2.37,1.22)
}

function wardrobe(s,{x,z,w,d},room){
  const {box,post}=s
  const finish=room.theme.furniture??(room.place.id==='villa'?0x5c4057:0x965961)
  const f=z+d*.5
  box(x,0,z,w,.134,d,night)
  box(x,.134,z,w,2.26,d,finish)
  box(x,2.381,z,w+.068,.094,d+.055,sand)
  for(const sd of [-1,1]){
    const u=x+sd*.646
    box(u,.228,f,1.231,2.069,.082,bark)
    box(u,.305,f+.051,1.061,1.88,.036,room.place.id==='villa'?0x956857:sand)
    for(let i=0;i<17;i++)box(u,.43+i*.098,f+.081,.907,.041,.025,finish)
    box(x+sd*.097,.931,f+.132,.048,.53,.077,sun)
  }
  for(const sd of [-1,1]){
    const u=x+sd*.047
    s.beam([u,1.933,f+.11],[u+sd*.341,1.748,f+.11],.026,.026,sun)
  }
  s.beam([x-.354,1.748,f+.111],[x+.354,1.748,f+.111],.026,.026,sun)
  post(x,1.887,f+.107,.023,.166,sun)
}
function tv(s,{x,z,w,d},room){
  const {box,glow,panel}=s
  const big=room.place.id==='villa'
  const f=z+d/2
  box(x,.05,z,w,.456,d,bark)
  box(x,.49,z,w+.042,.072,d+.042,chalk)
  box(x,.15,f,w-.11,.255,.034,ink)
  for(let j=0;j<11;j++)box(x-.924+j*.119,.163,f+.046,.081,.23,.046,[ice,pink,peach,sun,metal][j%5])
  box(x+.731,.212,f+.023,.581,.147,.065,metal)
  box(x+.712,.26,f+.073,.365,.042,.035,night)
  const skyline=s.canvas(104,66,(c,width,height)=>{
    gradient(c,width,height,0x7d398b,pink)
    circle(c,67,21,14,sun)
    for(let i=0;i<12;i++){
      const px=i*9
      const h=4+Math.round(s.rnd()*16)
      rect(c,px,39-h,7,h,0x3b2663)
      for(let u=0;u<h-1;u+=4)rect(c,px+2,38-u,2,1,ice)
    }
    rect(c,0,39,104,27,0x405097)
    for(let j=0;j<44;j++)rect(c,s.rnd()*101,39+s.rnd()*27,s.rnd()*13,1,j%2?ice:peach)
    type(c,'TV 7',18,6,1,chalk)
    rect(c,3,48,98,13,ink)
    type(c,'AZURE NEWS',51,51,1,chalk)
    for(let j=0;j<height;j+=3)rect(c,0,j,width,1,'#00082233')
  })
  box(x,.569,z,1.13,.103,.54,metal)
  box(x,.649,z,big?2.42:1.751,big?1.31:1.071,d-.1,ink)
  panel(skyline,x,.732,f-.032,big?2.233:1.526,big?1.137:.917)
  box(x+.573,.666,f-.043,.061,.039,.024,pink)
  glow(x,1.146,f+.098,ice,2.819)
  if(!big){
    for(const sd of [-1,1])s.beam([x,1.723,z],[x+sd*.379,2.145,z-.126],.015,.011,metal)
  }
}
function couch(s,{x,z,w,d},room){
  const {box}=s
  const premium=room.place.id==='villa'
  const cover=room.theme.cover??(premium?0xffebcd:room.place.id==='house'?0x407d97:0x3c928d)
  const sides=room.theme.furniture??(premium?0xc6756a:0x475878)
  for(const sd of [-1,1])for(const dir of [-1,1])box(x+sd*(w/2-.24),.018,z+dir*.384,.148,.184,.147,night)
  box(x,.2,z,w,.261,d,sides)
  box(x,.407,z+.44,w,.629,.227,sides)
  box(x,.967,z+.42,w,.101,.281,cover)
  for(const sd of [-1,1]){
    box(x+sd*(w/2-.129),.44,z,.258,.36,d,cover)
    box(x+sd*.563,.441,z-.094,1.082,.167,.821,cover)
    box(x+sd*.571,.623,z+.262,1.051,.454,.27,cover)
    box(x+sd*.934,.593,z-.024,.409,.303,.213,sd>0?pink:sun,sd*.42)
  }
}
function table(s,{x,z,w,d}){
  const {box}=s
  rug(s,x,z+.296,3.445,2.748,peach)
  for(const sd of [-1,1])box(x+sd*.591,.025,z,.082,.412,d-.13,night)
  box(x,.434,z,w,.078,d,sand)
  tin(s,x+.512,.513,z,pink,.072)
  box(x-.226,.513,z,.518,.062,.673,night,.11)
  box(x-.226,.576,z,.516,.016,.673,0x6099c7,.11)
  box(x-.25,.591,z+.025,.364,.009,.123,sun,.11)
  box(x+.219,.512,z+.226,.128,.056,.31,ink,-.28)
}
function dining(s,{x,z}){
  const {box,post}=s
  post(x,.06,z,.462,.08,night)
  post(x,.14,z,.09,.703,sand)
  post(x,.835,z,.855,.084,bark,.855,18)
  post(x,.918,z,.859,.036,peach,.859,18)
  snacks(s,x-.176,.955,z)
  bottle(s,x+.451,.955,z-.14,0x40917b)
  for(const side of [-1,1]){
    const u=x+side*1.021
    box(u,.032,z,.46,.486,.689,bark)
    box(u,.502,z,.604,.116,.719,0x4a938f)
    box(u+side*.268,.519,z,.1,.551,.709,bark)
    box(u+side*.268,.784,z,.116,.286,.611,sand)
  }
}

function hiFi(s,{x,z,w,d},room){
  const {box,beam,post}=s
  box(x,.039,z,w,1.06,d,0x6f4b5b)
  box(x,1.09,z,w,.072,d,sand)
  for(const dir of [-1,1]){
    const pz=z+dir*.91
    box(x,1.165,pz,.723,.853,.54,0x24213b)
    for(const y of [1.415,1.817]){
      const r=y>1.6?.113:.187
      beam([x+.359,y,pz],[x+.397,y,pz],r,r,metal,14)
      beam([x+.405,y,pz],[x+.416,y,pz],r*.733,r*.7,ink,14)
    }
    for(let i=0;i<11;i++){
      box(x+w*.49,.23,pz-dir*.063*i,.051,.615,.059,[night,pink,sun,ice,metal][i%5])
    }
  }
  box(x,1.164,z,w-.042,.134,1.116,night)
  post(x,1.304,z,.394,.036,metal,.394,20)
  post(x,1.345,z,.371,.012,ink,.371,20)
  post(x,1.362,z,.143,.013,pink)
  beam([x-.353,1.381,z-.417],[x-.061,1.384,z-.191],.029,.031,chalk)
  if(room.decor.stereo){
    const accent=room.theme.accent??0x72ffd8
    for(const side of [-1,1]){
      const v=z+side*.91
      box(x,2.018,v,.716,.323,.54,night)
      box(x,2.066,v,.736,.033,.557,accent)
      box(x,2.212,v,.71,.046,.572,pink)
      s.glow(x+.4,2.214,v,accent,1.57,1)
    }
    box(x,.238,z,.977,.638,1.08,ink)
    for(let j=0;j<13;j++){
      const v=z+(j-6)*.073
      box(x+.491,.292,v,.039,.041,.064,accent)
      for(let i=1;i<5;i++)
        if(i<=1+3*s.rnd())box(x+.49,.319+i*.098,v,.048,.058,.056,i>2?pink:ice)
    }
    s.panel(sign(s,'HI FI',accent),x+.497,.831,z,.985,.281,-Math.PI/2)
  }
}
function keyrack(s,{x,z}){
  const {box,panel,glow}=s
  box(x,.054,z,.393,2.387,1.349,night)
  box(x-.163,.17,z,.18,1.713,1.172,bark)
  panel(sign(s,'GARAGE',sun),x-.23,1.967,z,1.32,.405,Math.PI*.5)
  for(let i=0;i<4;i++){
    const pz=z+(i-1.5)*.225
    box(x-.316,1.461,pz,.107,.091,.114,sun)
    box(x-.33,1.29,pz,.044,.189,.055,metal)
    box(x-.334,1.271,pz,.09,.16,.116,[pink,sun,ice,peach][i])
  }
  box(x-.256,.611,z,.148,.205,.913,0x413047)
  box(x-.327,.669,z,.079,.064,.725,sun)
  glow(x-.36,1.704,z,sun,1.94,1)
}

function aquarium(s,{x,z,w,d}){
  const {box,glow}=s
  box(x,.04,z,w,.629,d,0x4d334a)
  box(x,.642,z,w,.115,d,sun)
  box(x,.756,z,w-.101,1.239,d-.071,0x3893b7)
  box(x,1.984,z,w,.113,d,night)
  box(x,1.954,z,w,.031,d,ice)
  const face=x-w/2
  for(const side of [-1,1])box(face,.716,z+side*(d/2-.063),.122,1.284,.088,night)
  for(let i=0;i<23;i++){
    const v=z+(s.rnd()-.5)*(d-.08)
    s.post(face-.01,.743,v,.055,s.rnd()*.224+.06,i%2?0x5ad490:0x183664,.018)
  }
  for(let i=0;i<6;i++){
    const shape=new Batch()
    shape.box(0,0,0,.085,.122,.216,[sun,pink,peach][i%3])
    shape.box(0,0,.121,.066,.083,.059,chalk)
    shape.box(0,0,.188,.064,.142,.077,sun)
    shape.box(-.042,.023,-.054,.014,.037,.038,ink)
    const fish=new T.Mesh(s.own(shape.geo()),s.own(flat()))
    s.scene.add(fish)
    s.animate(t=>{
      const a=1.124*i+t*(.55+i*.09)
      fish.position.set(face-.029,1.157+.34*(i%3)+.064*Math.cos(a*3),z+1.259*Math.sin(a))
      fish.scale.z=-Math.sign(Math.cos(a))
      fish.rotation.x=.146*Math.sin(a*4)
    })
  }
  glow(x-.76,1.33,z,ice,3.486,.86)
}
function cabinetFrame(s,{x,z,variant}){
  const yaw=variant*Math.PI/2,u=Math.cos(yaw),v=Math.sin(yaw)
  const at=(dx,dz)=>[x+dx*u-dz*v,z+dx*v+dz*u]
  return {
    at,
    box(dx,y,dz,w,h,d,c){
      const [px,pz]=at(dx,dz)
      s.box(px,y,pz,w,h,d,c,yaw)
    },
    plaque(text,color,y){
      const [px,pz]=at(0,.463)
      s.panel(sign(s,text,color),px,y,pz,1.137,.345,yaw)
    }
  }
}
function fridge(s,o,room,save){
  const {box,plaque,at}=cabinetFrame(s,o)
  const stocked=room.decor.mealDay!==save.day
  box(0,.028,0,1.155,2.208,.823,0x318e9d)
  box(0,.205,.305,1.083,1.602,.219,night)
  box(0,.361,.413,1.127,1.386,.036,0x30365d)
  for(let j=0;j<4;j++){
    const y=.368+j*.339
    box(0,y,.407,1.044,.042,.165,ice)
    for(let i=-2;i<=2;i++){
      if(!stocked&&(j===0||i===0&&j===1))continue
      const [x,z]=at(i*.185,.429)
      tin(s,x,y+.057,z,[pink,sun,0x35dfac,0xee6847][j],.077)
    }
  }
  for(const sd of [-1,1])box(sd*.529,.345,.435,.079,1.419,.052,chalk)
  box(0,1.798,.414,1.155,.391,.079,night)
  plaque(stocked?'JUICE':'CLOSED',stocked?ice:metal,1.821)
  box(0,.134,.441,.829,.132,.043,metal)
  const [x,z]=at(0,.637)
  s.glow(x,1.399,z,ice,1.496,1.322)
}
function bench(s,o,room,save){
  const {box,plaque,at}=cabinetFrame(s,o)
  const ready=room.decor.gearDay!==save.day
  box(0,.026,0,1.184,.826,.85,0x4e566e)
  for(let i=0;i<3;i++){
    box(0,.094+.231*i,.417,1.146,.207,.048,0x3a4359)
    box(0,.182+.231*i,.444,.36,.048,.062,metal)
  }
  box(0,.856,0,1.206,.095,.904,sand)
  box(0,.951,-.35,1.175,1.153,.106,night)
  for(const side of [-1,1]){
    box(side*.41,1.149,-.271,.072,.675,.067,sun)
    box(side*.41,1.781,-.27,.249,.072,.063,chalk)
    box(side*.143,1.736,-.269,.098,.216,.079,metal)
  }
  box(0,1.226,-.267,.522,.597,.078,ready?0x6b97b3:0x454356)
  for(let i=0;i<4;i++)box(0,1.291+i*.124,-.21,.496,.087,.061,ink)
  if(ready)for(let i=0;i<3;i++)box(0,.959+i*.082,.088,.56,.062,.368,metal)
  box(0,2.073,0,1.174,.402,.906,night)
  plaque('ARMOR',ready?sun:metal,2.102)
  const [x,z]=at(0,.363)
  s.glow(x,1.919,z,sun,1.324,.744)
}
export const living={bed,wardrobe,tv,couch,table,dining,keyrack,hiFi,aquarium,fridge,bench}
