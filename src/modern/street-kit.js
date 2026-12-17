import * as T from 'three'
const cuboid=new T.BoxGeometry()
const cylinders=new Map()
const yAxis=new T.Vector3(0,1,0)
const scratch=new T.Object3D()
const tint=new T.Color(),vec=new T.Vector3(),nrm=new T.Matrix3()
function cylinder(ratio,n,cap){
  const key=ratio+'-'+n+'-'+cap
  if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(ratio,1,1,n,1,!cap))
  return cylinders.get(key)
}
export class Assembly {
  constructor(){
    this.vertices=[]
    this.normals=[]
    this.palette=[]
    this.uv=[]
    this.indices=[]
  }
  component(geom,color){
    const {position,normal,uv}=geom.attributes
    const first=this.vertices.length/3
    scratch.updateMatrix()
    tint.set(color)
    nrm.getNormalMatrix(scratch.matrix)
    for(let i=0;i<position.count;i++){
      vec.fromBufferAttribute(position,i).applyMatrix4(scratch.matrix)
      this.vertices.push(vec.x,vec.y,vec.z)
      vec.fromBufferAttribute(normal,i).applyNormalMatrix(nrm)
      this.normals.push(vec.x,vec.y,vec.z)
      this.palette.push(tint.r,tint.g,tint.b)
      this.uv.push(uv.getX(i),uv.getY(i))
    }
    for(const index of geom.index.array)this.indices.push(index+first)
  }
  box(x,y,z,w,h,d,col,yaw=0,tilt=0,pitch=0){
    scratch.position.set(x,y,z)
    scratch.scale.set(w,h,d)
    scratch.rotation.set(pitch,yaw,tilt,'YXZ')
    this.component(cuboid,col)
  }
  bar(a,b,r,col,r2=r,n=10,cap=true){
    scratch.position.fromArray(a)
    vec.fromArray(b).sub(scratch.position)
    scratch.position.addScaledVector(vec,.5)
    scratch.scale.set(r,vec.length(),r)
    scratch.quaternion.setFromUnitVectors(yAxis,vec.normalize())
    this.component(cylinder(Math.round(r2/r*100)/100,n,cap),col)
  }
  geometry(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(this.normals,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.palette,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    geo.setIndex(this.indices)
    geo.computeBoundingSphere()
    return geo
  }
}

export function localCopies(scene,name,geometry,material,sites,distance,shadows=true){
  const model=new T.InstancedMesh(geometry,material,sites.length)
  model.castShadow=shadows
  model.receiveShadow=true
  model.name=name
  model.frustumCulled=false
  model.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(model)
  const instances=sites.map(({x,z,y=0,a=0,s=1})=>{
    scratch.position.set(x,y,z)
    scratch.rotation.set(0,a,0)
    scratch.scale.setScalar(s)
    scratch.updateMatrix()
    return {x,z,matrix:scratch.matrix.clone()}
  })
  let x=Infinity,z=Infinity
  return (ref,low=false)=>{
    const dx=ref.x-x,dz=ref.z-z
    if(dx*dx+dz*dz<36)return
    x=ref.x;z=ref.z
    const r2=(distance*(low?.77:1))**2
    let count=0
    for(const p of instances)if((p.x-x)**2+(p.z-z)**2<r2)model.setMatrixAt(count++,p.matrix)
    model.count=count
    model.instanceMatrix.needsUpdate=true
    model.visible=count!==0
  }
}

// Decorative poles do not participate in driving physics. Fade only a pole
// intersecting the vehicle or the line between the chase camera and its subject.
export function streetSightline(materials,camera,signage=false){
  const subject={value:new T.Vector4()},view={value:new T.Vector4()}
  for(const mat of materials){
    mat.customProgramCacheKey=()=> 'furniture-sightline-'+signage
    mat.onBeforeCompile=shader=>{
      shader.uniforms.subject=subject
      shader.uniforms.viewArc=view
      shader.vertexShader=(signage?'attribute vec2 anchorXZ;':'')+'uniform vec4 subject,viewArc; varying float clearView;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec2 p=${signage?'anchorXZ':'instanceMatrix[3].xz'}-subject.xy;
        vec2 obb=abs(vec2(dot(p,subject.zw),dot(p,vec2(-subject.w,subject.z))));
        float hit=max(obb.x-2.45,obb.y-1.29);
        float car=mix(smoothstep(.1,.52,hit),smoothstep(.29,.72,length(p)),viewArc.z);
        float u=clamp(dot(p,viewArc.xy)*viewArc.w,0.,1.);
        float ray=smoothstep(.34,.79,length(p-viewArc.xy*u));
        clearView=min(ray,car);
      `)
      shader.fragmentShader='varying float clearView;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        if(clearView<.999){
          float coverage=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          if(coverage>=clearView)discard;
        }
      `)
    }
  }
  return p=>{
    subject.value.set(p.x,p.z,Math.sin(p.yaw),-Math.cos(p.yaw))
    const x=camera.position.x-p.x,z=camera.position.z-p.z
    view.value.set(x,z,p.onFoot?1:0,1/Math.max(.001,x*x+z*z))
  }
}
