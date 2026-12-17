import * as T from 'three'
import {projection} from './manta.js'

import {bulbs} from './bulbs.js'
import {TAU} from '../../world.js'
import {attach} from './mesh.js'
import {Fabrication,plating} from './metal.js'

// The original pier still carries all landings and collision volumes.
const height=28.08,count=16,radius=20.96
const angle=(a,r,z=0)=>[Math.cos(a)*r,Math.sin(a)*r,z]

function gondola(fine){
  const pod=new Fabrication()
  const curve=value=>Math.sign(value)*Math.pow(Math.abs(value),.615)
  const at=(a,x,y,z)=>[curve(Math.cos(a))*x,y,-curve(Math.sin(a))*z]
  const n=fine?20:10
  const shell=fine?[
    [.48,.42,-1.22,'rubber'],
    [1.21,1.06,-1.125,'composite'],
    [1.51,1.18,-.984,'alloy'],
    [1.58,1.23,-.94,'coil'],
    [1.84,1.38,-.739,'ceramic'],
    [1.89,1.42,-.56,'steel'],
    [1.78,1.4,-.5,'interior'],
    [1.857,1.415,-.395,'visor'],
    [1.91,1.364,.412,'glass'],
    [1.856,1.281,.71,'visor'],
    [1.968,1.389,.815,'rubber'],
    [1.951,1.37,.917,'lamp'],
    [1.76,1.26,1.09,'ceramic'],
    [1.22,.91,1.176,'alloy'],
    [.421,.36,1.21,'petrol']
  ]:[
    [0,0,-1.195,'alloy'],
    [1.74,1.344,-.916,'ceramic'],
    [1.82,1.388,-.601,'interior'],
    [1.849,1.427,-.498,'glass'],
    [1.838,1.307,.67,'rubber'],
    [1.961,1.412,.81,'lamp'],
    [1.906,1.35,.952,'ceramic'],
    [0,0,1.201,'petrol']
  ]
  for(let i=0;i<shell.length-1;i++){
    const a=shell[i],b=shell[i+1]
    pod.grid(n,1,(u,v)=>at(u*TAU,...(v?b:a)),a[3])
  }
  if(!fine){
    pod.box(0,0,0,.135,1.96,3.03,'composite')
    for(const k of [-1,1])pod.box(1.749*k,-.621,0,.331,.27,1.32,'taxi')
    return pod.geo()
  }
  for(const s of [-1,1]){
    pod.tube([0,s*1.21,0],[0,s*1.246,0],.593,.48,'rubber',n,true)
    pod.box(0,s*1.117,0,.227,.51,3.22,'composite')
    for(const k of [-1,1]){
      pod.strut([1.04*k,-.637,1.35*s],[.892*k,.824,1.336*s],.134,.159,.083,.174,'alloy')
      pod.box(k*1.79,-.654,.401*s,.274,.418,.22,'anode')
      pod.box(k*1.928,-.629,.404*s,.039,.123,.181,'taxi')
      if(fine){
        pod.box(.68*k,-.733,1.323*s,.446,.194,.081,'steel')
        pod.box(.67*k,-.742,1.372*s,.206,.039,.039,'milk')
      }
    }
    pod.box(0,-.017,s*1.389,.093,1.41,.112,'composite')
    for(let m=-4;m<=4;m++)pod.box(.193*m,1.16,s*.613,.13,.073,.37,'composite')
  }
  pod.tube([0,0,-1.64],[0,0,-1.38],.462,.448,'alloy',12,true)
  pod.tube([0,0,1.43],[0,0,1.64],.369,.283,'steel',10,true)
  pod.tube([0,0,1.64],[0,0,1.684],.209,.189,'coil',10,true)
  return pod.geo()
}

