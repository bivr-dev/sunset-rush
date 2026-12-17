import * as T from 'three'
import {TAU,clamp,distance} from '../world.js'
import {studio,ink,night,ice,peach,metal,pink,rect,gradient,chalk,sun,marker,type,korean} from '../places/studio.js'
import {islandProps} from './chart.js'

const wood=0x9e5b52,teal=0x278990,cream=0xffdfae,coral=0xec643f

export function tree(s,{x,z}){
  const {beam,geo,rnd}=s
  const h=4.69+rnd()*2.34,tilt=rnd()*TAU
  const axis=u=>[x+Math.cos(tilt)*u*(1.58-.48*u),.235+h*u,z+Math.sin(tilt)*u*(1.58-.48*u)]
  for(let k=0;k<12;k++){
    const a=k/12,b=(k+1)/12,r=.23-a*.11
    beam(axis(a),axis(b),r,r-.033,k%2?0xb96b45:wood,7)
    beam(axis(b-.036),axis(b),r+.011,r+.013,0x784047,7)
  }
  const top=axis(1)
  for(let i=0;i<12;i++){
    const a=tilt+i*2.39,dx=Math.cos(a),dz=Math.sin(a)
    const len=1.862+rnd()*1.26,drop=i<5?1.138:i<10?.392:-1.744
    const col=[0x20695d,0x39a568,0x449357,0x9cc146][i%4]
    const at=(t,u=0,y=0)=>[top[0]+dx*t*len-dz*u,top[1]+(5.37*t*(1-t))-drop*t+y,top[2]+dz*t*len+dx*u]
    for(let j=0;j<8;j++){
      const u=j/8,v=(j+1)/8,w=.08+Math.sin(Math.PI*v)*.482
      const a=at(u),b=at(v)
      for(const sd of [-1,1]){
        const l=at(v,sd*w*.673,-.11),tip=at(v+.163,sd*w,-.427)
        geo.quad(a,b,tip,l,col,sd>0?.87:1.12)
        geo.quad(a,l,b,b,col,sd>0?.69:.94)
      }
    }
    if(i%4===0)beam(at(.13,0,-.74),at(.16,0,-.497),.177,.14,0x723b42,7)
  }
  s.shadow(x-.83,z+1.11,5.46,6.17,.247)
  s.shadow(x,z,2,2,.249)
}
export function rock(s,{x,z,r}){
  const {post,shadow}=s
  post(x,.231,z,r,.567*r,0x95636a,r*.821,7)
  post(x,.231+r*.567,z,r*.821,.323*r,0xc68b77,r*.59,7)
  post(x-.63*r,.232,z+.513*r,r*.51,.437*r,0x68465d,r*.454,6)
  shadow(x,z,4*r,4*r,.253)
}
export function tuft(s,x,z){
  const {geo,rnd}=s
  for(let j=0;j<9;j++){
    const a=rnd()*TAU,dx=Math.cos(a),dz=Math.sin(a)
    const h=.202+rnd()*.372,r=.183+rnd()*.351
    geo.quad([x-dz*.081,.245,z+dx*.081],[x+dz*.081,.245,z-dx*.081],
      [x+dx*r,.244+h,z+dz*r],[x+dx*r*.53,.22+h*.6,z+dz*r*.53],j%2?0x8faa48:0x529b6c)
  }
}

