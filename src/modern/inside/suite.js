import * as T from 'three'
import {identity} from '../facades/identities.js'
import {collection} from './collection.js'
import {habitat} from './habitat.js'
import {planter} from './greenhouse.js'
import {provisions,cashPoint,dining} from './provisions.js'
import {random} from '../../world.js'
import {furnish} from '../../places/fixtures.js'

const graphite=0x14182a,brass=0x9eaec1,walnut=0x6a4a48,paper=0xdbe7ee,steel=0xb6c6df
const colors={
  store:[0x354d68,0x176563,0x35ffbd,0x42caff],
  diner:[0x593043,0x95253d,0xff4550,0xff9744],
  arms:[0x2a3346,0x211d29,0xff821b,0x51a7ff],
  wear:[0x452442,0x752143,0x25dae9,0xff318b],
  arcade:[0x332751,0x241439,0x4fe1ff,0xf432bc],
  club:[0x2e173a,0x140d24,0xff1552,0x694ffd],
  flat:[0x333459,0x75595c,0xff885b,0x54d6ff],
  house:[0x4d5772,0x337178,0x72ffd1,0xff945e],
  villa:[0x685561,0x966653,0xffae52,0x66a5ff],
  dealer:[0x354866,0x11223a,0xf63852,0x36ddff],
  shop:[0x414159,0x1a2133,0xff7248,0x31caff],
  garage:[0x2f3452,0x171931,0xff6241,0x45ddff],
  bank:[0x365069,0x274161,0xffc360,0x2ae5ff],
  clinic:[0x99bdcf,0x246d7a,0x77ffe5,0x67bbff],
  police:[0x314164,0x233156,0xfd4147,0x42a7ff],
  range:[0x354159,0x171929,0xff6f27,0x4edcff]
}
const caption={
  store:'신선 식품 · 스낵',diner:'아침부터 저녁까지',arms:'장비 · 탄약 · 사격장',wear:'리프  /  레이싱 웨어',
  arcade:'아케이드 · 에어하키',club:'오늘 밤의 라이브',flat:'팜스 아파트',house:'미드타운',villa:'코럴 저택',
  dealer:'신차 전시장',shop:'인디고 정비소',garage:'개인 차고',bank:'애저  /  은행',clinic:'접수 · 진료',police:'미드타운 경찰서',range:'하버 사격장'
}
const css=n=>'#'+n.toString(16).padStart(6,'0')
export function palette(room,save){
  const id=room.place.id
  const [base,edge,bulb,fill]=colors[id]
  const home=['flat','house','villa'].includes(id)
  const theme=home&&room.decor?.theme?room.theme:null
  const wall=theme?.colors?.[2]??base,trim=theme?.colors?.[3]??edge
  const accent=theme?.accent??room.place.color??0x81ffdc
  const dark=['club','arcade'].includes(id)
  const workshop=['garage','shop','range'].includes(id)
  const hour=(save.clock??1080)/60
  const night=hour<5||hour>19
  const sunset=!night&&(hour>16||hour<8)
  return {id,wall,trim,accent,bulb,fill,home,dark,workshop,night,sunset}
}

export function plaque(s,text,sub,tint,mode='gold'){
  return s.canvas(400,112,(c,w,h)=>{
    c.fillStyle=mode==='cream'?'#f1debf':mode==='blue'?'#192535':'#221d20'
    c.fillRect(0,0,w,h)
    c.strokeStyle=css(tint)
    c.lineWidth=2
    c.strokeRect(4,4,w-8,h-8)
    c.strokeStyle=mode==='cream'?'#997347':'#f3c588'
    c.lineWidth=.63;c.strokeRect(8,8,w-16,h-16)
    c.textAlign='center';c.textBaseline='middle'
    c.font=(mode==='neon'?'italic 700 61px Helvetica, sans-serif':'700 61px Georgia, serif')
    c.shadowBlur=mode==='neon'?19:3;c.shadowColor=css(tint)
    c.fillStyle=mode==='cream'?'#472515':mode==='neon'?css(tint):'#ffdfaa'
    c.fillText(text,w*.5,sub?42:56,359)
    c.shadowBlur=0
    if(sub){
      c.font='600 18px "Apple SD Gothic Neo", sans-serif'
      c.fillStyle=mode==='cream'?'#755434':'#f7e6c9'
      c.fillText(sub,w*.5,84,345)
      c.fillRect(28,83,52,1.25);c.fillRect(320,83,52,1.25)
    }
  })
}