// Distant luminous trims use only their outward face. Exposed structural
// rails keep their full section, including the bracing seen from the beach.
function track(detail,fine){
  const volume=detail.arc.bind(detail)
  detail.arc=(a,b,r,w,z,d,col,n=8)=>{
    if(fine)return volume(a,b,r,w,z,d,col,n)
    n=Math.ceil(n*.69)
    if(d>.4||w>.42)return volume(a,b,r,w,z,d,col,n)
    detail.grid(n,1,(u,v)=>angle(a+(b-a)*u,r-(v-.5)*w,z+Math.sign(z)*d*.5),col)
  }
  return detail
}

function rotor(fine){
  const rim=track(new Fabrication(),fine),points=[]
  for(const k of [-1,1]){
    const z=1.825*k
    rim.arc(0,TAU,radius-1.149,.428,z,.396,'rubber',128)
    rim.arc(0,TAU,radius-1.276,.101,z+k*.195,.094,'pulse',128)
    rim.arc(0,TAU,radius-.976,.07,z+k*.126,.16,'coil',128)
    for(let i=0;i<count;i++){
      const a=TAU*i/count,b=TAU*(i+1)/count
      rim.arc(a+.091,b-.093,radius,.534,z+k*.232,.257,'alloy',4)
      rim.arc(a+.105,b-.103,radius,.237,z+k*.405,.097,i%4===0?'taxi':'indigo',4)
      rim.strut(angle(a-.023,radius-1.089,z),angle(a,radius,k*2.021),.43,.257,.197,.186,'steel')
      rim.strut(angle(a+.027,radius-1.106,z),angle(a,radius,k*2.021),.37,.257,.186,.186,'alloy')
      rim.tube(angle(a,radius,k*1.466),angle(a,radius,k*2.042),.443,.398,'steel',fine?10:6)
      if(fine)rim.tube(angle(a,radius,k*2.042),angle(a,radius,k*2.136),.385,.282,'ceramic',10)
      rim.tube(angle(a,radius,k*(fine?2.136:2.045)),angle(a,radius,k*2.17),.231,.182,'lamp',fine?10:6,true)
      points.push([angle(a,radius,k*2.25),0x67faff])
      for(let j=0;j<2;j++){
        const t=j?b-.088:a+.088,l=j?-1:1
        rim.strut(angle(t-l*.021,radius-1.213,k*1.867),angle(t+l*.017,radius-.133,k*2.1),.381,.36,.246,.27,'steel')
      }
      if(fine)for(let j=0;j<4;j++){
        const t=a+.129+j*.042
        rim.strut(angle(t,radius-.272,k*2.091),angle(t+.014,radius+.22,k*2.091),.152,.118,.17,.118,j===0?'safety':'composite')
      }
    }
  }
  return {rim,points}
}

