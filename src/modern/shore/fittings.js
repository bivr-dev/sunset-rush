import {TAU} from '../../world.js'
import {Surface} from './mesh.js'
import {PaintedShell} from './metal.js'
import {stock} from './street-stock.js'

// Two shells of the moulded bench are bent from one continuous profile.
// The slot under the back rest and the hand grips remain open at the ends.
export function bench(near){
  const b=new PaintedShell()
  if(!near){
    b.box(0,.545,0,.583,.089,2.134,'@ceramic')
    b.box(-.038,.613,0,.487,.067,2.124,'composite')
    b.strut([.213,.706,0],[.312,1.157,0],.142,2.152,.087,2.141,'@ceramic')
    b.strut([.278,1.143,0],[.289,1.223,0],.12,2.107,.081,2.108,'alloy')
  }else{
    b.panel(-.004,.54,0,.617,.111,2.173,'@ceramic',.099,.021)
    b.panel(-.03,.583,0,.518,.068,2.11,'rubber',.082,.023)
    b.panel(.027,.473,0,.361,.052,1.961,'steel',.113,.016)
    b.strut([.224,.688,0],[.327,1.156,0],.112,2.169,.092,2.108,'@ceramic')
    b.strut([.287,1.15,0],[.308,1.218,0],.183,2.141,.107,2.044,'alloy')
    b.strut([.28,1.206,0],[.302,1.232,0],.106,2.014,.073,1.938,'ceramic')
    b.strut([.264,.717,0],[.317,.916,0],.084,2.044,.037,2.041,'steel')
    b.box(.302,.753,0,.052,.036,1.538,'rubber')
    b.box(.334,.755,0,.018,.013,1.416,'sill')
    for(const s of [-1,1]){
      b.panel(-.038,.624,s*.507,.488,.077,.986,'steel',.054,.018)
      for(let j=0;j<5;j++){
        const x=-.227+j*.096
        b.panel(x,.656-.013*Math.cos((j-2)*.65),s*.505,.086,.031,.951,0x795338,.036,.011)
      }
      b.strut([.168,.721,s*.509],[.252,1.137,s*.509],.102,.973,.089,.937,'composite')
      for(let j=0;j<5;j++){
        const x=.115+j*.016,y=.737+j*.079
        b.strut([x,y,s*.511],[x+.014,y+.071,s*.511],.036,.927,.032,.917,0xba8056)
      }
      b.box(.34,.978,s*.761,.053,.193,.271,'steel')
      b.box(.377,.979,s*.761,.039,.157,.205,'composite')
      for(let j=0;j<4;j++)
        b.box(.402,.932+j*.031,s*.761,.022,.015,.156,j===3?'pool':'rubber')
    }
  }
  for(const s of [-1,1]){
    const z=s*.827
    b.box(.008,.158,z,.541,.067,.153,'steel')
    b.strut([.148,.174,z],[-.077,.562,z],.119,.137,.139,.105,'alloy')
    b.strut([-.163,.164,z],[.228,.534,z],.067,.087,.138,.079,'steel')
    b.strut([.198,.519,z],[.346,1.201,z],.136,.076,.096,.069,'alloy')
    b.strut([-.227,.581,z],[-.166,.85,z],.046,.068,.059,.072,'alloy')
    b.strut([-.17,.849,z],[.278,.865,z],.057,.079,.067,.079,'alloy')
    if(!near)continue
    b.strut([-.144,.877,z],[.179,.89,z],.036,.103,.032,.11,'rubber')
    b.strut([-.164,.722,z],[.171,.719,z],.021,.085,.024,.085,'steel')
    b.box(-.157,.856,z,.054,.056,.077,'@pearl')
    b.box(-.188,.863,z,.017,.013,.05,'milk')
    b.box(-.307,.538,z,.027,.053,.256,'rubber')
    b.box(-.324,.539,z,.015,.019,.213,'pool')
    for(const x of [-.213,.212])
      b.tube([x,.184,z],[x,.205,z],.032,.028,'copper',6,true)
  }
  return stock(b)
}

