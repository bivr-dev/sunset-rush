import * as T from 'three'
import {Assembly} from '../street-kit.js'

// The same vertex layout describes clearcoated panels, lit apertures and rooms.
// Coordinates are local to each manufactured piece. A batch is one draw.
const axis=new T.Vector3(),flat=new T.Vector3(),side=new T.Vector3(),base=new T.Vector3(),tint=new T.Color()
export class Foundry extends Assembly {
  constructor(){
    super()
    this.tags=[]
    this.kind=0
    this.pass=0
    this.strength=1
  }
  tag(kind=0,strength=1,pass=0){
    this.kind=kind
    this.pass=pass
    this.strength=strength
    return this
  }
  vertex(x,y,z,u,v){
    this.vertices.push(x,y,z)
    this.normals.push(axis.x,axis.y,axis.z)
    this.palette.push(tint.r,tint.g,tint.b)
    this.uv.push(u,v)
    this.tags.push(this.kind,this.strength,this.pass)
  }
  component(geometry,color){
    const count=this.vertices.length/3
    super.component(geometry,color)
    for(let i=count;i<this.vertices.length/3;i++)this.tags.push(this.kind,this.strength,this.pass)
  }
  quad(a,b,c,d,col){
    base.fromArray(a)
    flat.fromArray(b).sub(base)
    side.fromArray(d).sub(base)
    axis.crossVectors(flat,side).normalize()
    const start=this.vertices.length/3
    tint.set(col)
    this.vertex(...a,0,0)
    this.vertex(...b,1,0)
    this.vertex(...c,1,1)
    this.vertex(...d,0,1)
    this.indices.push(start,start+1,start+2,start,start+2,start+3)
  }
  // Tapered octagonal section with independent crown setback and lean.
  block(x,z,y,w,d,h,col,b=.12,sw=1,sd=1,lean=0,offset=0){
    if(!b){this.box(x,y+h*.5,z,w,h,d,col);return}
    const section=(x,z,y,w,d)=>{
      const t=Math.min(w,d)*b,a=w*.5,k=d*.5
      return [[x-a+t,y,z+k],[x+a-t,y,z+k],[x+a,y,z+k-t],[x+a,y,z-k+t],
        [x+a-t,y,z-k],[x-a+t,y,z-k],[x-a,y,z-k+t],[x-a,y,z+k-t]]
    }
    const p=section(x,z,y,w,d),q=section(x+lean,z+offset,y+h,w*sw,d*sd)
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      this.quad(p[i],p[j],q[j],q[i],col)
    }
    for(let i=0;i<3;i++){
      const j=2*i+1
      this.quad(q[0],q[j],q[j+1],q[j+2],col)
      this.quad(p[0],p[j+2],p[j+1],p[j],col)
    }
  }
  geometry(){
    const geo=super.geometry()
    geo.setAttribute('plate',new T.Float32BufferAttribute(this.tags,3))
    return geo
  }
}

export const highVertex=`
  attribute vec3 plate;
  varying vec2 coords;
  varying vec3 point,normalWS,finishID,pigment;
  void main(){
    vec4 world=modelMatrix*vec4(position,1.);
    point=world.xyz;
    normalWS=normalize(mat3(modelMatrix)*normal);
    coords=uv;
    pigment=color;
    finishID=plate;
    gl_Position=projectionMatrix*viewMatrix*world;
    // The outlying towers and their lights can be seen beyond the clip plane
    // of the playable streets. Preserve relative depth well out into the bay.
    float extinction=gl_Position.w;
    if(extinction>408.){
      float z=1.-.000151*max(.013,exp(-.009*(extinction-408.)));
      gl_Position.z=gl_Position.w*z;
    }
  }
`

