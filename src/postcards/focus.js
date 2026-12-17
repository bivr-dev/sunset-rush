import * as T from 'three'
import {angleDelta,clamp,distance,elevation} from '../world.js'

// Coordinates are normalized against both the WebGL buffer and the HUD. Only
// this exact rectangle is developed into the saved JPEG.
export function aperture(aspect){
  const ratio=aspect<.91?.8:1.55
  const w=Math.min(.929,ratio*(aspect<.91?.693:.706)/aspect)
  const h=w*aspect/ratio
  return {x:(1-w)*.5,y:(1-h)*.5,w,h,ratio}
}

function clear(camera,target,solids){
  const dx=target.x-camera.x,dz=target.z-camera.z
  const a=1/(dx||.0001),b=1/(dz||.0001)
  for(const o of solids){
    if(o.thin||o.h<1.42)continue
    if(Math.abs(o.x-target.x)<o.w/2+.62&&Math.abs(o.z-target.z)<o.d/2+.62)continue
    const x=(o.x-camera.x)*a,z=(o.z-camera.z)*b
    const rx=Math.abs(o.w*a*.5),rz=Math.abs(o.d*b*.5)
    const from=Math.max(.005,x-rx,z-rz),to=Math.min(.985,x+rx,z+rz)
    if(from<to&&camera.y+(target.y-camera.y)*from<o.h-.14)return false
  }
  return true
}

const projected=new T.Vector3()
const local=new T.Vector3()
export function frameSite(camera,site,box,solids){
  const t=site.target,p=camera.position
  const far=distance(p,t),range=p.distanceTo(t)
  const yaw=Math.atan2(t.x-p.x,p.z-t.z)
  const pitch=Math.atan2(t.y-p.y,far)
  const x=angleDelta(-camera.rotation.y,yaw),y=pitch-camera.rotation.x
  local.copy(t)
  camera.worldToLocal(local)
  projected.copy(t).project(camera)
  const u=projected.x/box.w,v=projected.y/box.h
  const height=site.size/(2*range*Math.tan(camera.fov*Math.PI/360)*box.h)
  let status=''
  if(far>site.reach)status='촬영 지점까지 더 가까이'
  else if(far<site.r*.4)status='피사체에서 물러나세요'
  else if(local.z>0||Math.abs(u)>.59||Math.abs(v)>.68)
    status=(Math.abs(x)>Math.abs(y)?x<0?'◀ 왼쪽':'오른쪽 ▶':y<0?'▼ 아래':'▲ 위')+'으로 조준'
  else if(height>1.65)status='축소해서 담으세요'
  else if(height<.132)status='확대해서 담으세요'
  else if(!clear(p,t,solids))status='가리는 건물 옆으로 이동'
  return {id:status?null:site.id,status,site,u,v,visible:local.z<0&&Math.abs(u)<1&&Math.abs(v)<1}
}

export function lens(game,camera,ui){
  let at=0
  return function pose(angle,input,window){
    const {p,life,solids}=game
    const dt=clamp(life.uiTime-Math.max(ui.at,at),0,.09)
    at=life.uiTime
    const sensitivity=life.settings.sensitivity||1
    if(input.turn||input.gas)ui.turn(input.turn*dt*1.75*sensitivity/ui.zoom,input.gas*dt*1.12*sensitivity/ui.zoom)
    if(input.look)ui.zoomBy(Math.exp(input.look*dt*1.14))
    if(life.room){
      if(ui.aligned)Object.assign(ui,{yaw:0,pitch:0,zoom:1,aligned:false})
      ui.frame={id:null,status:'실내 자유 촬영'}
      return angle
    }
    const near=ui.station
    const site=distance(p,near.target)<near.reach*1.12?near:ui.site||near
    const land=p.groundY??(p.kind==='boat'?.08:elevation(p.x,p.z))
    const eye=(p.swim?.67:p.onFoot?1.82:2.32)+(p.height||0)+land
    const t=site.target,aim=ui.aligned
    if(aim)ui.yaw=Math.atan2(t.x-p.x,p.z-t.z)
    const a=ui.yaw,sn=Math.sin(a),cs=Math.cos(a)
    const dist=ui.tripod?game.field.cameraRoom(p,a,p.onFoot?5.49:8.85):-.38
    const shoulder=ui.tripod?clamp(dist/3)*(p.onFoot?1.31:2.37)*Math.min(1,window.ratio*.75):0
    camera.position.set(p.x-sn*dist+cs*shoulder,eye+(ui.tripod?(p.onFoot?.51:.92):0),p.z+cs*dist+sn*shoulder)
    if(aim){
      ui.aligned=false
      const span=distance(camera.position,t)
      const range=camera.position.distanceTo(t)
      if(ui.tripod){
        // Compose between the base of the subject and the top of the landmark.
        // Framing the sign alone crops the driver out when a long lens is active.
        const low=Math.atan2(land-camera.position.y,Math.max(1.4,dist-(p.onFoot?.18:2.34)))
        const high=Math.atan2(t.y+.52*site.size-camera.position.y,span)
        ui.pitch=(low+high)/2
        const wide=Math.atan2(shoulder+(p.onFoot?.45:1.58),Math.max(1,dist)*window.ratio)
        ui.zoom=clamp(.485/Math.tan(Math.max((high-low)*.5,wide)+.114),.57,1.46)
      }else{
        ui.pitch=clamp(Math.atan2(t.y-camera.position.y,span)-.016,-1,1.14)
        ui.zoom=clamp(range*.633/site.size,.57,2.48)
        if(window.ratio<1)ui.zoom=Math.max(.57,ui.zoom*.824)
      }
    }
    camera.rotation.set(ui.pitch,-a,0,'YXZ')
    camera.fov=2*Math.atan(.485/(window.h*ui.zoom))*180/Math.PI
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    ui.frame=frameSite(camera,site,window,solids)
    return a
  }
}
