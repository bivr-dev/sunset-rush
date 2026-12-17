import {releaseOnLoss} from '../graphics-recovery.js'
import * as T from 'three'
import {seaLevel} from '../marine/chart.js'

// The tide line and roadway are within 6 cm of one another. A single reflected
// frustum is sufficient for both when the player reaches the beach in a storm.
export function createPlanar({renderer,scene,camera,capabilities}){
  const rt=new T.WebGLRenderTarget(16,16,{type:capabilities.type,
    minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
  const reflected=new T.PerspectiveCamera()
  releaseOnLoss(renderer,()=>rt.dispose())
  reflected.name='Sea and puddles'
  const direction=new T.Vector3(),target=new T.Vector3(),up=new T.Vector3(0,1,0)
  const q=new T.Vector4(),clip=new T.Vector4(),plane=new T.Plane()
  const matrix=new T.Matrix4()
  const uniforms={
    waterMirror:{value:null},mirrorProjection:{value:matrix},mirrorWeight:{value:0}
  }
  const mute=()=>{
    uniforms.waterMirror.value=null
    uniforms.mirrorWeight.value=0
  }
  let passes=0
  function update({p,low,rain},ocean){
    mute()
    if(camera.position.y<.13)return
    const prev=renderer.getRenderTarget()
    const {width,height}=renderer.domElement
    const scale=(low?.234:capabilities.quality>1?.562:.395)
    const level=p.x>32?seaLevel:.015
    rt.setSize(Math.max(8,Math.ceil(width*scale)),Math.max(8,Math.ceil(height*scale)))
    reflected.position.copy(camera.position)
    reflected.position.y=2*level-camera.position.y
    camera.getWorldDirection(direction).reflect(up)
    reflected.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(up)
    reflected.lookAt(target.copy(reflected.position).add(direction))
    reflected.updateMatrixWorld()
    const projection=reflected.projectionMatrix.copy(camera.projectionMatrix)
    matrix.multiplyMatrices(projection,reflected.matrixWorldInverse)
    // Oblique near plane clips the water and all submerged geometry.
    plane.set(up,-level-.015).applyMatrix4(reflected.matrixWorldInverse)
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
    const m=projection.elements
    q.set((Math.sign(clip.x)+m[8])/m[0],(Math.sign(clip.y)+m[9])/m[5],-1,(1+m[10])/m[14])
    const factor=clip.dot(q)
    if(Math.abs(factor)<.0001)return
    clip.multiplyScalar(2/factor)
    m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w
    reflected.projectionMatrixInverse.copy(projection).invert()
    const was=ocean.visible
    ocean.visible=false
    try{
      renderer.setRenderTarget(rt)
      renderer.render(scene,reflected)
      passes++
    }finally{
      renderer.setRenderTarget(prev)
      ocean.visible=was
    }
    uniforms.waterMirror.value=rt.texture
    uniforms.mirrorWeight.value=1
  }
  return {uniforms,update,mute,count:()=>passes,size:()=>[rt.width,rt.height]}
}
