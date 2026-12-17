// The title car lives only in the display list. Never move or advance the
// saved player while browsing the start menu. Use the real waterfront.
export function createCover(camera){
  const p={id:'preview-comet',kind:'comet',speed:0,yaw:-.28,x:1.8,z:80,active:true,hp:100,paint:0xff343f}
  const show={p,cars:[p],time:0}
  const pause=matchMedia('(prefers-reduced-motion: reduce)')
  const pos=camera.position.clone(),rot=camera.rotation.clone()
  return (time,modern)=>{
    const t=pause.matches?0:time
    show.time=6.26+t
    pos.copy(camera.position)
    rot.copy(camera.rotation)
    const original=camera.fov
    const wide=camera.aspect>=1.16
    const drift=.5-.5*Math.cos(.227*t)
    const angle=wide?.362+.105*drift:.306+.073*drift
    const arm=wide?(8.16+drift*.43)*Math.max(1,1.78/camera.aspect):Math.max(7.23,5.25/camera.aspect)
    camera.position.set(p.x-Math.sin(angle)*arm,1.43+.35*drift,p.z+Math.cos(angle)*arm)
    camera.fov=wide?39:54
    const pan=wide?Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.min(camera.aspect,2.6)*.302):0
    const tilt=wide?.012-.044*drift:-.22
    camera.rotation.set(tilt,-angle+pan,0,'YXZ')
    camera.updateProjectionMatrix()
    try{
      modern.render(show)
    }finally{
      camera.position.copy(pos)
      camera.rotation.copy(rot)
      camera.fov=original
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    }
  }
}
