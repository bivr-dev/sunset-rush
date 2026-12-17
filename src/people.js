import * as T from 'three'
import { elevation, random, XS, ZS, parks, clamp, lerp, TAU, PI } from './world.js'
import { clothing, makeFigure, outfits } from './people/wardrobe.js'

function actor(scene,geometry,material){
  const mesh=new T.SkinnedMesh(geometry,material)
  const bones=[]
  function joint(parent,x,y,z){
    const bone=new T.Bone()
    bone.position.set(x,y,z)
    bones.push(bone)
    parent.add(bone)
    return bone
  }
  const hips=joint(mesh,0,90,0)
  const spine=joint(hips,0,0,0)
  const head=joint(spine,0,62,-1)
  for(const s of [-1,1]){
    const shoulder=joint(spine,s*25,45,0)
    joint(shoulder,0,-31,0)
  }
  for(const s of [-1,1]){
    const thigh=joint(hips,s*10,0,0)
    const knee=joint(thigh,0,-41.5,0)
    joint(knee,0,-40,0)
  }
  // Geometry is authored directly in local joint space, so no rest-pose inverse is needed.
  mesh.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),new T.Matrix4())
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,90,0),125)
  scene.add(mesh)
  return {mesh,bones,hips,spine,head}
}

function pose(actor,speed,phase,time,jump){
  const {bones,hips,spine,head}=actor
  const gait=clamp(speed/.9),sprint=clamp((speed-1.6)/3.5)
  const swing=Math.sin(phase),step=Math.cos(phase)
  const hipY=92.5-gait*(2.25+4*sprint+(3.5+5.7*sprint)*swing*swing)
  const rest=(1-gait)*(1-jump)
  hips.position.set(step*gait*2+rest*(2+Math.sin(time*1.7)),hipY,0)
  hips.rotation.y=-swing*gait*.105
  spine.rotation.set(-.035-gait*.05-sprint*.17-jump*.09,.27*swing*gait-.067*rest,-step*gait*.037-.014*rest)
  spine.position.y=Math.sin(time*2.6)*.42*(1-gait)
  head.rotation.set(.045+sprint*.12,-.1*swing*gait+.15*Math.sin(time*.85)*(1-gait),step*gait*.023)
  for(let i=0;i<2;i++){
    const s=i?1:-1,arm=3+i*2,leg=7+i*3
    const reach=s*swing*gait*(1-jump)
    const lift=Math.max(0,step*s)*gait*(1-jump)
    const high=s===1?jump:0
    const back=s===-1?jump:0
    const forward=reach*(30+13*sprint)+high*26-back*31-rest*s*5.5-lift*8*sprint
    const ankle=11.5+(9+28*sprint)*lift*lift+jump*13+high*15
    const dy=hipY-ankle
    const bend=Math.acos(clamp((forward*forward+dy*dy-41.5**2-40**2)/(83*40),-1,1))
    const pitch=Math.atan2(forward,dy)+Math.atan2(40*Math.sin(bend),41.5+40*Math.cos(bend))
    bones[leg].rotation.set(pitch,0,s*.06*rest)
    bones[leg+1].rotation.x=-bend
    bones[leg+2].rotation.set(bend-pitch-(.18+.37*sprint)*lift-.32*jump,s*rest*-.11,-s*.06*rest)
    bones[arm].rotation.set(-.18-.14*sprint-reach*(.5+.22*sprint)+back*.56-high*.42+rest*s*.063,.08*s,s*(.12+.031*sprint+jump*.79))
    bones[arm+1].rotation.set(.32+1.05*sprint+Math.max(0,-reach)*.27+jump*.16,0,-.05*s)
  }
}

function walkingRoutes(){
  const r=random(41012)
  const roles=[]
  function route(x,z,w,d,count) {
    const radius=Math.min(3,w/2,d/2)
    const lineW=w-2*radius,lineD=d-2*radius
    const arc=radius*PI/2
    const length=(lineD+lineW)*2+arc*4
    const narrow=w<3
    for(let j=0;j<count;j++){
      const offset=r()*.53
      const preference=r()>.5?1:-1
      const direction=r()<.5&&!narrow?1:-1
      roles.push({
        x,z,w,d,radius,lineW,lineD,arc,length,
        t:(j+offset)*length/count,
        speed:1.33+.17*direction, direction,
        lane:narrow?0:.4, dodge:0, preference,
        skin:1+(Math.floor(r()*(outfits.length-1))+j)%(outfits.length-1),
        scale:.879+r()*.154, beat:r()*TAU
      })
    }
  }
  for(const x of XS.slice(0,-1))for(const z of ZS.slice(0,-1))
    route(x+48,z+48,67.2,67.2,x===-96?7:3+Math.floor(r()*3))
  for(const z of ZS.slice(0,-1)){
    route(14.04,z+48,.9,73,3)
    route(51.15,z+48,2,54,2)
  }
  for(const p of parks.filter(p=>p.type==='park'||p.type==='plaza'))
    route(p.x,p.z,63,63,4)
  route(74,4.1,72,3.7,7)
  return roles
}

