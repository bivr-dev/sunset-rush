import * as T from 'three'
import {TAU,random} from '../../world.js'
import {islands,islandProps,jetties,onDeck} from '../../marine/chart.js'
import {tower,cache} from '../../marine/keys.js'
import {rocks,palms} from '../../island/terrain.js'
import {Surface,art,painted,standard,tint} from './mesh.js'
import {fittings} from './nautical.js'
import {softShadow,shade} from './fabric.js'
import {broadcastPoint} from './radio.js'
import {Fabrication,plating} from './metal.js'

function foam(){
  const c=art(512,96),r=random(9783)
  for(let i=0;i<1905;i++){
    const x=r()*512,y=38+((r()+r()+r())-1.5)*26
    c.fillStyle=i%3===1?'#fffffff1':'#fff4d396'
    c.fillRect(x,y,2+r()*8,1+r()*4)
  }
  const map=painted(c)
  map.wrapS=T.RepeatWrapping
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.651,side:T.DoubleSide})
}

function cays(root,isle,index,mats){
  const {x,z,r}=isle
  const rgen=random(886+index)
  const dune=new Surface(),tide=new Surface(),stones=new Surface(),b=new Surface(),ao=new Surface()
  const radius=(a,v)=>r*v+Math.pow(v,8)*(.26*Math.cos(a*5)+.18*Math.sin(a*7+1)+.14*Math.cos(a*21))
  const band=[[0,.234],[.422,.234],[.684,.234],[.794,.234],[.879,.234],[.933,.232],[.974,.212],[1,.149],[1.047,.071],[1.105,-.14]]
  const point=(u,j)=>{
    const a=TAU*u,t=band[j],d=radius(a,t[0])
    return [x+d*Math.cos(a),t[1],z+d*Math.sin(a)]
  }
  dune.grid(72,band.length-1,(u,v,i,j)=>point(u,j),(u,v,i,j)=>
    tint(j<7?0xfce4ba:0xcfa682,(.859+.17*Math.sin(u*TAU*4+v*8))*(j<7?1:.73)),
    (u,v,i,j)=>{const p=point(u,j);return [p[0]*.166,p[2]*.166]})
  dune.attach(root,mats.sand,'littoral',false).receiveShadow=true
  tide.grid(91,1,(u,v)=>{
    const a=u*TAU,d=radius(a,1.03)+v*.623
    return [d*Math.cos(a),.145+Math.sin(a*17)*.009,d*Math.sin(a)]
  },0xefffff,(u,v)=>[u*19,v])
  const surf=tide.attach(root,mats.wash,'swash',false)
  surf.position.set(x,0,z)
  function tuft(x,z){
    for(let j=0;j<18;j++){
      const a=rgen()*TAU,u=Math.cos(a),v=Math.sin(a)
      const h=.221+rgen()*.531,t=.157+rgen()*.416,w=.057+rgen()*.054
      const col=[0x627333,0x6a7931,0x99863d,0x426928,0x739338][j%5]
      b.grid(2,5,(s,f)=>{
        const half=2*s-1
        const spread=Math.sin(.286+2.814*f)**.817
        const along=t*f*(.363+.637*f)
        const out=w*half*spread
        const curl=.219+h*(f*1.61-f*f*(.47+t*1.391))+.026*half*half*spread
        return [x+u*along-v*out,curl,z+v*along+u*out]
      },(s,f)=>tint(col,.257+.851*f+.19*s))
    }
    if(rgen()>.43)return
    for(let j=0;j<3;j++){
      const a=rgen()*TAU,u=.264*Math.cos(a),v=.232*Math.sin(a)
      const y=.73+rgen()*.296
      b.tube([x,.219,z],[x+u,y,z+v],.012,.008,0x627333,4)
      for(let i=0;i<3;i++){
        const q=a+i*1.161
        b.tube([x+u,y,z+v],[x+u+.113*Math.cos(q),y+.077+.018*i,z+v+.113*Math.sin(q)],
          .034,.004,i===0?0xf38a34:0xd06229,5)
      }
    }
  }
  function rock({x,z,r}){
    const off=rgen()*TAU
    const point=(u,v)=>{
      const a=-u*TAU,w=r*(1+.117*Math.sin(5*a+off))*(1-v**5)
      const h=r*(v*.971-.084)+.214+.13*r*Math.sin(a*3)*Math.sin(v*Math.PI)
      return [x+Math.cos(a)*w*(1-v*.245)+v*.117*r,h,z+Math.sin(a)*w*(1-v*.337)]
    }
    stones.grid(11,6,point,(u,v)=>tint(0xbaa28d,.517+v*.674+.106*Math.sin(u*TAU*3)),
      (u,v)=>[u*r*.91,v*r*.421])
    shade(ao,x,z,3.749*r,3.638*r,.247)
    for(let i=0;i<4;i++)tuft(x+r*Math.cos(i*1.52),z+r*Math.sin(i*1.52))
  }
  for(const f of isle.studio?rocks:islandProps){
    if(f.tower||Math.hypot(f.x-x,f.z-z)>r)continue
    if(!f.palm)rock(f)
    else tuft(f.x,f.z)
  }
  if(isle.studio)for(const p of palms)tuft(p.x,p.z)
  for(let j=0;j<(isle.studio?140:58);j++){
    const a=TAU*rgen(),d=r-.97-rgen()*2.47
    const u=x+d*Math.cos(a),v=z+d*Math.sin(a),s=.041+rgen()*.119
    if(jetties.some(deck=>onDeck({x:u,z:v},deck,.229)))continue
    if(j%13===0){
      for(let k=0;k<5;k++){
        const h=a+k*TAU/5
        b.tube([u,.244,v],[u+.178*Math.cos(h),.261,v+.178*Math.sin(h)],.049,.006,0xd77543,4)
      }
    }else b.ellipsoid(u,.227,v,s,.461*s,.751*s,j%3?0xceaf87:0xecd1a3,5,3)
  }
  if(stones.ix.length)stones.attach(root,mats.reef,'reef stone')
  const details=b.attach(root,mats.flora,'island foliage')
  if(ao.ix.length)ao.attach(root,mats.shade,'wet dunes',false)
  return ({time,low},d)=>{
    const swell=Math.sin(time*1.529+index*.319)
    surf.scale.setScalar(1+.022*swell)
    surf.rotation.y=.019*Math.sin(time*.31)
    details.visible=d<(low?37:83)
  }
}