export function lightRoom(s,room,pal,ctx){
  const {workshop,dark,home,night,sunset,bulb,fill,id}=pal
  const rain=ctx.settings.rain||0
  const wide=room.place.width
  const hemi=new T.HemisphereLight(dark?0x929ce8:workshop?0x8aace9:0xa6c4f4,dark?0x871da1:0x694568,dark?.946:workshop?1.086:1.392)
  const key=new T.DirectionalLight(night?0x9ebeff:sunset?0xffc3bd:0xe9efff,dark?.741:night?1.176:(1.914-.53*rain))
  key.position.set(-7.614,11,5.51)
  key.target.position.set(0,.45,-.83)
  const extent=Math.max(8.76,wide*.72)
  s.animate(()=>{
    key.castShadow=ctx.settings.detail!==0
    const side=ctx.settings.detail===2?1536:1024
    if(key.shadow.mapSize.x!==side){
      key.shadow.mapSize.set(side,side)
      key.shadow.map?.setSize(side,side)
    }
  })
  Object.assign(key.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:.206,far:39})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias=.026
  key.shadow.bias=-.000247
  key.shadow.radius=2.48
  s.root.add(hemi,key,key.target)
  s.own(key)
  const length=room.bounds.south-room.bounds.north
  for(const dir of [-1,1]){
    const lamp=new T.PointLight(dir===-1?bulb:fill,dark?32.73:home?26.3:39.741,11,1.876)
    lamp.position.set(dir*wide*.302,3.316,-1.373)
    s.root.add(lamp)
    if(dark)s.animate(t=>{
      lamp.intensity=29.32+8.74*Math.sin(t*3.478+dir*2.137)
      lamp.position.z=-1.45+1.9*Math.cos(t*1.131+dir*.7)
    })
    if(id==='garage'&&length>17)lamp.position.z=room.bounds.north+length*.42
  }
  const wash=new T.PointLight(dark?0xff4cd5:0xe9eeff,dark?10.873:19.287,10.772,1.81)
  wash.position.set(.236,3.373,1.38)
  s.root.add(wash)
  const rim=new T.PointLight(pal.accent,dark?13.66:9.91,6.714,1.941)
  rim.position.set(.14,2.941,room.bounds.north+1.12)
  s.root.add(rim)
}

