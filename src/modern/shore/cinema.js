import * as T from 'three'
import {TAU,random} from '../../world.js'
import {Surface,art,painted,standard} from './mesh.js'
import {shade} from './fabric.js'
import {Fabrication} from './metal.js'
import {panel,slab,cream,steel,glass,dark,teal,red,gold} from './site.js'

const tile=0xa24037,wall=0xedd4b9,vinyl=0xa63c3b,alum=0xa6aeb1

function luna(){
  const ctx=art(1280,640),r=random(194072)
  const sky=ctx.createLinearGradient(0,0,0,640)
  for(const [t,c] of [[0,'#0b0820'],[.24,'#17194b'],[.53,'#442269'],[.69,'#bd456c'],[.81,'#f5a062'],[1,'#592655']])sky.addColorStop(t,c)
  ctx.fillStyle=sky;ctx.fillRect(0,0,1280,640)
  for(let k=0;k<2800;k++){
    const x=r()*1280,y=r()*516,s=.34+r()*1.71
    ctx.fillStyle=k%5?'#ffe5cb9f':'#85cefa'
    ctx.fillRect(x,y,s,s)
    if(k%24===0){
      ctx.fillStyle='#fff8ceaf';ctx.fillRect(x-4,y,10,1);ctx.fillRect(x,y-4,1,10)
    }
  }
  const poly=(points,color)=>{
    ctx.fillStyle=color
    ctx.beginPath()
    for(const [x,y] of points)ctx.lineTo(x,y)
    ctx.closePath();ctx.fill()
  }
  ctx.save();ctx.translate(889,282);ctx.rotate(.31)
  const rings=front=>{
    ctx.beginPath();ctx.ellipse(0,0,377,76,0,front?0:Math.PI,front?Math.PI:TAU)
    ctx.strokeStyle='#ffda90';ctx.lineWidth=6;ctx.stroke()
    ctx.beginPath();ctx.ellipse(0,3,353,64,0,front?0:Math.PI,front?Math.PI:TAU)
    ctx.strokeStyle='#ff7053';ctx.lineWidth=14;ctx.stroke()
    ctx.beginPath();ctx.ellipse(0,-2,412,79,0,front?0:Math.PI,front?Math.PI:TAU)
    ctx.strokeStyle='#ffbe79';ctx.lineWidth=3;ctx.stroke()
  }
  rings(false)
  const sphere=ctx.createRadialGradient(80,-100,10,40,-52,265)
  for(const [t,c] of [[0,'#ffe4ab'],[.39,'#6ee4dc'],[.64,'#3689af'],[.82,'#423580'],[1,'#230e47']])sphere.addColorStop(t,c)
  ctx.fillStyle=sphere;ctx.beginPath();ctx.arc(0,0,213,0,TAU);ctx.fill()
  ctx.save();ctx.clip()
  for(let j=0;j<56;j++){
    ctx.fillStyle=j%4?'#1e225717':'#fffff326'
    ctx.fillRect(-226,j*8.11-216,452,1+r()*8)
  }
  ctx.restore()
  rings(true)
  ctx.restore()
  for(let j=0;j<4;j++){
    const path=[[0,642]]
    let y=464+j*43
    for(let x=0;x<=1290;x+=7){
      y=Math.max(383+j*48,Math.min(511+j*37,y+(r()-.48)*22))
      path.push([x,y])
    }
    poly([...path,[1290,644]],['#632f68','#441f59','#231537','#110c1c'][j])
  }
  for(let i=0;i<130;i++)ctx.fillRect(r()*1280,575+r()*57,r()*5+1,6)
  ctx.save()
  ctx.shadowColor='#ff6267';ctx.shadowBlur=26
  poly([[87,567],[367,383],[453,392]],'#ff5666')
  poly([[164,533],[385,391],[436,389]],'#ffdf87')
  ctx.shadowBlur=0
  poly([[352,409],[439,366],[592,299],[710,258],[521,425],[380,444]],'#c3edf1')
  poly([[709,258],[517,423],[377,441],[542,366]],'#528eae')
  poly([[492,347],[321,298],[389,389]],'#e74a59')
  poly([[539,321],[607,296],[562,337],[504,347]],'#1e2947')
  poly([[542,362],[355,414],[417,408],[391,507]],'#e33357')
  poly([[537,364],[392,510],[461,482]],'#92233f')
  poly([[362,387],[402,396],[384,448],[343,435]],'#ffc469')
  ctx.restore()
  ctx.save()
  ctx.transform(1,0,-.17,1,38,0)
  ctx.font='italic 900 120px "Arial Black",sans-serif'
  ctx.fillStyle='#bb304b';ctx.fillText('LUNA 9',48,178)
  ctx.fillStyle='#ffdf95';ctx.fillText('LUNA 9',43,169)
  ctx.fillStyle='#f7e8cb';ctx.font='bold 34px sans-serif'
  ctx.fillText('B E Y O N D   E A R T H',56,225)
  ctx.fillStyle='#61ebe6';ctx.fillRect(56,191,413,3)
  ctx.restore()
  for(let j=0;j<320;j++){
    ctx.fillStyle='#100d2118';ctx.fillRect(0,2*j,1280,1)
  }
  return painted(ctx)
}

