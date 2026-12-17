import {makeCar} from '../cars.js'
import {TAU} from '../world.js'
import {ink,night,metal,chalk,sun,pink,bark,ice,peach,sand,sign,rect,type,circle} from './studio.js'
import {bottle} from './objects.js'

function auto(s,kind,color,x,y,z,yaw){
  const car=makeCar(kind,color)
  car.root.position.set(x,y,z)
  car.root.rotation.y=yaw
  s.scene.add(car.root)
  return car
}
function showcar(s,{x,z,variant:sd}){
  const {box,post,panel}=s
  const color=sd<0?0xe82e52:0x48ccbd
  const trim=sd<0?pink:ice
  post(x,.021,z,2.633,.154,ink,2.633,32)
  post(x,.175,z,2.653,.063,trim,2.653,32)
  post(x,.239,z,2.653,.047,metal,2.653,32)
  post(x,.286,z,2.556,.022,0x364162,2.556,32)
  auto(s,sd<0?'comet':'classic',color,x,.313,z,Math.PI-sd*.435)
  const px=x+sd*1.35
  box(px,.025,z+2.1,.459,.126,.382,night)
  post(px,.135,z+2.1,.051,.818,metal)
  box(px,.953,z+2.1,1.223,.506,.157,night)
  panel(sign(s,sd<0?'COMET':'CLASSIC',trim),px,.99,z+2.19,1.189,.43)
  s.glow(x,.469,z+1.932,trim,4.5,.364)
}

function lift(s,{x,z,w,d}){
  const {box,post}=s
  for(const sd of [-1,1]){
    const u=x+sd*(w*.5-.174)
    box(u,.026,z,.376,.144,1.34,ink)
    box(u,.173,z,.34,2.945,.527,pink)
    box(u,.473,z+.268,.176,2.376,.072,night)
    box(u,1.146,z+.313,.197,.371,.113,sun)
    for(let j=0;j<3;j++)box(u,1.188+j*.108,z+.371,.121,.042,.052,j===1?pink:ink)
    box(x+sd*.864,.486,z,.629,.186,d,metal)
    box(x+sd*.864,.518,z+d*.5,.626,.141,.104,sun)
    box(x+sd*1.1,.461,z,.721,.174,.373,pink)
  }
  const car=auto(s,'sedan',0xec8b2b,x,.673,z,Math.PI)
  car.shadow.visible=false
  s.shadow(x,z,5.12,8.38)
  for(let i=0;i<12;i++)box(x-1.4+i*.24,.016,z+d/2+.12,.146,.031,.267,i%2?sun:ink,.423)
}

function tires(s,{x,z}){
  const {post}=s
  for(let j=0;j<3;j++){
    const u=x+(j===0?0:j===1?-.54:.54), v=z+(j===0?-.455:.472)
    for(let i=0;i<6-j*2;i++){
      const y=.041+i*.243
      post(u,y,v,.433,.216,0x22223b,.433,16)
      post(u,y+.091,v,.443,.046,0x37364b,.443,16)
      post(u,y+.216,v,.374,.023,ink,.374,16)
      if(i===5-j*2){
        post(u,y+.235,v,.268,.014,metal,.268,14)
        post(u,y+.25,v,.135,.014,ink,.135,12)
      }
    }
  }
}
function drums(s,{x,z}){
  for(const sd of [-1,1]){
    const u=x+sd*.303,v=z+sd*.362,col=sd>0?pink:0x405bd3
    s.post(u,.021,v,.363,.948,col,.363,14)
    for(const y of [.025,.307,.666,.949])s.post(u,y,v,.379,.047,metal,.379,14)
    s.post(u,.988,v,.348,.016,col,.348,14)
    s.post(u+.166,1.003,v,.075,.047,night)
    s.box(u,.426,v+.345,.305,.167,.044,chalk)
  }
}
function tools(s,{x,z,w,d}){
  const {box}=s
  box(x,.04,z,w,1.09,d,0xb93b55)
  box(x,1.092,z,w,.104,d+.069,metal)
  for(let i=-1;i<=1;i++){
    const u=x+i*1.269
    for(let j=0;j<4;j++){
      const y=.107+j*.236
      box(u,y,z+d/2,1.169,.201,.057,0xdd465a)
      box(u,y+.091,z+d/2+.051,.61,.042,.076,chalk)
    }
  }
  for(let i=0;i<5;i++)bottle(s,x+.54+i*.249,1.198,z,i%2?pink:0x4844c6)
  box(x,1.238,-4.845,w,2.174,.132,night)
  for(let i=0;i<14;i++){
    const u=x+(i-6.5)*.242,y=2.088+(i%3)*.152
    box(u,y,-4.688,.054,.449,.061,metal)
    if(i<7){
      box(u,y+.401,-4.671,.17,.09,.071,metal)
      box(u,y+.443,-4.644,.076,.058,.031,night)
    }else{
      box(u,y-.241,-4.691,.088,.308,.11,peach)
      box(u,y+.426,-4.688,.094,.054,.079,chalk)
    }
  }
  box(x,3.054,-4.67,w,.045,.13,sun)
  s.glow(x,2.827,-4.21,sun,4,.575)
}