// Concentric turns of the drawn-metal shell. The top lip closes inward and
// extends down to a recessed dark catch pan instead of an opaque painted lid.
export function recycle(near){
  const b=new PaintedShell(),n=near?20:9
  const rings=near?[
    [.124,.273],[.151,.348,'rubber'],[.212,.349,'steel'],[.263,.308,'alloy'],
    [.284,.319,'rubber'],[.867,.343,'steel'],[.906,.36,'alloy'],[.922,.36,'rubber'],
    [.939,.356,'pool'],[.998,.352,'@ceramic'],[1.024,.359,'steel'],[1.098,.371,'@pearl'],
    [1.124,.383,'steel'],[1.157,.38,'alloy'],[1.212,.317,'@ceramic'],
    [1.223,.281,'alloy'],[1.215,.241,'steel'],[1.182,.208,'rubber'],
    [1.129,.203,'sill'],[1.057,.199,'steel'],[.776,.212,'rubber']
  ]:[[.124,.32],[.938,.358,'steel'],[1.107,.38,'@ceramic'],[1.211,.286,'alloy'],[1.199,.209,'rubber'],[.997,.204,'rubber']]
  let rolled=0
  for(let i=1;i<rings.length;i++){
    const [y,r,paint]=rings[i],[y0,r0]=rings[i-1]
    const next=rolled+.687*Math.hypot(y-y0,r-r0)
    b.grid(n,1,(u,v)=>[Math.cos(u*TAU)*(v?r:r0),v?y:y0,-Math.sin(u*TAU)*(v?r:r0)],
      paint,(u,v)=>[u*.338*TAU*.687,v?next:rolled])
    rolled=next
  }
  b.unwrapped=b.pos.length/3
  const [bottom,radius]=rings.at(-1)
  const edge=i=>[Math.cos(i*TAU/n)*radius,bottom,-Math.sin(i*TAU/n)*radius]
  for(let i=0;i<n;i++)b.tri([0,bottom,0],edge(i),edge(i+1),'rubber')
  if(!near)return stock(b)
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8
    if(Math.abs(Math.sin(a))<.82)continue
    b.box(.341*Math.sin(a),.583,.341*Math.cos(a),.087,.551,.024,'@ceramic',a)
  }
  for(const s of [-1,1]){
    b.box(.307*s,.558,0,.081,.523,.431,'@ceramic')
    b.box(.348*s,.67,0,.03,.201,.369,'steel')
    b.box(.368*s,.68,0,.02,.14,.317,'rubber')
    for(const z of [-.092,0,.092])b.box(.381*s,.615,z,.021,.014,.068,'pool')
    b.box(.362*s,.778,0,.072,.034,.367,'alloy')
    b.box(.345*s,.448,0,.031,.175,.138,'steel')
    for(let i=0;i<3;i++){
      const point=(u,v)=>{
        const a=i*TAU/3
        return [s*.363,.445+Math.cos(a)*u+Math.sin(a)*v,Math.cos(a)*v-Math.sin(a)*u]
      }
      b.quad(point(.029,-.049),point(.029,.021),point(.014,.02),point(.014,-.039),'ceramic')
      b.tri(point(.045,.008),point(.025,.054),point(-.001,.009),'ceramic')
    }
    for(const z of [-.157,.157])b.tube([s*.352,.398,z],[s*.36,.398,z],.016,.011,'copper',6,true)
  }
  return stock(b)
}