function beyondGlass(s,room,pal,ctx){
  const r=random(87793)
  const {night,sunset}=pal
  const front=room.bounds.north
  const ground=pal.id==='villa'?-7.14:pal.id==='flat'?-4.412:.022
  s.slab(0,ground-.156,-17,54,.116,31,0x83756e,'concrete')
  s.slab(0,ground-.089,-12,48,.069,4.917,0x433c37,'stone')
  s.slab(0,ground-.031,-11.7,48,.019,.091,0xe6bc4a,'satin')
  for(const z of [-9.42,-14.61])s.slab(0,ground,z,48,.14,.29,0xab9783,'concrete')
  const palette=[0x302b44,0x51495e,0x5a3c48,0x3f506c,0x33324d]
  for(let i=-4;i<=4;i++){
    const x=i*5.914,y=ground+1.261
    const z=-18-r()*3.24
    const h=7.431+r()*12.12
    s.slab(x,ground-.04,z,5.87,h,3.951,palette[(i+4)%5],'plaster')
    const tint=[0xf36128,0xff2e74,0x46c1ff,0x44efff][(i+4)%4]
    s.slab(x+2.617,ground+.411,z+2.11,.092,h-.537,.118,tint,'led')
    for(let f=0;f<Math.floor(h/2.52);f++){
      s.slab(x,y+f*2.52-.166,z+2,5.97,.13,.21,0x465770,'plate')
      for(let k=-1;k<=1;k++){
        const col=night&&r()>.34?0xdd9953:sunset&&r()>.529?0xad4776:0x315d89
        s.slab(x+k*1.793,y+f*2.52,z+1.979,1.384,1.318,.077,col,night?'lamp':'gloss')
        s.slab(x+k*1.793,y+f*2.52,z+2.026,.072,1.319,.053,graphite,'metal')
      }
    }
    s.slab(x,ground+2.671,z+2.42,5.54,.171,1.079,tint,'led')
  }
  const palms=ctx.scene.getObjectByName('shore')
  if(palms)for(const key of ['shore/trunks 0','shore/coconuts 0']){
    const src=palms.getObjectByName(key)
    if(!src)continue
    const mesh=s.own(new T.InstancedMesh(src.geometry,src.material,4))
    const o=new T.Object3D()
    for(let j=0;j<4;j++){
      o.position.set([-8.39,-3.91,5.46,8.911][j],ground,[front-1.51,front-9.82,front-9.634,front-1.87][j])
      o.rotation.y=j*3.571
      o.scale.setScalar((pal.id==='villa'?.827:.553)+.052*j)
      o.updateMatrix()
      mesh.setMatrixAt(j,o.matrix)
    }
    mesh.receiveShadow=true
    s.root.add(mesh)
  }
}

function wallLights(s,room,pal){
  const {north}=room.bounds
  const {width}=room.place
  for(const dir of [-1,1]){
    const x=dir*(width*.5-.341)
    for(let j=0;j<3;j++){
      const z=north+1.831+j*3.92
      s.slab(x,1.813,z,.142,1.43,.263,graphite,'metal')
      s.slab(x-dir*.081,1.897,z,.154,1.294,.164,pal.dark?pal.accent:pal.bulb,'led')
      for(const y of [1.845,2.379,3.158])s.box(x-dir*.089,y,z,.196,.062,.197,brass,0,'metal')
      s.glow(x-dir*.245,2.481,z,pal.dark?pal.accent:pal.bulb,.949,1.77)
    }
  }
}