function money(s,{x,z,w,d}){
  const {box}=s
  for(const sd of [-1,1])box(x+sd*.81,.143,z,.131,.639,d-.11,sun)
  for(const y of [.175,.76]){
    box(x,y,z,w,.076,d,bark)
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){
      const u=x-.7+i*.464,v=z+(j-.5)*.51
      for(let b=0;b<1+((i+j)%3);b++){
        const h=y+.076+b*.112
        box(u,h,v,.386,.106,.236,y>.2?0x63b592:sun)
        box(u,h+.002,v,.083,.108,.247,chalk)
      }
    }
  }
}
function vault(s,{x,z,w,d}){
  const {box,beam}=s
  const front=z+d/2,cy=1.495
  box(x,0,z,w,2.957,d,0x425571)
  for(const [r,depth,col] of [[1.39,.02,ink],[1.303,.068,sun],[1.247,.097,metal],[.841,.136,0x435577],[.604,.164,night],[.285,.211,sun]]){
    beam([x,cy,front],[x,cy,front+depth],r,r,col,24)
  }
  for(let j=0;j<12;j++){
    const a=j*TAU/12,c=Math.cos(a),sn=Math.sin(a)
    beam([x+c,cy+sn,front+.117],[x+c,cy+sn,front+.19],.077,.077,night,8)
    if(j%2===0)beam([x,cy,front+.236],[x+c*.593,cy+sn*.593,front+.236],.042,.057,sun)
  }
}

function rope(s,{x,z}){
  const {post,beam}=s
  for(let i=-1;i<2;i++){
    const v=z+i*1.517
    post(x,.017,v,.172,.067,night)
    post(x,.084,v,.042,.821,sun)
    post(x,.903,v,.089,.155,sun)
    if(i<1)for(let j=0;j<8;j++){
      const a=j/8,b=(j+1)/8
      const p=t=>[x,.898-.22*Math.sin(t*Math.PI),v+t*1.517]
      beam(p(a),p(b),.037,.037,pink)
    }
  }
}

function seats(s,{x,z,w},room){
  const {box}=s
  for(const sd of [-1,1])box(x+sd*1.046,.027,z,.132,.505,.747,metal)
  box(x,.328,z,w,.096,.236,night)
  for(let i=-1;i<=1;i++){
    const u=x+i*(w/3),color=room.place.id==='clinic'?0x46a0b3:0x505f89
    box(u,.414,z,w/3-.096,.137,.746,color)
    box(u,.556,z-.369,w/3-.096,.676,.159,color)
    box(u,.989,z-.251,.436,.067,.096,metal)
    for(const side of [-1,1])box(u+side*.559,.646,z-.033,.043,.115,.689,metal)
  }
}
function water(s,{x,z,w,d}){
  const {box,post}=s
  box(x,.038,z,w,1.19,d,metal)
  box(x,.527,z+.18,w-.124,.574,.616,night)
  for(const sd of [-1,1])box(x+sd*.154,.899,z+.482,.091,.152,.117,sd>0?pink:ice)
  box(x,1.212,z,w+.036,.126,d+.011,chalk)
  post(x,1.326,z,.217,.213,0x239ed3,.332)
  post(x,1.522,z,.334,.493,0x46b7ea)
  for(const y of [1.642,1.876])post(x,y,z,.349,.062,0xa2ebef)
}

