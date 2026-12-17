import * as T from 'three'
import {prepareTint} from '../instance-colors.js'
import {TAU} from '../../world.js'

const palette=new Map()
const white=[1,1,1]
export function rgb(id){
  if(Array.isArray(id))return id
  if(!palette.has(id))palette.set(id,new T.Color(id).toArray())
  return palette.get(id)
}
export const tint=(id,k)=>rgb(id).map(c=>c*k)

export class Surface {
  constructor(){
    this.pos=[]
    this.colors=[]
    this.coords=[]
    this.ix=[]
  }
  vert(p,color=white,u=0,v=0){
    this.pos.push(p[0],p[1],p[2])
    const c=rgb(color)
    this.colors.push(c[0],c[1],c[2])
    this.coords.push(u,v)
    return this.coords.length/2-1
  }
  quad(a,b,c,d,col=white,uv=[0,0,1,1]){
    const [l,bot,r,top]=uv
    const i=this.vert(a,col,l,bot)
    this.vert(b,col,r,bot)
    this.vert(c,col,r,top)
    this.vert(d,col,l,top)
    this.ix.push(i,i+1,i+2,i,i+2,i+3)
  }
  tri(a,b,c,col=white){
    const i=this.vert(a,col)
    this.vert(b,col,1,0)
    this.vert(c,col,.5,1)
    this.ix.push(i,i+1,i+2)
  }
  grid(cols,rows,point,col=white,tex){
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows
      const shade=typeof col==='function'?col(u,v,i,j):col
      const uv=tex?tex(u,v,i,j):[u,v]
      const k=this.vert(point(u,v,i,j),shade,uv[0],uv[1])
      if(i&&j)this.ix.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
    }
  }
  box(x,y,z,w,h,d,col=white,yaw=0){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const p=(u,v,t)=>[x+c*u*w+s*t*d,y+v*h,z-s*u*w+c*t*d]
    const a=p(-.5,-.5,-.5),b=p(.5,-.5,-.5),e=p(-.5,-.5,.5),f=p(.5,-.5,.5)
    const g=p(-.5,.5,-.5),i=p(.5,.5,-.5),j=p(-.5,.5,.5),l=p(.5,.5,.5)
    this.quad(b,a,g,i,col)
    this.quad(e,f,l,j,col)
    this.quad(a,e,j,g,col)
    this.quad(f,b,i,l,col)
    this.quad(g,j,l,i,col)
    this.quad(a,b,f,e,col)
  }
  tube(a,b,r1,r2,col=white,n=7,cap=false){
    const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
    const u=new T.Vector3(...(Math.abs(axis.x)>.94?[0,0,1]:[1,0,0]))
    u.addScaledVector(axis,-u.dot(axis)).normalize()
    const v=new T.Vector3().crossVectors(axis,u)
    const point=(f,h)=>{
      const r=h?r2:r1,m=h?b:a,c=Math.cos(f*TAU)*r,s=Math.sin(f*TAU)*r
      return [m[0]+u.x*c+v.x*s,m[1]+u.y*c+v.y*s,m[2]+u.z*c+v.z*s]
    }
    this.grid(n,1,point,col)
    if(cap)for(let j=0;j<n;j++){
      this.tri(b,point(j/n,1),point((j+1)/n,1),col)
      this.tri(a,point((j+1)/n,0),point(j/n,0),col)
    }
  }
  ellipsoid(x,y,z,rx,ry,rz,col,n=9,m=5){
    this.grid(n,m,(u,v)=>{
      const a=u*TAU,t=v*Math.PI
      return [x+Math.cos(a)*Math.sin(t)*rx,y-Math.cos(t)*ry,z-Math.sin(a)*Math.sin(t)*rz]
    },col)
  }
  geo(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.coords,2))
    g.setIndex(this.ix)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return g
  }
  attach(parent,material,label,shadows=true){
    return attach(parent,new T.Mesh(this.geo(),material),label,shadows)
  }
}
export function attach(parent,mesh,label,shadows=true){
  mesh.name='shore/'+label
  mesh.castShadow=shadows
  mesh.receiveShadow=shadows
  parent.add(mesh)
  return mesh
}

export function standard(config={}){
  return new T.MeshStandardMaterial({vertexColors:true,roughness:.73,metalness:.035,...config})
}
export function art(width,height=width){
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  return canvas.getContext('2d')
}
export function painted(ctx){
  const map=new T.CanvasTexture(ctx.canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
export async function loadBitmap(url,isColor){
  const map=await new T.TextureLoader().loadAsync(url)
  map.wrapS=map.wrapT=T.RepeatWrapping
  if(isColor)map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
export function instancePool(parent,geometry,material,label,max,shadows){
  const mesh=attach(parent,new T.InstancedMesh(geometry,material,max),label,shadows)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  if(material.userData.dye)prepareTint(mesh)
  mesh.frustumCulled=false
  mesh.count=0
  const order=new Int16Array(max).fill(-1)
  return {
    mesh,
    set(list){
      mesh.visible=!!list.length
      mesh.count=list.length
      for(let i=0;i<list.length;i++){
        const item=list[i]
        if(order[i]===item.id)continue
        order[i]=item.id
        mesh.setMatrixAt(i,item.matrix)
        mesh.instanceMatrix.needsUpdate=true
        if(item.color&&material.userData.dye){
          mesh.setColorAt(i,item.color)
          mesh.instanceColor.needsUpdate=true
        }
      }
    }
  }
}