function driveIn(lot){
  const {b,d,root,sign,light,stone,ao,timers}=lot
  slab(stone,0,.137,0,64,64,[.747,.715,.764])
  for(let j=-5;j<=5;j++){
    for(const z of [-8,9,19]){
      if(j>1&&z>14)continue
      slab(stone,j*5,.155,z,.156,6,[2.86,2.61,2.11])
    }
  }
  b.box(0,11,-24,31.091,16.064,.846,steel)
  for(const k of [-1,1]){
    b.strut([k*15.398,3.161,-24],[k*15.916,19.186,-24],.774,1.526,1.553,1.671,'composite')
    b.strut([k*15.23,3.336,-23.218],[k*15.469,18.842,-23.168],.094,.09,.142,.109,'indigo')
    b.strut([k*15.971,4.53,-24.06],[k*18.307,20.401,-24.174],.266,.766,1.137,1.187,'alloy')
    b.strut([k*16.106,16.371,-23.981],[k*18.138,19.324,-24.165],.847,1.412,.663,1.126,'ceramic')
    b.panel(k*16.457,19.457,-23.932,3.973,.588,2.496,'steel',.498)
    b.panel(k*16.32,19.839,-23.932,3.896,.142,2.256,'pool',.37)
    for(let j=0;j<5;j++)light.box(k*(16.109+.169*j),10.46+j*.916,-23.139,.371,.414,.188,0xe655c5)
  }
  b.panel(0,19.294,-23.922,31.821,.412,2.274,'alloy',.634)
  b.box(0,19.106,-22.798,29.221,.113,.141,'pulse')
  b.box(0,11,-23.571,30.736,15.611,.051,cream)
  for(let i=-7;i<=7;i++){
    const x=i*2.086
    d.box(x,10.964,-24.501,.141,15.999,.173,dark)
    if(i%2===0){
      b.box(x,9.489,-24.661,.35,18.706,.283,steel)
      b.tube([x,.134,-26.839],[x,10.338,-24.799],.166,.153,dark,5)
    }
    light.box(x,19.101,-23.812,.227,.142,.291,0xf59d65)
  }
  for(let j=0;j<6;j++)d.box(0,3.418+j*3.052,-24.592,30.714,.152,.198,steel)
  b.box(0,2.961,-23.922,31.224,.711,1.036,red)
  b.box(0,2.649,-23.311,14.051,1.728,.279,dark)
  panel(sign,3,0,2.666,-23.148,13.691,1.515)
  b.box(0,11,-24.976,25.077,2.832,.305,red)
  panel(sign,3,0,11,-25.144,24.712,2.639,Math.PI)
  const film=new Surface()
  film.quad([-15,3.548,-23.528],[15,3.548,-23.528],[15,18.461,-23.528],[-15,18.461,-23.528])
  const screen=new T.MeshBasicMaterial({map:luna()})
  film.attach(root,screen,'LUNA 9',false)
  timers.push(({time,dusk})=>screen.color.setScalar(.617+dusk*.851+.026*Math.sin(time*18.74)))
  for(const k of [-1,1]){
    const x=k*24
    shade(ao,x,-24,11.73,5.62,.169)
    b.box(x,.982,-24,7.471,1.753,2.439,red)
    b.box(x,.383,-24,7.513,.328,2.498,steel)
    b.box(x,1.83,-24,7.602,.235,2.551,wall)
    b.box(x,2.497,-24,7.734,.231,2.697,red)
    light.box(x,2.363,-22.639,7.504,.107,.063,0xff9d6f)
    for(let i=-3;i<=3;i++){
      const p=x+1.056*i
      b.box(p,2.147,-24,.107,.572,2.496,dark)
      d.box(p,.945,-22.762,.566,.723,.066,0x672d39)
    }
  }
}