function walls(s,room,pal,ctx){
  const {x,north:n,south}=room.bounds,{width:w}=room.place
  const {wall,trim,accent,home,dark,workshop,id}=pal
  const darkWall=home?'oak':'plate'
  const window=home||['bank','dealer','diner','wear','clinic'].includes(id)
  const header=home?5.335:4.962
  const halfHome=pal.id==='flat'
  const middle=home?(halfHome?2.855:3.117):4.795
  if(window){
    beyondGlass(s,room,pal,ctx)
    s.slab(0,0,n-.156,w+.213,1.193,.311,wall,'plate')
    s.slab(0,1.186,n-.154,middle,3.291,.302,wall,'plate')
    s.slab(0,4.227,n-.156,w+.217,3.712,.308,wall,'plaster')
    for(const side of [-1,1]){
      const k=side*(w+middle)*.25
      const span=(w-middle)*.5
      const count=Math.max(2,Math.floor(span/1.198))
      s.slab(k,1.17,n-.181,span,3.171,.046,0x96adaa,'glass')
      s.slab(k,1.154,n+.035,span,.101,.39,paper,'marble')
      for(let i=0;i<=count;i++){
        const u=k+(i/count-.5)*span
        s.slab(u,1.163,n-.035,.074,3.192,.151,graphite,'metal')
        s.slab(u-.043,1.189,n-.019,.023,3.147,.069,brass,'polish')
      }
      s.slab(k,3.643,n-.056,span,.063,.144,graphite,'metal')
      for(let i=0;i<(home?8:2);i++){
        const x=side*(w*.5-.128-i*.116)
        if(home)s.post(x,.334,n+.146+(i%2)*.076,.1,3.96,i%2===0?trim:wall,.088,10,'fabric')
        else s.slab(x,1.23,n+.032,.076,3.093,.122,brass,'polish')
      }
    }
  }else{
    s.slab(0,0,n-.183,w+.267,7.966,.363,wall,home?'plaster':'plate')
    const count=Math.floor(w*4.321)
    for(let i=0;i<count;i++){
      const u=(i+.5-.5*count)*w/count
      s.slab(u,.824,n+.026,.056,3.542,.076,home?trim:wall,workshop?'metal':'plaster')
    }
  }
  for(const k of [-1,1]){
    const u=(x+.133)*k
    const len=south+3.33-n,mid=(south+3.33+n)*.5
    s.slab(u,0,mid,.291,9.1,len,wall,home?'plaster':'plate')
    s.slab(x*k,0,mid,.128,1.141,len,trim,darkWall)
    for(const y of [.093,.911,1.13,3.742,4.144]){
      s.slab((x-.069)*k,y,mid,.142,.078,len,y<1?trim:brass,y<1?darkWall:'metal')
    }
    for(const z of [n+.32,n+4.531,n+8.608])s.slab((x-.132)*k,.125,z,.263,4.443,.296,trim,'plaster')
    if(!home){
      for(let i=0;i<3;i++){
        const px=k*(middle*.5+.129+i*.148)
        s.slab(px,1.165,n+.034,.061,3.191,.157,i===1?brass:trim,'metal')
      }
    }
  }
  s.slab(0,0,n+.032,w,1.129,.124,trim,darkWall)
  for(const y of [.071,.951,1.087,4.134,4.271,4.398]){
    s.slab(0,y,n+.111,w,.081,.203,y<1?trim:brass,y<1?darkWall:'polish')
  }
  s.slab(0,4.372,n+.311,w,.273,.756,trim,'plaster')
  s.slab(0,4.365,n+.621,w,.053,.183,pal.dark?accent:pal.bulb,'led')
  if(!home){
    const name=id==='clinic'?'ST. PALM':room.place.brand
    const logo=s.canvas(480,128,c=>identity(c,name,[css(id==='store'?pal.bulb:accent),'#17243d',caption[id]]))
    s.box(0,2.497,n+.152,4.652,1.271,.238,graphite,0,'metal')
    for(let i=1;i<=4;i++)for(const dir of [-1,1]){
      s.slab(dir*(2.285+i*.13),2.36+i*.114,n+.106,.09,1.451-i*.175,.159,i%2?trim:brass,'metal')
    }
    s.panel(logo,0,2.549,n+.283,4.485,1.191)
    s.glow(0,3.154,n+.345,accent,4.647,.34)
  }else{
    s.slab(0,header-.237,n+.646,w,.238,1.44,wall,'plaster')
    s.slab(0,header-.271,n+1.323,w,.092,.135,trim,'metal')
  }
  wallLights(s,room,pal)
}

