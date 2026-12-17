import * as T from 'three'

// Reuse the original single draw and per-pedestrian transforms. In the near
// field each shoe casts its own contact shadow, fading out as the foot lifts.
export function footsteps(cast,camera){
  const stamp=cast.children.find(o=>o.isInstancedMesh&&o.geometry.type==='PlaneGeometry')
  if(!stamp)return ()=>{}
  const original=stamp.geometry,ink=stamp.material
  const shape=new T.PlaneGeometry(1.67,1.86).rotateX(-Math.PI/2)
  const feet=['heelA','heelB'].map(name=>{
    const attr=new T.InstancedBufferAttribute(new Float32Array(4*stamp.instanceMatrix.count),4)
    attr.setUsage(T.DynamicDrawUsage)
    shape.setAttribute(name,attr)
    return attr
  })
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 heelA,heelB;
      varying vec4 A,B;
      varying vec2 local;
      void main(){
        local=position.xz;
        A=heelA;
        B=heelB;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec4 A,B;
      varying vec2 local;
      float contact(vec4 foot){
        vec2 r=local-foot.xy;
        float x=r.x*9.24;
        float y=r.y*4.82;
        float d=x*x+y*y;
        return foot.z*(.59*exp(-d*1.03)+.29*exp(-d*.276));
      }
      void main(){
        float d=dot(local*vec2(2.73,2.56),local*vec2(2.73,2.56));
        float alpha=exp(-d)*mix(.53,.214,A.w);
        alpha+=contact(A)+contact(B);
        gl_FragColor=vec4(.008,.005,.011,min(.889,alpha));
        #include <colorspace_fragment>
      }`
  })
  const foot=new T.Vector3(),inverse=new T.Matrix4()
  function restore(){
    stamp.geometry=original
    stamp.material=ink
  }
  return function apply(low){
    if(!stamp.count)return
    stamp.geometry=shape
    stamp.material=material
    const values=stamp.instanceMatrix.array
    const range=low?7.3:16.4
    let slot=0
    for(const attr of feet)attr.array.fill(0,0,stamp.count*4)
    for(const avatar of cast.children){
      if(!avatar.visible||!avatar.isSkinnedMesh||avatar.skeleton.bones.length!==16)continue
      if(avatar.position.distanceToSquared(camera.position)>range*range)continue
      // People in the water have no ground instance. Match the shared draw by position.
      for(let i=slot;i<stamp.count;i++){
        const j=i*16+12
        if(Math.abs(values[j]-avatar.position.x)>.001||Math.abs(values[j+2]-avatar.position.z)>.001)continue
        inverse.fromArray(values,i*16).invert()
        for(let k=0;k<2;k++){
          const bone=avatar.skeleton.bones[k?12:9]
          foot.set(0,-11.25,-6.27).applyMatrix4(bone.matrixWorld).applyMatrix4(inverse)
          const opacity=1-T.MathUtils.smoothstep(foot.y+.022,.023,.27)
          feet[k].setXYZW(i,foot.x,foot.z,opacity,1)
        }
        slot=i+1
        break
      }
    }
    for(const attr of feet){
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,stamp.count*4)
      attr.needsUpdate=true
    }
    return restore
  }
}
