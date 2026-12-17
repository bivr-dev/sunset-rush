import * as T from 'three'
import {modernEffects} from './modern/action/link.js'
import {Batch,flat,glowMap} from './art.js'
import {clamp,distance,elevation,PI,TAU,random} from './world.js'
import {ramps,rampSurface} from './stunts.js'

const cyan=0x43fff4, magenta=0xff2b7c, purple=0x361944, yellow=0xffd543, white=0xfff4df
function makeRamps(scene){
  const b=new Batch()
  const y=rampSurface
  const p=(side,t,raise=0)=>[side,y(t)+raise,-t]
  b.quad(p(-3.5,-4.6),p(3.5,-4.6),p(3.5,4.6),p(-3.5,4.6),0x4f3955)
  b.box(0,.87,-4.57,7,1.72,.16,0xe05a44)
  for(let k=-1;k<=1;k+=2){
    const w=k*3.52
    b.quad(p(w,-4.6),p(w,4.6),[w,.04,-4.6],p(w,-4.6),0xde4765)
    for(let i=0;i<12;i++){
      const t=i*.76-4.55
      b.quad(p(w,t,.021),p(w*.83,t,.021),p(w*.83,t+.76,.021),p(w,t+.76,.021),i%2?0x251b37:yellow)
    }
    for(let j=0;j<3;j++){
      const t=j*2.7-4.25
      b.quad(p(k*2.12,t,.024),p(0,t+1.12,.024),p(0,t+2.05,.024),p(k*2.12,t+.93,.024),j===2?yellow:cyan)
    }
  }
  const geometry=b.geo(),material=flat()
  return ramps.map(({x,z,yaw})=>{
    const m=new T.Mesh(geometry,material)
    m.position.set(x,elevation(x,z),z)
    m.rotation.y=-yaw
    scene.add(m)
    return m
  })
}
function cassette(){
  const b=new Batch()
  b.box(0,0,0,1.32,.82,.19,purple)
  for(const side of [-1,1]){
    b.box(0,0,.103*side,1.23,.74,.046,magenta)
    b.box(0,.064,.135*side,1.1,.48,.035,white)
    b.box(0,.051,.157*side,.9,.206,.018,purple)
    b.box(0,.26,.157*side,1.04,.071,.019,0xff8e38)
    b.box(0,-.278,.133*side,.75,.156,.044,purple)
    for(const k of [-1,1]) {
      b.tube([k*.30,.05,.16*side],[k*.3,.05,.18*side],.077,.075,white,8,true)
      b.box(k*.30,.05,.19*side,.068,.066,.025,purple)
      b.box(k*.26,-.27,.17*side,.076,.062,.04,0xfccf9e)
      b.box(k*.552,-.295,.15*side,.045,.05,.04,white)
    }
  }
  return b.geo()
}

export function roadObjects(scene,game) {
  const tex=glowMap()
  const launchers=makeRamps(scene)
  const model=cassette(),material=flat()
  const glint=new T.SpriteMaterial({map:tex,color:magenta,blending:T.AdditiveBlending,opacity:.95,depthWrite:false})
  const tapeRigs=game.tapes.map(item=>{
    const group=new T.Group(),core=new T.Mesh(model,material),aura=new T.Sprite(glint)
    aura.scale.set(4.5,4.5,1)
    const base=new T.Mesh(new T.RingGeometry(.83,.96,24),new T.MeshBasicMaterial({color:magenta,side:T.DoubleSide}))
    base.rotation.x=-PI/2
    base.position.y=.062
    group.position.set(item.x,elevation(item.x,item.z),item.z)
    group.add(core,aura,base)
    scene.add(group)
    return {item,group,core,aura}
  })
  const pin=new T.Group()
  const striped=new Batch()
  for(let i=0;i<24;i++){
    const a=i/24*TAU,t=a+TAU/27
    const at=(a,r,y)=>[r*Math.cos(a),y,r*Math.sin(a)]
    striped.quad(at(a,5.9,0),at(t,5.9,0),at(t,5.5,0),at(a,5.5,0),i%2?yellow:white)
  }
  const chevron=new Batch()
  for(const side of [-1,1]){
    for(let k=0;k<2;k++){
      const y=k*.79
      chevron.quad([0,y,.01],[side*1.64,y+.9,.01],[side*1.64,y+1.42,.01],[0,y+.52,.01],k?yellow:white)
    }
  }
  const arrow=chevron.mesh()
  const volume=new T.Mesh(new T.CylinderGeometry(6,6,1.9,36,1,true),new T.MeshBasicMaterial({
    color:yellow,transparent:true,opacity:.19,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false
  }))
  volume.position.y=.94
  pin.add(arrow,striped.mesh(),volume)
  scene.add(pin)
  return (p,time,heading)=>{
    const modern=modernEffects(scene)
    for(const mesh of launchers)mesh.visible=!modern
    for(const {item,group,core,aura} of tapeRigs){
      group.visible=!modern&&!game.life?.clean&&distance(p,item)<122 && game.tapes.includes(item)
      if(!group.visible)continue
      core.rotation.set(-.13,time*1.55+item.index,-.126)
      core.position.y=1.36+Math.sin(time*3.5+item.index)*.135
      aura.position.y=core.position.y
    }
    const target=game.life?.side?.current?.phase==='project'||game.life?.league?.active||game.life?.clean||game.life?.cab?.active?null:game.objective||game.waypoint
    pin.visible=!!target
    if(target){
      const d=distance(p,target)
      pin.position.set(target.x,elevation(target.x,target.z)+.068,target.z)
      arrow.rotation.y=-heading
      const foot=p.onFoot&&game.life
      const tiny=foot&&!game.career.active||target?.wall!=null
      pin.visible=!(tiny&&d<3.7)
      const size=tiny?clamp(.25+d*.016,.33,1):game.career.active?.job.kind==='stunt'?.68:1
      pin.scale.setScalar(size)
      arrow.position.y=(tiny?2.55+Math.sin(time*4)*.22:2.54+Math.sin(time*4)*.36)/size
      arrow.scale.setScalar(tiny?clamp(d*.019,.23,2.45)/size:clamp(d*.029,.76,2.65))
    }
  }
}

