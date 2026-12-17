import * as T from 'three'
import {Batch,flat} from '../art.js'
import {TAU,clamp} from '../world.js'
import {studio,ink,night,metal,sun,pink,ice,chalk,peach,rect,type,korean,gradient} from '../places/studio.js'

const carbon=0x37314d,glass=0x355575,rubber=0x171628,chrome=0xc2d1df
const red=0xff273d,white=0xfff8e3

function plate(s,text,warm=false){
  return s.canvas(96,28,(c,w,h)=>{
    gradient(c,w,h,warm?0xfff7c1:0x33406c,warm?0xffb370:ink)
    const color=warm?night:chalk
    type(c,text,48,7,Math.min(2.5,14.3/text.length),color,{slant:.16})
    for(const x of [2,91])rect(c,x,13,3,3,color)
  })
}

function hull(s,color,police){
  const stations=[
    [-2.925,.057,.745],[-2.589,.56,.69],[-2.104,.884,.631],[-1.353,1.089,.549],
    [-.407,1.142,.521],[.596,1.144,.503],[1.64,1.131,.474],[2.194,1.069,.442]
  ]
  const bands=[
    [.556,-.324,ink],[.812,-.06,color],[.9,.016,chrome],[.945,.193,chalk],
    [.964,.291,color],[.972,.312,white],[1,.406,ink],[1.013,.447,chrome]
  ]
  const {geo,box,beam}=s
  for(const sd of [-1,1]){
    const at=(i,k,y)=>[sd*stations[i][1]*k,y+(stations[i][2]-.442)*clamp((y+.23)*1.49),stations[i][0]]
    const deck=(i,k)=>[sd*stations[i][1]*k,stations[i][2],stations[i][0]]
    for(let i=1;i<stations.length;i++){
      let prev=at(i-1,0,-.366),prev2=at(i,0,-.366)
      for(const [u,y,col] of bands){
        const a=at(i-1,u,y),b=at(i,u,y)
        geo.quad(prev,a,b,prev2,col,sd>0?.98:.819)
        if(i===stations.length-1)geo.quad(prev2,b,[0,b[1],b[2]],[0,prev2[1],prev2[2]],col,.83)
        prev=a;prev2=b
      }
      geo.quad(deck(i-1,1.007),deck(i-1,.795),deck(i,.795),deck(i,1.007),chalk,1.13)
      if(i<4){
        geo.quad(deck(i-1,.795),deck(i-1,0),deck(i,0),deck(i,.795),color,1.08)
        geo.quad(deck(i-1,.27),deck(i-1,.13),deck(i,.13),deck(i,.27),white)
      }else geo.quad(deck(i-1,.796),at(i-1,.779,.182),at(i,.779,.182),deck(i,.796),0xb79883)
      if(i<5){
        const a=deck(i-1,.961),b=deck(i,.961)
        const up=p=>[p[0],p[1]+.159,p[2]]
        beam(up(a),up(b),.018,.018,chrome,5)
        beam(a,up(a),.021,.019,white,5)
      }
    }
    box(sd*1.134,.326,.598,.026,.081,1.83,police?sun:color)
    for(let i=0;i<3;i++)box(sd*.993,.509,.72+i*.149,.169,.024,.058,carbon)
    box(sd*1.026,.54,-1.259,.108,.061,.177,sd<0?red:ice)
  }
  box(0,.11,.364,1.8,.105,3.463,0xb4775d)
  for(let i=-7;i<=7;i++)box(i*.113,.213,.379,.009,.007,3.422,0x784149)
  box(0,.207,1.984,1.88,.276,.386,chalk)
  box(0,.224,-1.124,1.876,.363,.651,chalk)
}

