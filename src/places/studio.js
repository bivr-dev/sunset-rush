import * as T from 'three'
import {Batch,flat,surface,texture,glowMap} from '../art.js'
import {TAU,clamp,random} from '../world.js'
import {letters,label} from '../letter.js'

export const night=0x211a3b, chalk=0xffeed4, sun=0xffce5d, pink=0xff456c, ice=0x7dffe3
export const peach=0xffab87, metal=0x8795b4, ink=0x15142d, bark=0x934e58, sand=0xf49560
export const css=color=>'#'+color.toString(16).padStart(6,'0')
export const rgba=(v,alpha)=>css(v)+Math.round(255*clamp(alpha)).toString(16).padStart(2,'0')
const middle={align:'center',spacing:1,bold:0}
export function type(c,text,x,y,size,color,options={}){
  letters(c,text,x,y,size,css(color),{...middle,...options})
}
export function korean(c,text,x,y,size,color){
  label(c,text,x,y,size,css(color),'center',900)
}
export function gradient(c,w,h,top,bottom){
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,css(top))
  g.addColorStop(1,css(bottom))
  c.fillStyle=g
  c.fillRect(0,0,w,h)
}
export function fade(c,x,y,w,h,col,a){
  c.save()
  c.translate(x,y)
  c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,rgba(col,a))
  g.addColorStop(1,rgba(col,0))
  c.fillStyle=g
  c.fillRect(-1,-1,2,2)
  c.restore()
}
export function circle(c,x,y,r,col){
  c.fillStyle=typeof col==='string'?col:css(col)
  c.beginPath()
  c.arc(x,y,r,0,TAU)
  c.fill()
}
export function rect(c,x,y,w,h,col){
  c.fillStyle=typeof col==='string'?col:css(col)
  c.fillRect(x,y,w,h)
}

let soft
const haze=()=>soft??=glowMap()
const tones=new Map()
function neon(tint){
  if(!tones.has(tint))tones.set(tint,new T.SpriteMaterial({map:haze(),color:tint,blending:T.AdditiveBlending,opacity:.55,depthWrite:false}))
  return tones.get(tint)
}

export function studio(scene,seed=2026){
  const geo=new Batch(),groups=new Map(),tweens=[],resources=new Set()
  const rnd=random(seed)
  const own=item=>{resources.add(item);return item}
  const box=(x,y,z,w,h,d,color,yaw=0)=>geo.box(x,y+h/2,z,w,h,d,color,yaw)
  const beam=(a,b,r1,r2,color,n=8)=>geo.tube(a,b,r1,r2,color,n,true)
  const post=(x,y,z,r,h,col,r2=r,n=10)=>beam([x,y,z],[x,y+h,z],r,r2,col,n)
  function canvas(w,h,draw) {
    const ctx=surface(w,h)
    draw(ctx,w,h)
    return own(texture(ctx))
  }
  function layer(map){
    if(!groups.has(map))groups.set(map,new Batch())
    return groups.get(map)
  }
  function panel(tex,x,y,z,w,h,yaw=0,tint=0xffffff,uv) {
    const s=Math.sin(yaw)*w*.5, c=Math.cos(yaw)*w*.5
    layer(tex).quad([x-c,y,z-s],[x+c,y,z+s],[x+c,y+h,z+s],[x-c,y+h,z-s],tint,1,uv)
  }
  function floor(map,x,y,z,w,d,yaw=0,col=0xffffff){
    layer(map).ground(x,y,z,w,d,col,yaw)
  }
  function glow(x,y,z,col,size,stretch=.53){
    const s=new T.Sprite(neon(col))
    s.position.set(x,y,z)
    s.scale.set(size,size*stretch,1)
    scene.add(s)
    return s
  }
  function shadow(x,z,w,d,y=.017){
    const key='shade'
    layer(key).ground(x,y,z,w,d)
  }
  function flush(){
    const material=own(flat())
    if(geo.ix.length)scene.add(new T.Mesh(own(geo.geo()),material))
    for(const [map,g] of groups) {
      const mat=map==='shade'?flat({map:haze(),transparent:true,depthWrite:false,opacity:.85,color:0x120727}):flat({map,alphaTest:.36})
      scene.add(new T.Mesh(own(g.geo()),own(mat)))
    }
  }
  const animate=fn=>tweens.push(fn)
  function tick(time,room){
    for(const fn of tweens)fn(time,room)
  }
  function dispose(){
    for(const item of resources)item.dispose()
    resources.clear()
  }
  return {geo,scene,box,beam,post,panel,floor,canvas,glow,shadow,flush,own,animate,tick,dispose,rnd}
}

export function sign(s,words,tint,small=''){
  return s.canvas(192,48,(c,w,h)=>{
    rect(c,0,0,w,h,night)
    rect(c,1,1,w-2,h-2,tint)
    rect(c,3,3,w-6,h-6,ink)
    fade(c,w/2,h/2,119,29,tint,.28)
    const size=Math.min(small?3:4,Math.floor(180/(words.length*6-1)))
    const y=small?6:Math.floor((h-7*size)/2)
    type(c,words,96,y+2,size,tint,{slant:.16})
    type(c,words,96,y,size,chalk,{slant:.16})
    if(small)korean(c,small,96,37,13,tint)
    for(const x of [5,w-9]) rect(c,x,22,4,4,chalk)
  })
}

// The segmented discs mark the exact walkable point used by the simulation.
export function marker(parent,x,z,r,tint,y=.044){
  const b=new Batch(),a=new Batch(),mat=flat()
  const point=(phi,d)=>[Math.sin(phi)*d,0,Math.cos(phi)*d]
  for(let i=0;i<48;i++){
    const t=i*TAU/48,n=(i+1)*TAU/48
    const ring=(g,lo,hi,col,dy=0)=>g.quad(...[point(t,lo),point(t,hi),point(n,hi),point(n,lo)].map(([x,_,z])=>[x,dy,z]),col)
    ring(a,.82,1.04,ink)
    ring(a,.87,1,tint,.003)
    if(i%12<3)ring(b,1.12,1.2,chalk)
  }
  const g=new T.Group()
  g.position.set(x,y,z)
  g.scale.setScalar(r)
  const base=a.mesh(mat),pointer=b.mesh(mat)
  pointer.position.y=.002
  g.add(base,pointer)
  parent.add(g)
  return {
    group:g,
    tick(time,active){
      pointer.rotation.y=time*1.3
      g.scale.setScalar(r*(1+Math.sin(time*3.6)*.041))
      mat.color.setScalar(active?1.55:.86)
    },
    dispose(){mat.dispose();base.geometry.dispose();pointer.geometry.dispose()}
  }
}
