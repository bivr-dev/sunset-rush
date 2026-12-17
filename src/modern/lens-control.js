import {clamp,elevation,PI,angleDelta} from '../world.js'

// Offset only the freshly evaluated chase camera. No offsets are stored in the
// character, spring arm or the normal input state. The same lens reaches both
// renderers and the image recorder.
export function createLens({camera,game,settings,canvas,film}){
  const dock=document.querySelector('#lensDock')
  const aperture=dock.querySelector('[data-lens=focus]')
  const readout=dock.querySelector('output')
  const fingers=new Map(),blocked=new Set()
  const rig={pan:0,pitch:0,zoom:0,shift:0,swing:0}
  let focus=false,span=0
  const codes=['KeyZ','KeyX','ArrowUp','ArrowDown','Minus','Equal','NumpadAdd','NumpadSubtract','PageUp','PageDown','ArrowLeft','ArrowRight']
  const zero=()=>{rig.pan=rig.pitch=rig.zoom=rig.shift=rig.swing=0}
  function begin(held,inputs){
    zero()
    focus=false
    fingers.clear()
    blocked.clear()
    if(held)for(const k of codes)if(inputs.down(k))blocked.add(k)
    camera.userData.lens=null
  }
  function turn(dx,dy){
    rig.pan+=dx
    rig.pitch=clamp(rig.pitch+dy,-1.32,1.41)
  }
  function zoom(d){
    rig.zoom=clamp(rig.zoom+d,-.44,2.33)
  }
  function action(code){
    if(code==='focus')focus=!focus
    else if(code==='reset'){zero();focus=false}
    else if(code==='closer')zoom(.23)
    else if(code==='farther')zoom(-.23)
    else if(code==='save')film.still()
  }
  function tick(dt,inputs){
    for(const k of blocked)if(!inputs.down(k))blocked.delete(k)
    const key=k=>Number(!blocked.has(k)&&inputs.down(k))
    const slow=inputs.down('ShiftLeft')||inputs.down('ShiftRight')
    const speed=dt*(slow?.3:1)
    turn(speed*1.03*(key('KeyX')-key('KeyZ')),speed*.65*(key('ArrowUp')-key('ArrowDown')))
    zoom(speed*.92*(key('Equal')+key('NumpadAdd')-key('Minus')-key('NumpadSubtract')))
    reframe(speed*1.36*(key('ArrowRight')-key('ArrowLeft')),speed*.82*(key('PageUp')-key('PageDown')))
  }
  function reframe(dx,dy){
    rig.shift=clamp(rig.shift+dy,-1.6,1.9)
    rig.swing=clamp(rig.swing+dx,-3,3)
  }
  function gap(){
    const [a,b]=fingers.values()
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!settings.frameLocked||(e.button!==0&&e.button!==2)||fingers.size>1)return
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,shift:e.button===2})
    if(fingers.size===2)span=gap()
  })
  canvas.addEventListener('pointermove',e=>{
    const f=fingers.get(e.pointerId)
    if(!settings.frameLocked||!f)return
    const dx=e.clientX-f.x,dy=e.clientY-f.y
    f.x=e.clientX;f.y=e.clientY
    if(fingers.size===2){
      const d=gap()
      zoom(Math.log(d/span))
      span=d
    }else{
      const speed=settings.sensitivity/Math.max(400,innerHeight)
      if(f.shift){
        const perPixel=speed*5.7*Math.exp(-rig.zoom)
        reframe(-dx*perPixel,dy*perPixel)
      }else turn(dx*speed*2.97,dy*speed*1.22)
    }
  })
  for(const event of ['lostpointercapture','pointerup','pointercancel'])canvas.addEventListener(event,e=>fingers.delete(e.pointerId))
  canvas.addEventListener('wheel',e=>{
    if(!settings.frameLocked)return
    e.preventDefault()
    zoom(-clamp(e.deltaY*(e.deltaMode?16:1),-160,160)*.00164)
  },{passive:false})
  dock.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!settings.frameLocked||!b)return
    b.blur()
    action(b.dataset.lens)
  })
  function arrange(heading){
    if(!settings.frameLocked){
      if(!dock.hidden)dock.hidden=true
      return heading
    }
    const p=game.p,foot=p.onFoot,boat=p.kind==='boat'&&!foot
    const {pan,pitch,shift,swing}=rig
    const base=elevation(p.x,p.z)+(p.height||0)*(foot?.56:.59)+(foot?p.rampHeight||0:0)
    const level=base+(foot?p.swim?.39:p.crouch?.77:1.095:boat?1.08:.79)
    const dx=camera.position.x-p.x,dz=camera.position.z-p.z
    const eye=Math.hypot(dx,dz)
    const changed=pan||pitch||rig.zoom||shift||swing
    if(changed){
      const bearing=Math.atan2(-dx,dz)+pan
      const rise=Math.atan2(camera.position.y-level,eye)
      const ramp=clamp(Math.abs(rig.zoom)*1.42+Math.abs(pitch)*1.78+Math.abs(pan)*.32+Math.abs(shift)*2+Math.abs(swing))
      const aim=clamp(rise+pitch,-.2,1.35)
      const orbit=game.field.cameraRoom(p,bearing,eye)
      const distance=Math.hypot(eye,camera.position.y-level)
      let arm=Math.min(orbit,Math.cos(aim)*distance)
      // The nearest pedestrians occasionally occupy the dolly track. Move
      // the physical lens in front of them and match the angle of view.
      const forwardX=-Math.sin(bearing),forwardZ=Math.cos(bearing)
      if(aim<.58){
        for(const n of game.life.people){
          if(!n.active)continue
          const x=n.x-p.x,z=n.z-p.z
          const along=x*forwardX+z*forwardZ
          if(along<.6||along>arm+1.31)continue
          const side=Math.abs(x*forwardZ-z*forwardX)
          if(side>1.12||level+shift+Math.tan(aim)*along>2.76)continue
          const cover=clamp((1.12-side)/.58)*clamp((arm+1.31-along)/.91)
          const near=Math.max(foot?.66:2.24,along-.64)
          arm-=Math.max(0,arm-near)*cover*cover*(3-2*cover)
        }
      }
      const high=Math.sqrt(Math.max(0,distance*distance-arm*arm))
      // Shorten the arm at walls. On a narrow pavement, lift clear of the roof.
      const minGap=foot?.72:Math.abs(Math.cos(bearing-p.yaw))*1.42+1.08
      const lift=arm<minGap&&orbit<eye-.15?Math.min(high,2.28)*clamp((minGap-arm)*1.6):0
      const center=level+shift
      const y=Math.max(base+.23,center+Math.max(distance*Math.sin(aim),lift))
      camera.position.set(p.x+forwardX*arm,y,p.z+forwardZ*arm)
      const tilt=-Math.atan2(y-center,Math.max(.04,arm))
      const residual=(1-ramp)*(camera.rotation.x+rise)
      camera.rotation.set(tilt+residual,-bearing+(1-ramp)*angleDelta(-Math.atan2(-dx,dz),camera.rotation.y),camera.rotation.z*(1-ramp),'YXZ')
      const gap=Math.max(.36,Math.hypot(arm,y-center))
      const scale=1+ramp*clamp(distance/gap-1,-.5,1.9)
      if(swing)camera.rotateY(-Math.atan2(swing,gap))
      const fov=360/PI*Math.atan(Math.tan(camera.fov*PI/360)*Math.exp(-rig.zoom)*scale)
      camera.fov=clamp(fov,5.8,91)
      camera.updateProjectionMatrix()
      heading+=pan
    }
    const mm=12/Math.tan(camera.fov*PI/360)
    if(focus){
      const depth=Math.hypot(camera.position.x-p.x,camera.position.z-p.z,camera.position.y-level-shift)
      const front=foot?.09:1.36*Math.abs(Math.cos(p.yaw-heading))+.47
      camera.userData.lens={depth:Math.max(.45,depth-front),mm,range:foot?.34:1.38}
    }else camera.userData.lens=null
    if(dock.hidden!==settings.clean)dock.hidden=settings.clean
    const caption=Math.round(mm)+' mm'
    if(readout.textContent!==caption)readout.textContent=caption
    const visible=!!(settings.modern||settings.splitVisible)
    if(aperture.disabled===!!visible)aperture.disabled=!visible
    if(aperture.getAttribute('aria-pressed')!==String(focus))aperture.setAttribute('aria-pressed',String(focus))
    return heading
  }
  return {tick,begin,arrange,action}
}