function consoleDeck(s,color){
  const {geo,box,beam,post,glow}=s
  box(0,.499,-.938,1.56,.364,.478,color)
  box(0,.828,-.923,1.62,.069,.486,night)
  for(const sd of [-1,1]){
    const a=[sd*.846,.601,-1.29],b=[sd*.789,1.219,-.768]
    const c=[sd*.864,.997,-.034],d=[sd*.899,.519,.221]
    geo.quad(a,b,c,d,0x2a466a)
    geo.quad([sd*.85,.692,-1.162],b,c,[sd*.877,.924,.012],0x74a4b7)
    beam(b,c,.021,.021,chrome)
    beam(c,d,.024,.025,ink)
    beam(a,b,.028,.033,white)
    beam([0,1.225,-.87],b,.031,.031,chrome)
    geo.quad([0,.726,-1.294],[0,1.224,-.873],b,a,0x5889a7)
    geo.quad([0,1.16,-.935],[0,1.221,-.869],b,[sd*.793,1.176,-.801],ice)
    box(sd*.313,.861,-.804,.237,.094,.082,metal)
    box(sd*.313,.916,-.756,.139,.039,.029,ice)
    box(sd*.84,.627,-.355,.104,.127,.24,carbon)
    post(sd*.655,.313,1.111,.073,.272,metal)
  }
  beam([0,.726,-1.322],[0,1.233,-.872],.021,.021,metal)
  beam([0,.859,-.796],[0,1.034,-.52],.052,.061,metal)
  const rim=a=>[.214*Math.cos(a),1.019+.16*Math.sin(a),-.505-.093*Math.sin(a)]
  for(let i=0;i<14;i++)beam(rim(i*TAU/14),rim((i+1)*TAU/14),.021,.021,ink,6)
  for(let i=0;i<3;i++)beam(rim(i*TAU/3),[0,1.019,-.505],.018,.022,chrome,5)
  beam([.379,.519,-.395],[.354,.953,-.29],.024,.022,metal)
  box(.354,.953,-.29,.107,.077,.103,ink)
  box(0,.212,.103,.603,.447,.47,metal)
  box(0,.659,.111,.77,.105,.56,chalk)
  box(0,.752,.333,.811,.327,.181,chalk)
  box(0,.824,.425,.771,.161,.026,color)
  box(0,1.038,.333,.813,.069,.171,white)
  // A second padded bench and twin flush vents sit ahead of the outboard.
  box(0,.224,1.185,1.678,.331,.489,white)
  box(0,.559,1.174,1.686,.084,.541,peach)
  box(0,.612,1.433,1.684,.214,.126,chalk)
  box(0,.655,1.504,1.576,.126,.048,color)
  for(const sd of [-1,1]){
    for(let j=0;j<4;j++)box(sd*.714,.483,1.891+.064*j,.262,.022,.039,ink)
    box(sd*.81,.33,2.202,.289,.072,.027,red)
    glow(sd*.81,.394,2.247,red,.763,.524)
  }
  box(0,-.423,2.297,.331,.833,.264,ink)
  box(0,.113,2.318,.671,.174,.578,metal)
  box(0,.287,2.35,.794,.372,.691,carbon)
  box(0,.661,2.35,.713,.092,.626,ink)
  box(0,.457,2.699,.792,.061,.034,color)
  box(0,.542,2.713,.539,.089,.027,chrome)
  s.panel(plate(s,'SKIPPER'),0,.251,2.717,.772,.206)
  for(const sd of [-1,1])for(let k=0;k<4;k++)box(sd*.236,.759,2.231+k*.072,.132,.019,.04,metal)
}
function sirens(s){
  const {box,beam}=s
  for(const sd of [-1,1]){
    beam([sd*.884,.377,1.515],[sd*.857,1.873,1.815],.052,.056,chrome)
    box(sd*.867,.616,1.714,.157,.105,.119,sun)
  }
  box(0,1.8,1.815,1.818,.104,.173,ink)
  box(0,1.896,1.815,1.241,.076,.391,metal)
  const patch=s.canvas(112,28,(c,w,h)=>{
    rect(c,0,0,w,h,0x173e80)
    korean(c,'해양경찰',56,14,21,chalk)
  })
  s.panel(patch,0,1.572,1.879,.961,.248)
  beam([-.524,1.968,1.815],[-.538,2.875,1.967],.017,.012,ink)
  const beams=[]
  for(const sd of [-1,1]){
    const x=sd*.323,c=sd>0?0x218aff:red
    box(x,1.965,1.815,.491,.112,.283,c)
    beams.push(s.glow(x,2.081,1.824,c,2.361,.794))
  }
  s.animate((t,car)=>{
    beams.forEach((l,j)=>{l.visible=car.lights&&!car.wreck&&(Math.floor(t*7)+j)%2===0})
  })
}

export function launchModel(root,paint,police){
  const s=studio(root)
  hull(s,paint,police)
  consoleDeck(s,paint)
  if(police)sirens(s)
  else{
    s.beam([-.952,.483,1.591],[-.934,1.671,1.886],.014,.01,chrome)
    s.geo.quad([-.933,1.675,1.88],[-.995,1.605,2.336],[-.983,1.417,2.162],[-.936,1.436,1.841],paint)
  }
  s.flush()
  return s
}