function relay(root,maps,save){
  const towerAt=islandProps.find(o=>o.tower)
  const {x,z}=towerAt
  const s=fittings(root,maps)
  tower(s,towerAt,save)
  s.flush()
  const b=new Fabrication()
  for(let i=0;i<22;i++){
    const t=i*TAU/22,u=Math.cos(t),v=Math.sin(t)
    b.tube([x+u*1.821,13.286,z+v*1.821],[x+u*2.449,14.22,z+v*2.449],.076,.087,0x624838,5)
    b.tube([x+u*1.419,15.611,z+v*1.419],[x+u*1.418,15.694,z+v*1.418],.033,.034,0x2c4348,5)
  }
  b.box(x,4.494,z+2.827,1.532,.091,.641,0x79513e)
  b.box(x,2.561,z+2.946,1.641,.13,.491,0x57453a)
  b.box(x,3.489,z+2.867,1.074,1.448,.046,0x754f3d)
  for(let i=-2;i<=2;i++)b.box(x+i*.211,3.486,z+2.906,.026,1.514,.047,0x51382d)
  for(let j=0;j<2;j++)b.tube([x-.491,2.914+j*1.099,z+2.932],[x+.457,2.886+j*1.144,z+2.954],.054,.051,0x482e27,5)
  // Retain the sealed door, storm damage, working beam and mission placard.
  for(let i=0;i<6;i++){
    const a=(i+.5)*TAU/6
    const post=(r,h)=>[x+Math.sin(a)*r,h,z+Math.cos(a)*r]
    b.tube(post(3.54,.682),post(2.171,12.83),.283,.155,'steel',6)
    b.tube(post(3.211,2.312),post(2.428,12.441),.069,.042,'copper',5)
    b.tube(post(2.298,12.876),post(2.541,14.291),.151,.143,'alloy',5)
    for(let j=0;j<4;j++)b.tube(post(3.53-.321*j,2.78+j*2.67),post(3.505-.321*j,2.942+j*2.67),.165,.173,j%2?'alloy':'safety',6)
  }
  b.tube([x,14.029,z],[x,14.122,z],2.537,2.558,'taxi',28)
  b.tube([x,2.157,z],[x,2.247,z],3.244,3.221,'pool',28)
  const mat=plating()
  b.attach(root,mat,'abandoned gallery')
  return frame=>{mat.userData.weather(frame);s.tick(frame.time,frame.dusk)}
}

function treasure(root,maps,o,i,save){
  const s=fittings(root,maps)
  cache(s,o,i,save)
  s.flush()
  const {x,z}=o.cache
  const b=new Fabrication()
  for(const k of [-1,1]){
    for(let j=0;j<5;j++)b.box(x+(.447-.217*j),.532,z+k*.377,.014,.364,.014,0x593730)
    for(const side of [-1,1])b.box(x+k*.552,.542,z+.37*side,.089,.52,.06,0xae7843)
  }
  b.panel(x,.268,z,1.412,.092,.986,'composite',.149)
  b.panel(x,.318,z,1.325,.048,.89,'copper',.143)
  for(const side of [-1,1]){
    b.box(x,.422,z+.396*side,.656,.073,.047,'rubber')
    for(let j=0;j<4;j++)b.box(x-.197+j*.132,.423,z+.433*side,.088,.046,.021,'coil')
  }
  const mat=plating()
  b.attach(root,mat,'cache hardware')
  return frame=>{mat.userData.weather(frame);s.tick(frame.time,frame.dusk)}
}

export function islets(parent,maps,game){
  const mats={
    sand:standard({map:maps.sand,normalMap:maps.sandN,roughness:.931,metalness:0}),
    reef:standard({map:maps.concrete,normalMap:maps.concreteN,roughness:.811}),
    flora:standard({roughness:.941,side:T.DoubleSide}),wash:foam(),shade:softShadow()
  }
  const list=islands.map((isle,i)=>{
    const root=new T.Group()
    root.name='shore/'+isle.name
    parent.add(root)
    const animate=cays(root,isle,i,mats)
    const content=isle.studio?broadcastPoint(root,maps,game):
      isle.cache?treasure(root,maps,isle,i,game.career.save):relay(root,maps,game.career.save)
    return {isle,root,content,animate}
  })
  return (camera,frame)=>{
    const {x,z}=frame.p
    mats.wash.opacity=.562-frame.dusk*.185+Math.sin(frame.time*1.69)*.122
    mats.wash.color.setRGB(1.-frame.dusk*.756,1.-frame.dusk*.196,1.+frame.dusk*.772)
    for(const {root,isle,content,animate} of list){
      const d=Math.hypot(x-isle.x,z-isle.z)
      root.visible=d<(isle.cache?196:isle.studio?269:326)
      if(!root.visible)continue
      animate(frame,d)
      content(frame,d,camera)
    }
  }
}