export function fixture(near){
  const b=new PaintedShell(),n=near?14:7
  b.tube([0,.123,0],[0,.225,0],.241,.215,'steel',n,true)
  b.tube([0,.22,0],[0,.863,0],.183,.132,'alloy',n,true)
  b.tube([0,.81,0],[0,5.865,0],.115,.073,'steel',n)
  b.tube([0,5.806,0],[0,6.081,0],.101,.106,'@ceramic',n,true)
  const spine=[[0,6.047],[.09,6.734],[.213,7.041],[.355,7.236],[.636,7.403],[1.33,7.419]]
  for(let j=1;j<spine.length;j++){
    const [x,y]=spine[j-1],[u,v]=spine[j]
    b.strut([x,y-.011,0],[u+.013,v+.011,0],.189-.012*j,.154,.176-.012*j,.157,'alloy')
  }
  b.strut([.038,6.321,0],[.913,7.357,0],.083,.103,.057,.077,'@ceramic')
  b.strut([.835,7.386,0],[1.42,7.404,0],.133,.127,.116,.327,'steel')
  if(near){
    b.panel(1.617,7.412,0,1.261,.165,.526,'steel',.173,.038)
    b.panel(1.635,7.326,0,1.091,.067,.479,'alloy',.102,.021)
    b.panel(1.671,7.506,0,1.104,.092,.442,'@ceramic',.153,.032)
    b.panel(1.735,7.551,0,.796,.079,.359,'alloy',.097,.026)
    for(let j=0;j<8;j++)b.box(1.451+j*.079,7.59,0,.028,.023,.269,'steel')
    for(const s of [-1,1]){
      b.box(1.595,7.416,.259*s,.689,.053,.021,'rubber')
      b.box(1.612,7.417,.271*s,.554,.018,.014,'interior')
      b.box(2.013,7.409,.251*s,.036,.055,.024,'safety')
      b.box(1.638,7.278,.193*s,.852,.047,.026,'steel')
      b.strut([.112,6.708,.072*s],[.23,7.032,.072*s],.052,.029,.048,.029,'pool')
      b.strut([.23,7.018,.072*s],[.359,7.227,.072*s],.052,.029,.044,.029,'pool')
      b.box(0,.521,s*.154,.139,.382,.053,'steel')
      b.box(0,.499,s*.186,.112,.223,.013,'composite')
      for(const x of [-.123,.123])b.tube([x,.211,s*.118],[x,.242,s*.118],.026,.023,'copper',6,true)
      for(let j=0;j<4;j++)b.box(0,.438+j*.038,s*.197,.071,.018,.016,j===3?'pool':'rubber')
    }
    for(const [a,c,r,paint] of [[.814,.88,.151,'steel'],[.883,.91,.143,'pool'],[.914,.99,.139,'alloy'],
      [1.21,1.393,.12,'@ceramic'],[1.419,1.453,.121,'@ceramic'],[5.789,5.832,.102,'pool']])
      b.tube([0,a,0],[0,c,0],r,r,paint,n)
    b.tube([.083,1.021,0],[.098,1.395,0],.061,.054,'composite',8,true)
    b.box(.149,1.209,0,.026,.214,.057,'visor')
    b.box(.163,1.261,0,.011,.042,.036,'taxi')
  }else{
    b.box(1.618,7.392,0,1.18,.158,.477,'steel')
    b.box(1.682,7.496,0,.961,.083,.411,'@ceramic')
  }
  return stock(b)
}

export function luminaire(){
  const b=new Surface()
  b.box(1.642,7.289,0,.831,.067,.367,0xffda97)
  return b.geo()
}

// Retrofit collar fitted to the scanned hydrant's eccentric (-32 mm) axis.
// Nozzle clearance stays free on both sides of the original pressure body.
export function regulator(){
  const b=new PaintedShell()
  const ring=(y,h,a,c,paint)=>b.tube([0,y,-.032],[0,y+h,-.032],a,c,paint,14,true)
  ring(.041,.033,.127,.108,'alloy')
  ring(.053,.026,.109,.105,'rubber')
  ring(.169,.041,.09,.102,'steel')
  ring(.199,.018,.104,.102,'safety')
  ring(.609,.032,.109,.119,'steel')
  ring(.642,.033,.116,.107,'safety')
  ring(.651,.012,.117,.114,'taxi')
  ring(.678,.029,.106,.095,'alloy')
  ring(.738,.036,.049,.039,'steel')
  ring(.756,.031,.054,.046,'ceramic')
  ring(.784,.025,.043,.035,'copper')
  b.box(0,.448,-.13,.121,.254,.038,'steel')
  b.box(0,.447,-.149,.089,.191,.022,'safety')
  b.box(0,.481,-.159,.057,.089,.017,'rubber')
  for(let j=0;j<3;j++)b.box(0,.507-.024*j,-.169,.041,.014,.007,j?'pool':'coil')
  b.tube([0,.401,-.158],[0,.401,-.174],.028,.026,'alloy',8,true)
  b.tube([0,.401,-.174],[0,.401,-.184],.014,.013,'copper',6,true)
  for(let i=0;i<6;i++){
    const a=i*TAU/6,x=.11*Math.sin(a),z=.11*Math.cos(a)-.032
    b.tube([x,.032,z],[x,.062,z],.014,.013,'copper',6,true)
  }
  return stock(b)
}