function diner(lot){
  const {b,d,light,sign,stone,ao,root,timers}=lot
  const x=17,z=18
  shade(ao,x,z,32.186,20.457,.164)
  const glazing=new Surface()
  stone.box(x,.311,z,21.471,.347,12.412,[1.72,1.73,1.67])
  b.box(x,.731,z,21.147,.854,12.177,steel)
  b.box(x,1.161,z,21.239,.119,12.238,alum)
  b.box(x,1.383,z,20.862,.28,11.973,0x634237)
  b.box(x,1.297,z,21.198,.254,12.212,tile)
  for(const side of [-1,1]){
    const f=z+6.081*side
    b.box(x,1.497,f,21.176,.097,.192,cream)
    b.box(x,3.482,f,21.076,.202,.139,dark)
    b.box(x,3.559,f,21.204,.136,.171,alum)
    const face=x+10.504*side
    for(let j=-5;j<=5;j++){
      const p=x+2.072*j
      b.box(p,2.426,f,.083,2.531,.114,alum)
      if(j===5)continue
      glazing.quad([p,1.532,f],[p+2.072,1.532,f],[p+2.072,3.443,f],[p,3.443,f],0xa3cee0)
    }
    for(let j=-3;j<=3;j++){
      const q=z+1.986*j
      b.box(face,2.443,q,.142,2.526,.124,alum)
      if(j===3)continue
      glazing.quad([face,1.531,q],[face,1.531,q+1.986],[face,3.479,q+1.986],[face,3.479,q],0xa5cde0)
    }
    for(let i=0;i<5;i++){
      const p=9.259+i*3.902,z0=z+side*4.678
      d.box(p,1.849,z0,1.877,.407,1.726,vinyl)
      d.box(p,2.202,z0,.274,.833,1.701,vinyl)
      d.box(p,2.584,z0,.316,.113,1.763,0xda614d)
      d.box(p+1.835,2.069,z0,.838,.103,1.442,wall)
      d.box(p+1.835,1.777,z0,.226,.616,.497,dark)
      d.tube([p+1.835,3.169,z0],[p+1.835,4.083,z0],.022,.021,red,5)
      light.tube([p+1.835,2.966,z0],[p+1.835,3.224,z0],.213,.086,0xffbd6b,8,true)
    }
    for(let j=0;j<12;j++)d.box(7.456+j*1.716,1.224,f+.099*side,.58,.249,.088,red)
  }
  b.box(20.661,1.966,z,12.163,.952,1.91,red)
  b.box(20.661,2.486,z,12.361,.136,2.087,wall)
  b.box(24.168,3.037,z,3.663,1.381,1.602,steel)
  b.box(6.289,1.944,z,.154,3.411,2.147,dark)
  for(const k of [-1,1]){
    b.box(6.172,2.317,z+k*.528,.124,2.045,.937,glass)
    b.box(6.121,2.74,z+k*.528,.114,.064,.949,alum)
    b.box(6.042,1.894,z+k*.218,.134,.573,.047,gold)
  }
  for(let i=0;i<3;i++)for(let j=0;j<18;j++){
    const x0=5.706-i*.666,z0=z-5.672+j*.664
    slab(stone,x0,.177,z0,.667,.665,(j+i)%2?0xf2cb98:0x412e38)
  }
  b.box(x,3.799,z,21.287,.63,12.283,wall)
  b.box(x,4.27,z,22.688,1.012,13.625,cream)
  b.box(x,4.012,z,22.774,.276,13.715,red)
  light.box(x,4.389,z,22.823,.067,13.751,0x50dfcb)
  b.box(x,4.738,z,22.756,.131,13.733,alum)
  b.box(x,4.997,z,22.041,.356,13.142,teal)
  b.box(x,5.127,z,22.087,.138,13.222,steel)
  b.box(6.322,5.663,z,.41,2.241,11.963,dark)
  panel(sign,2,6.091,5.68,z,11.694,1.927,-Math.PI/2)
  for(const k of [-1,1]){
    b.box(x,5.781,z+5.568*k,17.409,2.375,.368,dark)
    panel(sign,2,x,5.794,z+5.776*k,17.175,2.147,k>0?0:Math.PI)
  }
  b.panel(x,3.749,z,24.319,.259,14.964,'steel',1.144)
  b.panel(x,3.891,z,24.11,.099,14.761,'rose',1.111)
  b.panel(x,4.189,z,23.481,.341,14.313,'composite',.93)
  for(const k of [-1,1]){
    for(const u of [-1,1]){
      const edge=x+k*10.437
      b.strut([edge,1.34,z+u*5.972],[edge+k*.93,3.695,z+u*6.734],.44,.494,.239,.294,'alloy')
      b.strut([edge+k*.218,1.384,z+u*6.027],[edge+k*1.074,3.672,z+u*6.725],.069,.096,.107,.152,'lamp')
    }
    b.panel(x,3.563,z+k*6.749,17.736,.135,.462,'interior',.149)
  }
  const windows=standard({roughness:.16,metalness:.457,side:T.DoubleSide,transparent:true,opacity:.407,depthWrite:false})
  glazing.attach(root,windows,'diner windows',false)
  const mast=19
  b.box(mast,5.426,z,4.559,.734,4.573,steel)
  for(let i=0;i<10;i++){
    const y=5.737+i*3.211,r=1.85-i*.166,next=r-.166,c=i%2?cream:red
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2+Math.PI/4
      const p=(angle,d,h)=>[mast+d*Math.cos(angle),h,z+d*Math.sin(angle)]
      const foot=p(a,r,y)
      b.tube(foot,p(a,next,y+3.211),.104,.093,c,5)
      b.tube(foot,p(a+Math.PI/2,next,y+3.211),.062,.057,c,4)
      b.tube(foot,p(a+Math.PI/2,r,y),.089,.089,c,4)
    }
  }
  b.tube([mast,37.178,z],[mast,42.118,z],.179,.075,alum,6)
  const dish=new Fabrication()
  dish.ellipsoid(0,0,0,2.29,2.21,2.29,'anode',18,12)
  for(const t of [-1,1]){
    dish.arc(0,TAU,3.086+t*.131,.093,t*.131,.193,t===1?'rose':'coil',56)
    dish.arc(0,TAU,2.892,.146,t*.134,.114,'alloy',56)
  }
  dish.ellipsoid(3.211,0,0,.351,.351,.351,'taxi',8,6)
  const orbit=dish.attach(root,lot.mat.finish,'Orbit / diner',false)
  orbit.position.set(mast,13.18,z)
  timers.push(({time})=>orbit.rotation.set(.449+.123*Math.sin(time*.43),-.72,.26*time))
  const cap=new Surface()
  cap.ellipsoid(mast,42.231,z,.327,.411,.327,0xff283f,10,6)
  const beacon=cap.attach(root,lot.mat.lamp,'ORBIT mast',false)
  timers.push(({time})=>{beacon.visible=time%1.45<.54})
}

export function cinema(lot){
  driveIn(lot)
  diner(lot)
}
