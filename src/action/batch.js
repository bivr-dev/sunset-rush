import {
  AdditiveBlending, BoxGeometry, Color, DataTexture, DynamicDrawUsage,
  Float32BufferAttribute, InstancedMesh, MeshBasicMaterial, Object3D,
  PlaneGeometry, Vector3
} from 'three'

// A little baked light keeps the tiny blocks readable even at the pixel scale.
function blocks(){
  const cube=new BoxGeometry(1,1,1),rgb=[]
  for(const light of [.76,.57,1,.41,.89,.72])
    for(let i=0;i<4;i++)rgb.push(light,light,light)
  cube.setAttribute('color',new Float32BufferAttribute(rgb,3))
  return cube
}
function poolTexture(){
  const data=new Uint8Array(32*32*4)
  let cursor=0
  for(let y=-15.5;y<16;y++){
    for(let x=-15.5;x<16;x++){
      const a=Math.max(0,1-(x*x+y*y)/256)
      data.set([255,255,255,Math.round(230*a*a*a)],cursor)
      cursor+=4
    }
  }
  const map=new DataTexture(data,32,32)
  map.needsUpdate=true
  return map
}

export function particleBatch(scene){
  const matrix=new Object3D(),tint=new Color(),axis=new Vector3(0,0,1),vec=new Vector3()
  const cube=blocks(),map=poolTexture(),batches=[]
  function group(shape,n,props){
    const material=new MeshBasicMaterial(props)
    const m=new InstancedMesh(shape,material,n)
    m.instanceMatrix.setUsage(DynamicDrawUsage)
    m.setColorAt(0,tint)
    m.instanceColor.setUsage(DynamicDrawUsage)
    m.frustumCulled=false
    m.count=0
    m.visible=false
    batches.push(m)
    scene.add(m)
    return m
  }
  const solid=group(cube,690,{vertexColors:true})
  const vapor=group(cube,240,{vertexColors:true,transparent:true,depthWrite:false,opacity:.63})
  const pool=group(new PlaneGeometry(1,1).rotateX(-Math.PI/2),42,{
    map,transparent:true,depthWrite:false,blending:AdditiveBlending
  })
  function push(batch,color){
    if(batch.count>=batch.instanceMatrix.count)return
    matrix.updateMatrix()
    batch.setMatrixAt(batch.count,matrix.matrix)
    batch.setColorAt(batch.count++,tint.set(color))
  }
  function box(x,y,z,color,w,h=w,d=w,spin=0,smoke=false){
    if(w<=.002||h<=.002||d<=.002)return
    matrix.position.set(x,y,z)
    matrix.scale.set(w,h,d)
    matrix.rotation.set(spin*.36,spin,-spin*.53)
    push(smoke?vapor:solid,color)
  }
  function line(ax,ay,az,bx,by,bz,color,size){
    vec.set(bx-ax,by-ay,bz-az)
    const len=vec.length()
    if(len<.002||size<=.001)return
    matrix.position.set((ax+bx)/2,(ay+by)/2,(az+bz)/2)
    matrix.scale.set(size,size,len)
    matrix.quaternion.setFromUnitVectors(axis,vec.multiplyScalar(1/len))
    push(solid,color)
  }
  function light(x,y,z,color,width){
    if(width<=.02)return
    matrix.position.set(x,y+.052,z)
    matrix.scale.set(width,1,width)
    matrix.rotation.set(0,0,0)
    push(pool,color)
  }
  function begin(){
    for(const b of batches)b.count=0
  }
  function flush(){
    for(const b of batches){
      b.visible=b.count>0
      if(!b.visible)continue
      b.instanceMatrix.clearUpdateRanges()
      b.instanceMatrix.addUpdateRange(0,b.count*16)
      b.instanceMatrix.needsUpdate=true
      b.instanceColor.clearUpdateRanges()
      b.instanceColor.addUpdateRange(0,b.count*3)
      b.instanceColor.needsUpdate=true
    }
  }
  function dispose(){
    for(const b of batches){
      scene.remove(b)
      b.dispose()
      b.material.dispose()
    }
    map.dispose()
    pool.geometry.dispose()
    cube.dispose()
  }
  return {begin,box,line,light,flush,dispose}
}