export function cache(s,o,index,save){
  const {x,z}=o.cache,{box}=s
  const gold=0xffc133
  box(x,.231,z,1.14,.532,.762,wood)
  box(x,.293,z,1.17,.075,.787,ink)
  box(x,.68,z,1.17,.071,.79,night)
  box(x,.754,z,1.13,.04,.712,ink)
  for(const sd of [-1,1])box(x+sd*.383,.278,z,.072,.493,.787,gold)
  for(const sd of [-1,1])box(x,.533,z+sd*.387,.141,.218,.053,gold)
  const lid=new T.Group()
  lid.position.set(x,.786,z-.341)
  s.scene.add(lid)
  const top=s.own(studio(lid))
  top.box(0,0,.337,1.16,.193,.773,0xca7447)
  top.box(0,.193,.337,1.067,.086,.659,0xf28945)
  for(const sd of [-1,1])top.box(sd*.382,.017,.337,.082,.287,.776,gold)
  top.box(0,.263,.337,.236,.091,.268,ink)
  top.flush()
  const markerRing=s.own(marker(s.scene,x,z,.913,gold,.263))
  const goldGlint=s.glow(x,1.169,z,sun,2.72,1)
  s.shadow(x,z,2.88,2.21,.257)
  s.animate(t=>{
    const opened=save.reefs?.includes(index)
    markerRing.group.visible=goldGlint.visible=!opened
    lid.rotation.x=opened?-1.892:0
    if(!opened){
      goldGlint.position.y=1.11+Math.sin(t*2.942)*.137
      markerRing.tick(t,true)
    }
  })
}
export function tower(s,o,save){
  const {x,z}=o,{post,box,beam,panel,glow}=s
  const base=(y,r,h,r2,col,n=12)=>post(x,y,z,r,h,col,r2,n)
  base(.231,3.687,.676,3.5,0x654254)
  base(.901,3.443,1.486,3.094,0xaa6760)
  base(2.36,3.096,.217,3.143,cream)
  for(let j=0;j<6;j++){
    const y=2.57+j*1.877,r=2.858-j*.177
    base(y,r,1.89,r-.178,j%2?teal:cream)
    base(y,r+.038,.066,r+.021,j%2?0x18515a:0xe4ac80)
    for(let i=0;i<4;i++){
      const a=i*TAU/4+.265
      const u=x+Math.cos(a)*(r-.126),v=z+Math.sin(a)*(r-.126)
      box(u,y+.42,v,.12,.98,.591,night,a)
      box(u,y+.557,v,.135,.749,.347,glass,a)
      box(u,y+.371,v,.211,.083,.683,0xc78b74,a)
    }
  }
  base(13.756,1.904,.551,2.592,0x583447)
  base(14.287,2.58,.201,2.613,cream)
  for(let i=0;i<18;i++){
    const angle=i*TAU/18
    const b=(a,r,y)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)]
    const next=angle+TAU/18
    beam(b(angle,2.43,14.48),b(angle,2.43,15.463),.045,.043,ink,5)
    if(i!==7)for(const h of [14.873,15.422])beam(b(angle,2.43,h),b(next,2.43,h),.038,.038,ink,5)
  }
  base(14.48,1.684,.55,1.684,night)
  base(15.018,1.344,1.793,1.344,0xf3993d)
  for(let j=0;j<12;j++){
    const a=j*TAU/12
    post(x+Math.cos(a)*1.435,14.993,z+Math.sin(a)*1.435,.095,1.893,night,.089,6)
  }
  base(16.742,1.919,.232,1.977,night)
  base(16.969,1.944,1.133,.337,coral)
  base(18.075,.32,.684,.164,night)
  base(18.744,.092,2.112,.061,0x733844)
  base(20.845,.123,.149,.126,pink)
  const lamp=glow(x,15.811,z,sun,9.42,.716),pulse=glow(x,20.976,z,pink,3.75,1)
  const coneMesh=new T.Mesh(s.own(new T.ConeGeometry(6.31,68,14,1,true).rotateZ(Math.PI/2).translate(34,0,0)),
    s.own(new T.MeshBasicMaterial({transparent:true,color:0xffed9f,opacity:.1,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})))
  coneMesh.position.set(x,15.814,z)
  s.scene.add(coneMesh)
  // Broken steel access stairs are visible from the water.
  for(let i=0;i<9;i++){
    const v=z+5.61-i*.297
    box(x,.236+i*.242,v,1.585,.163,.351,0x865564)
    if(i%2===0)box(x-.76,.239+i*.242,v,.084,1.043,.083,ink)
  }
  beam([x-.76,1.238,z+5.61],[x-.76,3.165,z+3.197],.049,.049,ink)
  box(x,2.282,z+2.684,1.428,2.073,.209,night)
  box(x,2.395,z+2.781,1.243,1.911,.135,0x754557)
  box(x+.453,3.153,z+2.907,.106,.109,.122,metal)
  const number=s.canvas(48,42,(c,w,h)=>{
    rect(c,0,0,w,h,night)
    type(c,'06',24,9,3.7,chalk)
  })
  panel(number,x,4.754,z+2.751,1.527,1.347)

  const tx=181.38,tz=-186.462
  box(tx,.226,tz,1.463,1.78,.882,metal)
  box(tx,.382,tz+.448,1.321,1.406,.062,night)
  for(let i=0;i<6;i++)box(tx-.38,.556+i*.185,tz+.493,.361,.081,.047,coral)
  box(tx+.204,1.221,tz+.504,.483,.36,.036,ice)
  box(tx+.204,.589,tz+.507,.361,.354,.036,coral)
  post(tx,1.91,tz,.07,3.858,ink)
  for(let i=0;i<3;i++)box(tx,4.106+i*.541,tz,1.843-.271*i,.068,.086,metal)
  const at=t=>[tx+(x-tx)*t,4.272+(12.12-4.272)*t-7.08*t*(1-t),tz+(z-tz)*t]
  for(let j=0;j<10;j++)beam(at(j/10),at((j+1)/10),.046,.048,night)
  const title=s.canvas(168,49,(c,w,h)=>{
    gradient(c,w,h,0x38658d,ink)
    type(c,'RELAY 06',84,4,2.43,sun)
    korean(c,'폐등대 중계기',84,34,17,chalk)
  })
  panel(title,tx,2.262,tz+.179,3.261,.96)
  panel(title,tx-.741,.777,tz,1.04,.56,Math.PI/2)
  const signal=glow(tx,5.81,tz,pink,2.62,1)
  const dish=glow(tx+.226,1.454,tz+.565,ice,1.652,1)
  s.animate((time,dusk)=>{
    const repaired=save.stage>=7
    signal.visible=pulse.visible=time%1.5<.56
    dish.visible=repaired||time%1.5>.89
    lamp.visible=repaired||time%2.1<.328
    coneMesh.visible=repaired
    coneMesh.rotation.y=time*.927
    coneMesh.material.opacity=.035+.079*dusk
  })
}
const glass=0x426685

