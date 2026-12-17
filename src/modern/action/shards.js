import * as T from 'three'
import {pool} from './pool.js'

function shell(plastic=false){
  const profile=[[0,-.46],[.5,-.46],[.5,-.39],[.415,-.385],[.415,-.347],
    [.462,-.345],[.462,.46],[.429,.46],[.429,.17],[0,.02]]
  const shape=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),14)
  const color=[]
  for(let i=0;i<shape.attributes.position.count;i++){
    const k=i%profile.length
    const barrel=plastic&&k>=5?[.71,.022,.014]:[.97,.68,.23]
    color.push(...(k>7?[.058,.043,.032]:k===7||k===1?[1,.93,.754]:barrel))
  }
  shape.setAttribute('color',new T.Float32BufferAttribute(color,3))
  return shape
}

function fragment(){
  const g=new T.IcosahedronGeometry(.51,0),p=g.attributes.position
  const colors=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    p.setXYZ(i,x+y*.6,y+z*.46,z*.35+.056*Math.sin(x*10.6))
    const v=.06+.14*Math.cos(Math.floor(i/3))**6
    colors.push(v,v*.93,v*.92)
  }
  g.computeVertexNormals()
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return g
}

const vertex=`
  attribute vec4 particle;
  varying vec3 flux;
  varying vec3 normalEye,ray;
  varying float along;
  void main(){
    vec4 eye=modelViewMatrix*instanceMatrix*vec4(position,1.);
    normalEye=normalMatrix*mat3(instanceMatrix)*vec3(normal.xy,.0);
    ray=-eye.xyz;
    flux=particle.rgb*particle.w;
    along=position.z;
    gl_Position=projectionMatrix*eye;
  }`
const fragmentShader=`
  varying vec3 flux;
  varying vec3 normalEye,ray;
  varying float along;
  void main(){
    float dotEye=abs(dot(normalize(normalEye+vec3(1.e-7)),normalize(ray)));
    float curve=1.-pow(max(.0,1.-dotEye),.37);
    float taper=1.-smoothstep(.11,.5,abs(along));
    gl_FragColor=vec4(flux*(.061+.94*curve*curve)*taper,1.);
    #include <colorspace_fragment>
  }`

export function shards(group){
  const mat=new T.MeshStandardMaterial({metalness:.82,roughness:.327,vertexColors:true})
  const caps=pool(group,'Ejected brass',shell(),mat,34)
  const shots=pool(group,'Shotgun hulls',shell(true),new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.22}),18)
  const shards=pool(group,'Twisted metal',fragment(),mat.clone(),178)
  const firefly=new T.ShaderMaterial({
    vertexShader:vertex,fragmentShader,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  })
  const glow=pool(group,'Metal sparks and tracer cores',new T.SphereGeometry(.5,8,5),firefly,800,true)
  glow.mesh.renderOrder=9
  const axis=new T.Vector3(0,0,1),dir=new T.Vector3()
  function streak(x,y,z,x2,y2,z2,w,r,g,b,k=1){
    const span=dir.set(x2-x,y2-y,z2-z).length()
    if(w<.0005||span<.001||k<.002)return
    const pose=glow.pose
    pose.position.set((x+x2)*.5,(y+y2)*.5,(z+z2)*.5)
    pose.scale.set(w,w,span*1.29)
    pose.quaternion.setFromUnitVectors(axis,dir.multiplyScalar(1/span))
    glow.put(r,g,b,k)
  }
  function solid(casing,x,y,z,w,h,d,spin){
    const part=casing==='shotgun'?shots:casing?caps:shards
    part.pose.position.set(x,y,z)
    part.pose.scale.set(w,h,d)
    part.pose.rotation.set(spin*.36,spin,-spin*.53)
    part.put()
  }
  const pieces=[caps,shots,shards,glow]
  function begin(){for(const part of pieces)part.mesh.count=0}
  function draw(){for(const part of pieces)part.publish()}
  return {begin,draw,solid,streak}
}