function wheel(s,z,front){
  const rim=new Batch()
  const point=(a,x,r)=>[x,Math.sin(a)*r,Math.cos(a)*r]
  const sides=20,w=front?.068:.096
  for(let i=0;i<sides;i++){
    const a=i*TAU/sides,b=(i+1)*TAU/sides
    for(const sd of [-1,1]){
      const layers=[[0,.335,rubber],[.73,.327,0x30283c],[1,.304,rubber],[1,.238,ink],[.974,.222,chrome],[.892,.209,0x555874]]
      for(let j=0;j<5;j++){
        const [u,r]=layers[j],[v,t,c]=layers[j+1]
        rim.quad(point(a,sd*u*w,r),point(a,sd*v*w,t),point(b,sd*v*w,t),point(b,sd*u*w,r),c,i%2?.85:1)
      }
      if(i%4===0)rim.tube(point(a,sd*w*.57,.045),point(b,sd*w*.64,.223),.019,.023,metal,5)
    }
  }
  rim.tube([-.12,0,0],[.12,0,0],.051,.051,chrome,8,true)
  rim.tube([w,0,0],[w+.009,0,0],.141,.141,metal,12,true)
  rim.tube([w+.011,0,0],[w+.018,0,0],.088,.088,ink,10,true)
  const tire=new T.Mesh(s.own(rim.geo()),s.own(flat()))
  tire.position.set(0,.338,z)
  tire.rotation.order='YXZ'
  s.scene.add(tire)
  return tire
}
function fairing(s,color){
  const {box,beam,geo}=s
  const tank=[
    [-.849,.167,.73,.877],[-.519,.298,.594,.976],[-.27,.261,.542,.925],[-.059,.171,.573,.774],
    [.262,.168,.642,.812],[.461,.229,.686,.893],[.873,.176,.754,.97]
  ]
  for(const sd of [-1,1]){
    const at=(n,k,t)=>[sd*tank[n][1]*k,tank[n][2]*(1-t)+tank[n][3]*t,tank[n][0]]
    for(let i=1;i<tank.length;i++){
      const band=(a,b,u,v,c,shade)=>geo.quad(at(i-1,a,u),at(i-1,b,v),at(i,b,v),at(i,a,u),c,shade)
      band(0,.84,0,0,carbon,.74)
      band(.84,1,0,.43,color,.85)
      band(1,1,.43,.55,white,.95)
      band(1,.91,.55,.877,color,.96)
      band(.91,.56,.877,.99,i===4||i===5?ink:color,1)
      band(.56,0,.99,1,i===4||i===5?rubber:color,1.16)
    }
    geo.quad(at(6,.06,0),at(6,.93,.12),at(6,.87,.939),at(6,0,1),carbon)
    const nose=[sd*.141,.798,-1.035],tip=[sd*.21,.889,-1.012]
    geo.quad(nose,tip,[sd*.293,.977,-.599],[sd*.262,.673,-.693],color,.85)
    geo.quad(tip,[sd*.144,1.106,-.663],[sd*.182,1.068,-.473],[sd*.293,.977,-.599],glass)
    geo.quad(tip,[0,.933,-1.03],[0,1.145,-.649],[sd*.145,1.11,-.663],glass)
    geo.quad(nose,[0,.789,-1.045],[0,.923,-1.052],tip,chalk)
    beam([sd*.198,1.009,-.536],[sd*.41,1.118,-.583],.018,.014,metal)
    box(sd*.429,1.097,-.581,.108,.085,.07,ink)
    box(sd*.429,1.109,-.543,.088,.049,.017,chrome)
    beam([sd*.124,.337,-.762],[sd*.123,.927,-.519],.042,.028,sun)
    beam([sd*.121,.337,-.762],[sd*.121,.588,-.649],.049,.039,chrome)
    beam([sd*.14,.318,.071],[sd*.135,.331,.773],.043,.049,metal)
    beam([sd*.14,.314,.331],[sd*.133,.685,.434],.033,.038,chrome)
    beam([sd*.22,.333,.012],[sd*.247,.412,.468],.033,.049,chrome)
    box(sd*.125,.691,-.861,.109,.045,.115,sun)
    box(sd*.16,.767,.792,.08,.063,.071,sun)
    beam([sd*.113,.269,-.023],[sd*.302,.272,-.024],.026,.029,chrome)
    for(let i=0;i<6;i++)box(sd*.166,.34+i*.041,-.193,.127,.022,.271,metal)
  }
  box(0,.271,-.107,.419,.308,.627,carbon)
  box(0,.206,-.092,.363,.078,.602,color)
  box(0,.895,-.521,.397,.074,.116,ink)
  beam([-.354,1.041,-.574],[.354,1.041,-.574],.028,.028,metal)
  for(const sd of [-1,1])beam([sd*.218,1.041,-.574],[sd*.378,1.041,-.574],.036,.034,rubber)
  beam([.213,.357,.218],[.247,.575,.898],.064,.084,chrome,10)
  beam([.247,.575,.897],[.248,.586,.932],.075,.066,ink,10)
  box(0,.783,.878,.31,.091,.061,red)
  box(0,.596,.852,.281,.146,.082,ink)
  s.panel(plate(s,'650',true),0,.613,.896,.257,.111)
}

export function bikeModel(root,paint){
  const s=studio(root)
  fairing(s,paint)
  const front=wheel(s,-.761,true),rear=wheel(s,.749,false)
  const tail=s.glow(0,.825,.929,red,.64,.39),lamp=s.glow(0,.843,-1.134,0xffdead,.78,.72)
  const pipe=s.glow(.26,.61,1.075,ice,.61,.71)
  let last=0,roll=0
  s.animate((t,car)=>{
    roll=(roll-car.speed*clamp(t-last,0,.11)/.335)%TAU
    last=t
    front.rotation.x=rear.rotation.x=roll
    front.rotation.y=-car.steer*.362
    tail.visible=lamp.visible=!car.wreck
    const scale=car.brake?1.46:.57
    tail.scale.set(scale,scale*.57,1)
    pipe.visible=car.boost&&!car.wreck
    pipe.scale.x=.71+Math.cos(t*36)*.12
  })
  s.flush()
  return s
}