export function createEffects(scene){
  const random01=random(754)
  const smoke=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.68}),160)
  const sparks=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),80)
  const marks=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,color:0x26172b,depthWrite:false,opacity:.57}),540)
  const matrix=new T.Object3D(),tint=new T.Color()
  for(const m of [smoke,sparks,marks]){
    m.frustumCulled=false
    m.count=0
    scene.add(m)
  }
  let cloud=[],rubber=[],impact=0,step=0
  function add(x,y,z,color,size,fiery,dx,dz,life){
    cloud.push({x,y,z,dx,dz,dy:fiery?1+random01()*2:.7+random01(),color,size,fiery,life,ttl:life,t:random01()})
  }
  function tick(p,dt,time) {
    step++
    cloud=cloud.filter(a=>{
      a.x+=a.dx*dt;a.z+=a.dz*dt;a.y+=a.dy*dt;a.life-=dt
      if(a.fiery)a.dy-=dt*7
      return a.life>0&&a.y>0
    })
    while(rubber.length&&time-rubber[0].t>8)rubber.shift()
    if(p.onFoot||p.kind==='boat'||p.height>.13){impact=0;return}
    const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
    const ground=elevation(p.x,p.z)
    const speed=Math.abs(p.speed)
    const skid=(p.drifting||p.brake&&speed>13)||p.x>18&&Math.abs(p.z)>10&&speed>8
    const bike=p.kind==='bike',rear=bike?.749:1.45
    for(const side of bike?[0]:[-1,1]){
      const x=p.x-dx*rear-dz*.83*side,z=p.z-dz*rear+dx*.83*side
      if(skid){
        if(step%2===0)add(x,ground+.23,z,p.x>18?0xffcc87:0xd0c1cf,.23+.24*random01(),false,side*.91,-.76,.52)
        rubber.push({x,z,y:ground+.037,angle:p.yaw+p.slip,len:speed*dt+.19,t:time,width:bike?.15:.23})
      }
      if(p.boost){
        const d=(bike?.967:2.6)+random01()*(bike?.21:.73),pipe=bike?.251:.68*side
        add(p.x-d*dx-dz*pipe,ground+(bike?.59:.34),p.z-d*dz+dx*pipe,random01()<.4?0x37eefa:0x8c8aff,bike?.144:.22,true,-dx*9,-dz*9,.13)
      }
      if(impact>0)for(let j=0;j<9;j++){
        const a=random01()*TAU
        add(p.x+dx*1.92+Math.cos(a),ground+.69,p.z+dz*1.92+Math.sin(a),j%2?yellow:0xff9229,.13,true,Math.cos(a)*6,Math.sin(a)*6,.44)
      }
    }
    impact=0
  }
  function draw() {
    smoke.count=sparks.count=marks.count=0
    const modern=modernEffects(scene)
    if(modern){modern.road(cloud,rubber);return}
    for(const m of rubber.slice(-540)){
      matrix.rotation.set(0,-m.angle,0)
      matrix.position.set(m.x,m.y,m.z)
      matrix.scale.set(m.width,1,m.len)
      matrix.updateMatrix()
      marks.setMatrixAt(marks.count++,matrix.matrix)
    }
    for(const a of cloud){
      const mesh=a.fiery?sparks:smoke
      if(mesh.count>=mesh.instanceMatrix.count)continue
      const k=a.life/a.ttl
      matrix.rotation.set(a.t*4,a.t*3,k)
      matrix.position.set(a.x,a.y,a.z)
      matrix.scale.setScalar(a.size*(a.fiery?k:Math.sin(PI*k)))
      matrix.updateMatrix()
      mesh.setColorAt(mesh.count,tint.setHex(a.color))
      mesh.setMatrixAt(mesh.count++,matrix.matrix)
    }
    for(const m of [smoke,sparks,marks])if(m.count){
      m.instanceMatrix.needsUpdate=true
      if(m.instanceColor)m.instanceColor.needsUpdate=true
    }
  }
  return {tick,draw,hit(){impact=1}}
}