function stationary(fine){
  const b=track(new Fabrication(),fine),points=[]
  for(const side of [-1,1]){
    const z=side*2.15
    b.arc(0,TAU,23.36,.994,z,1.13,'steel',144)
    b.arc(0,TAU,23.795,.337,z+.365*side,.63,'ceramic',144)
    b.arc(0,TAU,22.918,.107,z+.41*side,.571,'lamp',144)
    b.arc(0,TAU,22.75,.142,side*1.77,.36,'indigo',144)
    b.arc(0,TAU,18.99,.38,side*1.84,.483,'alloy',128)
    b.arc(0,TAU,19.183,.111,side*1.98,.346,'coil',128)
    b.arc(0,TAU,18.554,.096,side*1.83,.081,'lamp',128)
    for(let j=0;j<24;j++){
      const a=j*TAU/24,t=(j+1)*TAU/24
      const regular=j%3
      b.arc(a+.004,t-.01,23.38,.45,side*2.747,.194,regular?'composite':'anode',5)
      b.arc(a+.019,t-.017,23.349,regular?.129:.259,side*2.846,.069,regular?'coil':'milk',5)
      b.arc(a+.002,a+.026,23.39,.924,side*2.921,.244,'alloy',2)
      b.arc(a+.002,a+.014,23.396,.64,side*3.046,.05,'taxi',1)
      if(!regular)points.push([angle(a+.012,23.34,side*3.12),0xff9c54])
      if(side>0)for(let i=0;i<(fine?3:1);i++){
        const u=a+i*TAU/72
        b.strut(angle(u,23.53,-1.598),angle(u+.049,23.53,1.596),.368,.277,.417,.277,'steel')
        b.strut(angle(u+.018,19.03,-1.691),angle(u+.049,19.03,1.675),.118,.181,.189,.112,'alloy')
      }
    }
    for(let i=0;i<6;i++){
      const a=(i+.08)*TAU/6
      const tone=i===1||i===4?'indigo':'coil'
      b.arc(a,a+.73,17.94,.584,side*2.13,.69,'steel',19)
      b.arc(a+.025,a+.652,17.742,.109,side*2.49,.144,tone,16)
      b.arc(a+.024,a+.621,17.984,.115,side*2.485,.089,tone,16)
      b.arc(a+.15,a+.566,18.381,.594,side*2.09,.141,'alloy',11)
      b.arc(a+.23,a+.465,18.435,.115,side*2.314,.436,'pool',7)
      b.arc(a+.721,a+.937,18.324,.107,side*.36,.028,'pulse',6)
      if(fine){
        for(let l=0;l<9;l++){
          const t=a+.22+l*.031
          b.arc(t,t+.021,18.359,.311,side*2.24,.158,'rubber',1)
        }
      }
      b.strut(angle(a+.077,18.95,side*1.866),angle(a+.152,17.813,side*2.094),.83,.654,.352,.498,'ceramic')
      b.strut(angle(a+.451,17.847,side*2.1),angle(a+.499,19.022,side*1.89),.613,.684,.814,.671,'ceramic')
      b.arc(a+.02,a+.21,17.34,.117,side*2.03,.051,'milk',4)
      if(side===1)for(let l=0;l<4;l++){
        const t=a+.09+l*.169
        b.tube(angle(t,17.78,-2.01),angle(t,17.78,2.01),.103,.103,'steel',6)
      }
    }
  }
  return {b,points}
}

function terminal(){
  const b=new Fabrication()
  const at=(x,y,z)=>[x,y-height,z]
  for(const s of [-1,1]){
    const x=s*17.256
    for(const k of [-1,1]){
      const post=(dx,y,dz)=>at(x+s*dx,y,k*dz)
      b.box(...post(0,.76,4.802),6.8,1.31,3.26,'composite')
      b.strut(post(.66,1.29,4.775),post(2.86,15.89,3.97),3.84,2.815,1.47,2.016,'alloy')
      b.strut(post(-.71,.81,4.812),post(-4.71,8.34,3.612),2.46,2.644,1.731,1.456,'steel')
      b.strut(post(-1.73,1.29,4.82),post(-5.43,7.62,3.37),.52,2.4,.329,1.75,'ceramic')
      b.strut(post(.305,.57,6.342),post(2.776,15.481,4.928),.479,.244,.152,.262,'coil')
      b.strut(post(1.112,.52,6.355),post(3.089,15.686,4.97),.318,.254,.106,.219,'indigo')
      b.strut(post(.732,1.83,4.846),post(4.96,19.387,2.863),.996,1.875,.618,.622,'composite')
      b.strut(post(-1.526,.675,4.825),post(-7.088,6.825,3.706),.724,.982,.46,.663,'anode')
      b.strut(post(-1.521,.716,5.35),post(-7.088,6.825,4.071),.306,.233,.159,.193,'lamp')
      for(const [dx,y,z] of [[2.89,15.59,4.531],[-4.705,8.36,3.857]]){
        const hub=(d)=>post(dx,y,z+d)
        b.tube(hub(-2.03),hub(.66),1.45,1.183,'rubber',14,true)
        b.tube(hub(.66),hub(.892),.83,.908,'ceramic',12,true)
        b.tube(hub(.89),hub(.945),.67,.667,'indigo',12,true)
        b.tube(hub(.947),hub(.982),.445,.415,'alloy',12,true)
      }
      for(let j=0;j<7;j++)b.box(...post(-.18+j*.094,2.37+j*.461,6.127),1.91,.196,.361,j===0?'safety':'steel')
    }
  }
  b.box(...at(0,1.972,0),26.21,3.86,11.17,'composite')
  b.box(...at(0,2.147,0),26.92,2.649,11.395,'visor')
  b.box(...at(0,3.735,0),27.54,.492,11.799,'ceramic')
  b.box(...at(0,4.018,0),26.89,.152,11.538,'coil')
  b.box(...at(0,4.6,0),16.97,1.109,8.76,'alloy')
  b.box(...at(0,5.14,0),17.42,.174,9.14,'rubber')
  for(const k of [-1,1]){
    const z=k*5.777
    for(let i=-7;i<=7;i++){
      b.box(...at(i*1.7,2.06,z),.133,2.981,.132,'alloy')
      if(Math.abs(i)>3)for(let j=0;j<4;j++)
        b.box(...at(i*1.67+.758,1.53+j*.291,z),1.26,.055,.11,'sill')
    }
    b.box(...at(0,1.781,z),5.7,3.39,.272,'steel')
    b.box(...at(0,1.551,z+.182*k),4.925,2.925,.164,'rubber')
    b.box(...at(0,1.53,z+.271*k),4.335,2.48,.105,'glass')
    b.box(...at(0,1.55,z+.334*k),.093,2.43,.098,'composite')
    b.box(...at(0,3.32,z+.557*k),8.48,.119,1.82,'coil')
    b.box(...at(0,3.44,z+.57*k),8.57,.242,1.85,'steel')
    b.box(...at(0,.225,z+.583*k),8.46,.266,1.98,'composite')
  }
  return b
}

