import * as T from 'three'
import {TAU} from './world.js'

export function surface(w,h=w) {
  const canvas = document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const c = canvas.getContext('2d')
  c.imageSmoothingEnabled=false
  return c
}
export function texture(c, mip=true) {
  const map = new T.CanvasTexture(c.canvas)
  map.colorSpace=T.SRGBColorSpace
  map.magFilter=T.NearestFilter
  map.minFilter=mip?T.NearestMipmapLinearFilter:T.NearestFilter
  map.generateMipmaps=mip
  return map
}
export function paint(c,color,x,y,w,h) {
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))
}
export function polygon(c, color, pts) {
  c.fillStyle=color
  c.beginPath()
  pts.forEach(([x,y],i) => i ? c.lineTo(x,y):c.moveTo(x,y))
  c.closePath()
  c.fill()
}
export function glowMap() {
  const ctx=surface(64)
  const g=ctx.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#fff')
  g.addColorStop(.15,'rgba(255,255,255,.57)')
  g.addColorStop(.48,'rgba(255,255,255,.16)')
  g.addColorStop(1,'rgba(255,255,255,0)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,64,64)
  return texture(ctx,false)
}
export const flat = opts => new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,...opts})
const ink = new T.Color(), v1=new T.Vector3(), v2=new T.Vector3(), v3=new T.Vector3()
const V = (x,y,z) => new T.Vector3(x,y,z)
const white=0xffffff
export class Batch {
  constructor(){
    this.xyz=[]
    this.rgb=[]
    this.uv=[]
    this.ix=[]
  }
  vertex(xyz,color,k,u,v){
    this.xyz.push(...xyz)
    ink.set(color).multiplyScalar(k)
    this.rgb.push(ink.r,ink.g,ink.b)
    this.uv.push(u,v)
  }
  quad(a,b,c,d,color=white,k=1,uv=[0,0,1,1]){
    const i=this.xyz.length/3
    this.vertex(a,color,k,uv[0],uv[1])
    this.vertex(b,color,k,uv[2],uv[1])
    this.vertex(c,color,k,uv[2],uv[3])
    this.vertex(d,color,k,uv[0],uv[3])
    this.ix.push(i,i+1,i+2,i,i+2,i+3)
  }
  ground(x,y,z,w,d,color=white,yaw=0,uv) {
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const p=(u,v)=>[x+c*u*w-s*v*d,y,z+s*u*w+c*v*d]
    this.quad(p(-.5,.5),p(.5,.5),p(.5,-.5),p(-.5,-.5),color,1,uv)
  }
  box(x,y,z,w,h,d,color,yaw=0) {
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const p=(u,v,t)=>[x+c*u*w-s*t*d,y+v*h,z+s*u*w+c*t*d]
    const a=p(-.5,-.5,-.5),b=p(.5,-.5,-.5),e=p(-.5,-.5,.5),f=p(.5,-.5,.5)
    const g=p(-.5,.5,-.5),i=p(.5,.5,-.5),j=p(-.5,.5,.5),l=p(.5,.5,.5)
    this.quad(a,b,i,g,color,.9)
    this.quad(e,f,l,j,color,.51)
    this.quad(a,e,j,g,color,.64)
    this.quad(b,f,l,i,color,.82)
    this.quad(g,i,l,j,color,1.12)
    if(y-h*.5>.13)this.quad(a,b,f,e,color,.41)
  }
  tube(a,b,r1,r2,color,n=6,cap=false){
    const axis=v1.fromArray(b).sub(v2.fromArray(a)).normalize()
    const u=v2.set(0,0,1)
    if(Math.abs(axis.z)>.94)u.set(1,0,0)
    u.cross(axis).normalize()
    const v=v3.crossVectors(axis,u)
    let first,top,last,prev
    for(let j=0;j<=n;j++){
      const phi=j/n*TAU
      const span=V(0,0,0).addScaledVector(u,Math.cos(phi)).addScaledVector(v,Math.sin(phi))
      const bottom=[a[0]+span.x*r1,a[1]+span.y*r1,a[2]+span.z*r1]
      const end=[b[0]+span.x*r2,b[1]+span.y*r2,b[2]+span.z*r2]
      if(j){
        this.quad(prev,bottom,end,last,color,.7+.3*(span.x*.4+span.y*.7-span.z*.62))
        if(cap&&j>1&&j<n){
          this.quad(top,last,end,end,color,1.08)
          this.quad(first,prev,bottom,bottom,color,.46)
        }
      } else {first=bottom;top=end}
      prev=bottom
      last=end
    }
  }
  geo(){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    geometry.setIndex(this.ix)
    geometry.computeBoundingSphere()
    return geometry
  }
  mesh(mat=flat()){return new T.Mesh(this.geo(),mat)}
}
export function floor(parent,w,d,x,y,z,map,color=0xffffff) {
  const g = new T.PlaneGeometry(w,d)
  g.rotateX(-Math.PI/2)
  const m = new T.Mesh(g,new T.MeshBasicMaterial({map,color}))
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