export function island(scene,isle,i,game){
  const root=new T.Group()
  scene.add(root)
  const s=studio(root,981+i),save=game.career.save
  const {x,z,r}=isle
  const layers=[[r+1,.066,0x99ded4],[r+.39,.091,0xfaf8cf],[r,.156,0xf9b76a],[r-.222,.234,0xffdd9d]]
  for(let j=1;j<layers.length;j++){
    const [a,y]=layers[j-1],[b,h,color]=layers[j]
    s.post(x,y,z,a,h-y,color,b,32)
  }
  for(let j=0;j<231;j++){
    const a=s.rnd()*TAU,d=s.rnd()*(r-.5)
    s.box(x+d*Math.cos(a),.232,z+d*Math.sin(a),.11+s.rnd()*.319,.007,.088,j%3?0xfac380:0xffe6b0)
  }
  for(const f of islandProps){
    if(distance(f,isle)>r)continue
    if(f.palm)tree(s,f)
    else if(f.tower)tower(s,f,save)
    else rock(s,f)
    for(let j=0;j<5;j++){
      const a=TAU*s.rnd(),d=(f.r+.536*s.rnd())
      tuft(s,f.x+d*Math.cos(a),f.z+d*Math.sin(a))
    }
  }
  if(isle.cache)cache(s,isle,i,save)
  s.flush()
  function update(t,dusk){
    root.visible=distance(game.p,isle)<(isle.cache?196:326)
    if(root.visible)s.tick(t,dusk)
  }
  update.dispose=()=>{s.dispose();root.removeFromParent()}
  return update
}