function locate(role,time,at){
  const {x,z,w,d,radius,lineD,lineW,arc,direction,length}=role
  let distance=(role.t+time*role.speed*direction)%length
  if(distance<0)distance+=length
  const half=length*.5
  const flip=distance>=half?-1:1
  distance%=half
  let dx,dz,angle
  if(distance<lineD){
    dx=-w*.5; dz=lineD*.5-distance; angle=0
  }else if(distance<lineD+arc){
    angle=(distance-lineD)/radius
    dx=-lineW*.5-radius*Math.cos(angle)
    dz=-lineD*.5-radius*Math.sin(angle)
  }else if(distance<lineD+arc+lineW){
    angle=PI*.5; dx=distance-lineD-arc-lineW*.5; dz=-d*.5
  }else{
    angle=PI*.5+(distance-lineD-arc-lineW)/radius
    dx=lineW*.5-radius*Math.cos(angle)
    dz=-lineD*.5-radius*Math.sin(angle)
  }
  at.x=x+dx*flip
  at.z=z+dz*flip
  at.yaw=angle+(flip*direction===1?0:PI)
  at.x+=Math.cos(at.yaw)*role.lane
  at.z+=Math.sin(at.yaw)*role.lane
}

function stepAside(role,at,p,field){
  const x=at.x-p.x,z=at.z-p.z
  const s=Math.sin(p.yaw),c=Math.cos(p.yaw)
  const along=x*s-z*c
  const across=x*c+z*s
  const width=p.onFoot?1.09:2.15
  const rear=p.onFoot?5.3:9.2
  const margin=p.onFoot?1.35:4.5
  const ahead=margin+Math.max(3.5,Math.abs(p.speed)*.68)
  const start=clamp((ahead-along)/(ahead-margin))
  const end=clamp((along+rear+4)/4)
  if(!start||!end||Math.abs(across)>width+.85){
    role.dodge=0
    return
  }
  if(!role.dodge) role.dodge=Math.abs(across)>.15?Math.sign(across):role.preference
  if(Math.abs(across)>width) return
  const amount=Math.min(start,end)
  const mix=amount*amount*(3-2*amount)
  function move(side,span){
    const offset=(side*span-across)*mix
    const nx=at.x+c*offset,nz=at.z+s*offset
    if(field?.collides({x:nx,z:nz},.34))return false
    at.x=nx
    at.z=nz
    role.dodge=side
    return true
  }
  if(!move(role.dodge,width)&&!move(-role.dodge,width)) {
    const tight=p.onFoot?.81:1.58
    if(!move(role.dodge,tight))move(-role.dodge,tight)
  }
}

function contactShadows(scene){
  const pixels=new Uint8Array(32*32*4).fill(255)
  for(let x=0;x<32;x++)for(let y=0;y<32;y++){
    const r2=((x-15.5)**2+(y-15.5)**2)/240
    pixels[(y*32+x)*4+3]=Math.round(165*clamp(1-r2)**1.55)
  }
  const map=new T.DataTexture(pixels,32,32)
  map.needsUpdate=true
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:0x170d35})
  const g=new T.PlaneGeometry(1.33,.97).rotateX(-PI*.5)
  const shadows=new T.InstancedMesh(g,mat,66)
  shadows.frustumCulled=false
  scene.add(shadows)
  return shadows
}

export function createPeople(scene,field){
  const material=clothing()
  const wardrobe=outfits.map(makeFigure)
  const hero=actor(scene,wardrobe[0],material)
  let customer
  const routes=walkingRoutes()
  const crowd=[]
  const at={x:0,z:0,yaw:0}
  const shadows=contactShadows(scene)
  const transform=new T.Object3D()
  let last=0,phase=0
  function place(body,x,z,yaw,scale,height,speed,beat,t,slope=0){
    const ground=elevation(x,z)+slope
    const mesh=body.mesh
    mesh.visible=true
    mesh.position.set(x,ground+height,z)
    mesh.rotation.y=-yaw
    mesh.scale.setScalar(.01*scale)
    pose(body,speed,beat,t,clamp(height*3))
    transform.position.set(x,ground+.022,z)
    transform.rotation.y=-yaw
    transform.scale.setScalar(scale*(1-.17*clamp(height)))
    transform.updateMatrix()
    shadows.setMatrixAt(shadows.count++,transform.matrix)
  }
  return function update(p,time,patron){
    const dt=clamp(time-last,0,.11)
    last=time
    shadows.count=0
    hero.mesh.visible=!!p.onFoot
    if(p.onFoot){
      const speed=Math.abs(p.speed)
      phase=(phase+dt*TAU*lerp(.72,1.91,clamp(speed/6))*clamp(speed/.8))%TAU
      place(hero,p.x,p.z,p.faceYaw??p.yaw,1,p.height||0,speed,phase,time,p.rampHeight)
    }
    if(customer)customer.mesh.visible=false
    if(patron&&Math.hypot(p.x-patron.x,p.z-patron.z)<130){
      customer??=actor(scene,wardrobe[patron.id],material)
      customer.mesh.geometry=wardrobe[patron.id]
      place(customer,patron.x,patron.z,patron.yaw,1,0,patron.speed,time*11,time)
      if(patron.wave){
        customer.bones[5].rotation.z=2.52+Math.cos(time*6)*.27
        customer.bones[6].rotation.x=.32
      }
    }
    let count=0
    for(const role of routes){
      if(Math.abs(role.x-p.x)>139||Math.abs(role.z-p.z)>139)continue
      locate(role,time,at)
      const dx=at.x-p.x,dz=at.z-p.z
      const d2=dx*dx+dz*dz
      if(d2>92*92)continue
      if(d2<48**2) stepAside(role,at,p,field)
      else role.dodge=0
      if(count>=64)break
      const body=crowd[count]??(crowd[count]=actor(scene,wardrobe[role.skin],material))
      body.mesh.geometry=wardrobe[role.skin]
      place(body,at.x,at.z,at.yaw,role.scale,0,role.speed,role.beat+time*TAU*role.speed/1.46,time+role.beat)
      count++
    }
    for(let i=count;i<crowd.length;i++)crowd[i].mesh.visible=false
    shadows.instanceMatrix.needsUpdate=true
  }
}