function floors(s,room,pal){
  const {width:w}=room.place,{north:n,south}=room.bounds
  const {id,home,dark,workshop}=pal
  const len=south-n+4.7,z=n+len*.5
  const map=workshop||['arms','arcade','store','wear'].includes(id)?'plate':home&&id!=='villa'?'oak':['villa','bank','dealer','clinic'].includes(id)?'marble':'stone'
  const skin=home&&room.decor?.theme?room.theme?.colors?.[0]:null
  const tint=dark?0x544574:skin||(home?0xd9b6b1:workshop?0x596580:id==='diner'?0xd3b6d1:0x8998b3)
  s.slab(0,-.247,z,w+.04,.247,len,tint,map)
  if(id==='diner'){
    const r=.683
    const count=Math.floor(w/r)
    for(let j=0;j<len/r;j++)for(let i=0;i<count;i++){
      if((i+j)%2!==0)continue
      s.slab((i+.5-count*.5)*r,-.037,n+(j+.5)*r,r-.009,.041,r-.009,0x454449,'marble')
    }
  }
  for(const dir of [-1,1]){
    s.slab((w*.5-.249)*dir,.0015,z,.321,.007,len,pal.trim,map)
    s.slab((w*.5-.492)*dir,.003,z,.04,.007,len,brass,'metal')
    const span=w*.5-1.295
    s.slab((w*.5-span*.5)*dir,.006,south,span,.17,.223,graphite,'metal')
    s.slab((w*.5-span*.5)*dir,.176,south,span,.023,.163,pal.accent,'lamp')
  }
  s.slab(0,.001,south+.021,2.638,.018,.21,steel,'metal')
  for(let j=0;j<8;j++)s.slab(0,.001,south+.281+j*.141,w,.011,.066,graphite,'metal')
  const exit=room.spots.find(o=>o.id==='exit')
  if(exit){
    s.slab(exit.x,.003,exit.z,2.54,.024,1.068,0x383138,'rubber')
    s.slab(exit.x-1.221,.029,exit.z,.034,.009,1.066,brass,'metal')
    s.slab(exit.x+1.221,.029,exit.z,.034,.009,1.066,brass,'metal')
    const mat=s.canvas(320,136,(c,w,h)=>{
      c.fillStyle='#1f2427';c.fillRect(0,0,w,h)
      c.strokeStyle='#c7ac86';c.lineWidth=3;c.strokeRect(6,6,w-12,h-12)
      c.textAlign='center';c.font='bold 38px "Apple SD Gothic Neo",sans-serif'
      c.fillStyle='#f5eedd';c.fillText('거리로',w*.5,61)
      c.font='bold 28px sans-serif';c.fillText('▼   EXIT   ▼',w*.5,102)
    })
    for(const side of [-1,1])s.floor(mat,exit.x+side*.891,.031,exit.z,.586,.437)
  }
  s.shadow(0,n+.15,w*1.44,2.371,.012)
  for(const fixture of room.fixtures){
    if(['dj','staff','dancer'].includes(fixture.type))continue
    s.shadow(fixture.x,fixture.z,fixture.w*1.61,fixture.d*1.792,.013)
  }
}

