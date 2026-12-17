import * as T from 'three'

export const finish = {
  solid:0, stucco:1, brick:2, metal:4, tube:5, sign:6, monitor:7, window:8,
  print:9, roller:10, panel:11, polish:12, room:13, roof:14, corrugation:15, curtain:16, contact:17, arcadeGlass:19, cabinet:20,
  steel:22, litRoom:23, brightMonitor:24,
  shield:25, alloy:26, radiator:27, led:28, media:29, nova:30, decal:31, fret:32, rotor:33, crawl:34
}
const t=new T.Vector3(),b=new T.Vector3()
const scratch=new T.Color()
const colors=new Map()
const limits=[0,0,1,1]

function srgb(color){
  if(!colors.has(color)){
    scratch.set(color)
    colors.set(color,[Math.round(scratch.r*65535),Math.round(scratch.g*65535),Math.round(scratch.b*65535)])
  }
  return colors.get(color)
}

export class Batch {
  constructor(lod=false){
    this.levels=lod?[[],[],[]]:null
    this.vertices=[]
    this.normals=[]
    this.colors=[]
    this.surfaces=[]
    this.indices=[]
  }
  quad(a,d,e,f,color,material=0,seed=0,uv=limits){
    const start=this.vertices.length/3
    const [r,g,blue]=srgb(color)
    t.set(d[0]-a[0],d[1]-a[1],d[2]-a[2])
    b.set(f[0]-a[0],f[1]-a[1],f[2]-a[2])
    t.cross(b)
    const area=t.lengthSq()
    if(area<1e-16)return
    t.normalize()
    const x=Math.round(t.x*127),y=Math.round(t.y*127),z=Math.round(t.z*127)
    this.vertices.push(...a,...d,...e,...f)
    const [l,h,w,k]=uv
    this.surfaces.push(l,h,material,seed, w,h,material,seed, w,k,material,seed, l,k,material,seed)
    for(let i=0;i<4;i++){
      this.normals.push(x,y,z)
      this.colors.push(r,g,blue)
    }
    const bucket=this.levels&&area<1.5625?this.levels[area<.0081?2:area<.1156?1:0]:this.indices
    bucket.push(start,start+1,start+2,start,start+2,start+3)
  }
  box(x,y,z,w,h,d,color,mat=0,s=0){
    const l=x-w/2,r=x+w/2,n=z-d/2,m=z+d/2,k=y+h
    const a=[l,y,m],b=[r,y,m],c=[r,y,n],f=[l,y,n]
    const A=[l,k,m],B=[r,k,m],C=[r,k,n],F=[l,k,n]
    this.quad(a,b,B,A,color,mat,s)
    this.quad(b,c,C,B,color,mat,s)
    this.quad(c,f,F,C,color,mat,s)
    this.quad(f,a,A,F,color,mat,s)
    this.quad(A,B,C,F,color,mat,s)
    if(y>.16)this.quad(a,f,c,b,color,mat,s)
  }
  top(x,y,z,w,d,color,mat,s,uv){
    this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],color,mat,s,uv)
  }
  mesh(material,name,shadow=true){
    if(!this.indices.length&&!this.levels?.some(a=>a.length))return null
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3))
    geo.setAttribute('normal',new T.Int8BufferAttribute(this.normals,3,true))
    geo.setAttribute('color',new T.Uint16BufferAttribute(this.colors,3,true))
    geo.setAttribute('surface',new T.Float32BufferAttribute(this.surfaces,4))
    if(this.levels){
      // Coarse surfaces precede shutters, louvres and tiny fittings in one index buffer.
      const [far,medium,near]=this.levels
      const all=this.indices.concat(far,medium,near)
      geo.setIndex(all)
      geo.userData.distances=[all.length,all.length-near.length,this.indices.length+far.length,this.indices.length]
    }else geo.setIndex(this.indices)
    geo.computeBoundingSphere()
    const m=new T.Mesh(geo,material)
    m.castShadow=shadow
    m.receiveShadow=shadow
    m.name=name
    return m
  }
}

const X=[0,1,0,-1]
const Z=[1,0,-1,0]
export function face(batch,lot,side){
  const dx=X[side],dz=Z[side],dist=(dx?lot.w:lot.d)*.5
  const x=lot.x+dx*dist,z=lot.z+dz*dist
  const origin=(u,y,v)=>[x+dz*u+dx*v,y,z-dx*u+dz*v]
  function panel(u,y,v,w,h,color,mat=0,s=0,uv=limits){
    batch.quad(origin(u-w/2,y,v),origin(u+w/2,y,v),origin(u+w/2,y+h,v),origin(u-w/2,y+h,v),color,mat,s,uv)
  }
  function box(u,y,v,w,h,d,color,mat=0,s=0){
    const [cx,,cz]=origin(u,y,v)
    batch.box(cx,y,cz,dx?d:w,h,dx?w:d,color,mat,s)
  }
  function square(a,b,c,d,color,mat=0,s=0,uv=limits){
    batch.quad(origin(...a),origin(...b),origin(...c),origin(...d),color,mat,s,uv)
  }
  function tile(u,y,v,w,d,color,mat=0,s=0,uv=limits){
    square([u-w/2,y,v+d/2],[u+w/2,y,v+d/2],[u+w/2,y,v-d/2],[u-w/2,y,v-d/2],color,mat,s,uv)
  }
  return {side,x,z,length:dx?lot.d:lot.w,origin,panel,box,square,tile}
}