function meds(s,{x,z,w,d}){
  const {box}=s
  box(x,.034,z,w,2.39,d,0x8ea4bd)
  for(let j=0;j<5;j++){
    const y=.238+j*.4
    box(x,y,z+d/2,w,.059,.236,chalk)
    for(let i=0;i<16;i++){
      const u=x+(i-7.5)*.207,col=[0xdf6e7a,0x38b6a0,0x618dc2,0xffbb48][Math.floor(i/4)]
      box(u,y+.061,z+d*.5,.129,.263,.132,chalk)
      box(u,y+.082,z+d*.5,.133,.111,.139,col)
      box(u,y+.316,z+d*.5,.135,.032,.138,col)
    }
  }
  box(x,2.396,z,w+.093,.163,d+.15,chalk)
  box(x,2.622,z,.865,.246,.183,pink)
  box(x,2.313,z+.013,.248,.866,.193,pink)
}
function ward(s,{x,z}){
  const {box,post,glow,panel}=s
  box(x,.29,z,1.988,.311,3.273,metal)
  box(x,.6,z,1.947,.262,3.216,chalk)
  box(x,.818,z+.511,1.974,.152,2.011,0x65c7d4)
  box(x,.831,z-1.119,1.372,.198,.731,chalk)
  box(x,.326,z+1.579,2.073,.839,.122,metal)
  box(x,.65,z+1.639,1.942,.439,.077,chalk)
  for(const sd of [-1,1]){
    box(x+sd*.801,.049,z,.111,.311,2.941,night)
    post(x+sd*1.321,.019,z-.789,.053,2.433,metal)
  }
  box(x+1.319,1.869,z-.88,.23,.409,.125,ice)
  box(x+1.319,2.284,z-.88,.373,.087,.097,metal)
  box(x-1.331,1.388,z-.604,1.062,.856,.318,night)
  const ecg=s.canvas(72,54,(c,width,height)=>{
    rect(c,0,0,width,height,ink)
    for(let i=0;i<72;i++){
      const dx=i%23
      const pulse=dx<5?dx*1.29:dx===7?-14:dx===8?16:0
      rect(c,i,31+pulse,1.2,dx===7?26:2,ice)
    }
    type(c,'78',36,5,1.37,ice)
  })
  panel(ecg,x-1.33,1.438,z-.436,.946,.711)
  glow(x-1.33,1.759,z-.315,ice,1.51,.821)
}

function desk(s,{x,z,w,d}){
  const {box,post}=s
  box(x,.086,z,w-.079,.793,d-.103,0x7f4a53)
  box(x,.859,z,w,.109,d,peach)
  box(x-.393,.969,z-.139,.742,.674,.589,metal)
  box(x-.393,1.038,z+.166,.626,.488,.071,ink)
  for(let i=0;i<6;i++)box(x-.65+.021*(i%3),1.123+i*.051,z+.203,.105+.061*(i%3),.016,.015,ice)
  box(x-.382,.972,z+.412,.807,.052,.286,metal)
  for(let i=0;i<4;i++)box(x+.51,.973+.018*i,z-.082,.611,.018,.796,i%2?chalk:0xedb181,i*.069)
  post(x+.869,.969,z+.356,.119,.35,night,.136)
  post(x+.869,1.311,z+.356,.146,.041,chalk)
}
function filing(s,{x,z,w,d}){
  const {box}=s
  box(x,0,z,w,2.293,d,0x29324a)
  for(let i=0;i<4;i++){
    box(x,.117+.526*i,z+d/2,w-.113,.478,.055,metal)
    box(x,.337+.526*i,z+d/2+.037,.352,.109,.027,chalk)
    box(x,.183+.526*i,z+d/2+.071,.403,.057,.089,night)
  }
}

export function civicDetails(s,room){
  if(room.place.id==='police'){
    const board=s.canvas(132,84,(c,w,h)=>{
      rect(c,0,0,w,h,night)
      rect(c,3,3,w-6,h-6,0xac7657)
      for(let i=0;i<6;i++){
        const u=8+i%3*39,v=7+Math.floor(i/3)*36
        rect(c,u,v,34,31,i%2?peach:chalk)
        circle(c,u+13,v+12,6,night)
        rect(c,u+6,v+17,14,6,night)
        rect(c,u+5,v+25,22,2,bark)
        circle(c,u+16,v+2,2,pink)
      }
    })
    s.panel(board,4.484,1.255,-5.079,3.663,2.276)
    s.panel(sign(s,'WANTED',sun),4.497,3.221,-5.051,2.471,.526)
    s.panel(sign(s,'AZURE PD',ice),-4.041,2.67,-5.022,3.077,.797)
  }
}

export const service={showcar,lift,tires,drums,tools,money,vault,rope,seats,water,meds,ward,desk,filing}