function commercialExtras(s,room,pal,ctx){
  const {north}=room.bounds
  const {id,accent}=pal
  const {box,beam,post,orb,slab}=s
  for(const fixture of room.fixtures){
    const {x,z,type,variant:dir}=fixture
    if(type==='showcar'||type==='lift'){
      const lift=type==='lift',sport=dir<0
      const color=lift?0xed8924:sport?0xe72734:0x169b94
      const kind=lift?'sedan':sport?'comet':'classic'
      const model=ctx.display(kind,color)
      model.position.set(x,lift?.676:.307,z)
      model.rotation.y=lift?Math.PI:Math.PI-dir*.435
      s.root.add(model)
      s.own({dispose:()=>model.userData.dispose?.()})
      if(lift){
        for(const sd of [-1,1]){
          const u=x+sd*1.519
          box(u,.013,z,.444,.181,1.259,graphite,0,'metal')
          box(u,.178,z,.321,2.921,.489,0xe13622,0,'gloss')
          slab(u,.333,z+.275,.182,2.596,.068,graphite,'metal')
          box(u,1.221,z+.364,.224,.478,.167,0xf1aa32,0,'gloss')
          for(let i=0;i<3;i++)orb(u,1.331+i*.104,z+.451,.039,.031,.016,i===2?0xf74611:0x5adf82,'led')
          box(x+sd*.86,.486,z,.632,.188,5.25,steel,0,'metal')
          box(x+sd*1.192,.466,z,.746,.174,.384,0xdc3922,0,'gloss')
        }
      }else{
        post(x,.019,z,2.638,.232,graphite,2.638,56,'metal')
        post(x,.201,z,2.646,.041,color,2.646,56,'led')
        post(x,.244,z,2.593,.052,0xacb6ba,2.593,56,'metal')
        const u=x+dir*1.52,v=z+2.222
        box(u,.017,v,.447,.089,.37,graphite,0,'metal')
        post(u,.113,v,.042,.931,brass,.042,16,'polish')
        box(u,.978,v,1.308,.459,.128,graphite,0,'metal')
        s.panel(plaque(s,kind.toUpperCase(),'PORT AZURE',color),u,1.003,v+.072,1.251,.421)
      }
      s.shadow(x,z,4.1,7.12,lift?.062:.301)
    }else if(type==='counter'){
      slab(x,.961,z+.048,3.694,.048,1.126,paper,'marble')
      for(const side of [-1,1])post(x+1.747*side,.162,z+.516,.044,.771,brass,.044,16,'polish')
      const terminal=s.canvas(170,100,c=>{
        c.fillStyle='#121d1f';c.fillRect(0,0,170,100)
        c.fillStyle='#66faab';c.font='bold 14px monospace'
        c.fillText('AZURE  /  2096',10,20)
        c.fillRect(8,28,152,2)
        c.font='bold 35px monospace';c.fillText('$0.00',36,69)
        c.font='10px monospace';c.fillText('WELCOME · OPEN',11,90)
      })
      s.panel(terminal,x-1.05,1.18,z+.107,.482,.282)
      for(let a=0;a<4;a++)for(let b=0;b<3;b++){
        box(x-.713+a*.049,1.036,z+.146+b*.058,.042,.021,.049,(a+b)%3?steel:accent,0,'gloss')
      }
      box(x-.637,1.001,z+.21,.261,.043,.217,graphite)
    }
    if(type==='booth'||type==='shelves'||type==='showcar'){
      const h=type==='booth'?3.016:3.551
      const zLamp=z-.081
      post(x,h+.314,zLamp,.015,2.312,graphite)
      post(x,h+.132,zLamp,.31,.217,brass,.08,16,'metal')
      orb(x,h+.089,zLamp,.165,.165,.166,0xffe2b6,'led')
      s.loop(x,h+.126,zLamp,.316,walnut,'metal',true)
      s.glow(x,h+.074,zLamp,0xffcb78,1.346,.849)
    }
    if(type==='atm')cashPoint(s,fixture)
    if(type==='palm')planter(s,fixture,accent)
    if(type==='display'){
      slab(x,1.131,z,3.259,.019,.847,0x98cacd,'glass')
      for(const dir of [-1,1])slab(x+dir*1.607,.701,z,.018,.434,.84,steel,'polish')
    }
    if(type==='ward'){
      for(const i of [-1,1])beam([x+i*.753,.582,z-.874],[x+i*.753,1.106,z-.874],.018,.018,steel,8,'metal')
    }
    if(type==='bed'){
      const tint=room.theme.cover??(id==='villa'?0x355d75:0x4e7568)
      box(x,.81,z+.764,2.683,.089,.432,tint,-.013,'fabric')
      for(const side of [-1,1])orb(x+side*.521,.882,z-1.055,.456,.092,.253,paper,'fabric',side*.062)
    }
    if(type==='wardrobe'){
      for(const side of [-1,1])box(x+side*.069,.861,z+.617,.031,.54,.034,brass,0,'polish')
    }
  }
  if(!pal.home&&id!=='diner'&&id!=='club'&&id!=='arcade'){
    for(const side of [-1,1]){
      const u=side*(room.place.width*.5-1.41)
      for(let i=0;i<3;i++)s.slab(u,3.121+i*.17,north+.104,1.888,.045,.109,pal.accent,'lamp')
    }
  }
}

export function suite(s,room,pal,ctx,save){
  floors(s,room,pal)
  walls(s,room,pal,ctx)
  if(pal.id==='store')provisions(s,room)
  if(pal.id==='diner')dining(s,room)
  const custom=['showcar','lift','shelves','chiller','palm']
  if(pal.id==='wear'){
    custom.push('rack','stack')
    for(const f of room.fixtures)if(f.type==='rack'||f.type==='stack')collection(s,f)
  }
  const model={...room,fixtures:room.fixtures.filter(o=>!custom.includes(o.type))}
  furnish(s,model,save)
  commercialExtras(s,room,pal,ctx)
  habitat(s,room,pal,ctx)
}
