import * as T from 'three'

export function pool(parent,name,geometry,material,limit,extra=false){
  const mesh=new T.InstancedMesh(geometry,material,limit)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
  mesh.name=name
  mesh.visible=false
  mesh.count=0
  parent.add(mesh)
  const aux=extra?new T.InstancedBufferAttribute(new Float32Array(limit*4),4):null
  if(extra){
    aux.setUsage(T.DynamicDrawUsage)
    geometry.setAttribute('particle',aux)
  }
  const pose=new T.Object3D()
  function put(a,b,c,d){
    if(mesh.count>=limit)return
    pose.updateMatrix()
    mesh.setMatrixAt(mesh.count,pose.matrix)
    if(extra)aux.setXYZW(mesh.count,a,b,c,d)
    mesh.count++
  }
  function publish(){
    mesh.visible=mesh.count>0
    if(!mesh.visible)return
    for(const data of extra?[mesh.instanceMatrix,aux]:[mesh.instanceMatrix]){
      data.clearUpdateRanges()
      data.addUpdateRange(0,mesh.count*data.itemSize)
      data.needsUpdate=true
    }
  }
  return {mesh,pose,put,publish}
}