export function starWheel(parent){
  const base=new T.Group()
  base.name='shore/starlight'
  base.position.set(80.03,height,-19.12)
  base.rotation.y=-.063
  parent.add(base)
  const coat=plating(),swim=projection(base)
  const {b,points}=stationary(true)
  const trackMesh=b.attach(base,coat,'magnetic track',false)
  const farTrack=stationary(false).b.geo()
  terminal().attach(base,coat,'Starlight Terminal')
  const rotorGroup=new T.Group()
  rotorGroup.name='shore/rotor'
  base.add(rotorGroup)
  const mobile=rotor(true)
  const carrier=mobile.rim.attach(rotorGroup,coat,'capsule carriers',false)
  const farCarrier=rotor(false).rim.geo()
  const drive=bulbs(rotorGroup,mobile.points,2.64,true)
  const sensors=bulbs(base,points,3.07,false)
  const pods=attach(base,new T.InstancedMesh(gondola(true),coat,count),'gondolas',false)
  pods.instanceMatrix.setUsage(T.DynamicDrawUsage)
  pods.boundingSphere=new T.Sphere(new T.Vector3(),radius+3.7)
  const matrix=new T.Matrix4()
  const detail=[trackMesh.geometry,carrier.geometry,pods.geometry]
  const distant=[farTrack,farCarrier,gondola(false)]
  return (frame,observer)=>{
    const near=base.position.distanceToSquared(observer)<(frame.low?47:81)**2
    const lod=near?detail:distant
    trackMesh.geometry=lod[0]
    carrier.geometry=lod[1]
    pods.geometry=lod[2]
    const {time,dusk}=frame
    const a=(time*.103)%TAU
    rotorGroup.rotation.z=a
    for(let i=0;i<count;i++){
      const r=i*TAU/count+a
      matrix.makeRotationZ(.011*Math.sin(3*r+time*.93))
      matrix.setPosition(Math.cos(r)*radius,Math.sin(r)*radius,0)
      pods.setMatrixAt(i,matrix)
    }
    pods.instanceMatrix.needsUpdate=true
    coat.userData.weather(frame)
    swim(frame,near)
    drive(time,dusk)
    sensors(time,dusk)
  }
}

