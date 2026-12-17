import * as T from 'three'
import { clamp, elevation, PI } from './world.js'
import { createFigure } from './people/rig.js'
import { createSociety } from './people/society.js'
export { createFigure }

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

const signs={
  distress:[0xffec62,'...###...','..#####..','..#####..','#########','#########','#########','..#####..','..#####..','...###...'],
  thanks:[0xff517e,'.##...##.','####.####','#########','#########','.#######.','..#####..','...###...','....#....','.........'],
  call:[0xff7e66,'.#.......','#######..','##...##..','##...##..','#######..','##.#.##..','#######..','##.#.##..','#######..'],
  meet:[0x62ffe4,'.........','########.','#......#.','#.#.#.##.','#......#.','########.','..##.....','..#......','.........'],
  alert:[0xff344c,'...###...','...###...','...###...','...###...','....#....','.........','...###...','...###...','.........'],
  search:[0xffd769,'..#####..','.##...##.','.##...##.','.....###.','...###...','...##....','.........','...##....','...##....']
}
const labels={}
function label(id){
  if(labels[id])return labels[id]
  const [color,...lines]=signs[id]
  const pixels=new Uint8Array(13*13*4)
  for(let y=0;y<13;y++)for(let x=0;x<13;x++){
    const on=lines[y-2]?.[x-2]==='#'
    let edge=false
    for(let j=y-3;j<=y-1;j++)for(let i=x-3;i<=x-1;i++)edge||=lines[j]?.[i]==='#'
    if(!edge)continue
    const k=(x+(12-y)*13)*4,c=on?color:0x1d1129
    pixels[k]=c>>16;pixels[k+1]=c>>8;pixels[k+2]=c;pixels[k+3]=255
  }
  const map=new T.DataTexture(pixels,13,13)
  map.needsUpdate=true
  map.colorSpace=T.SRGBColorSpace
  return labels[id]=new T.SpriteMaterial({map,depthWrite:false,alphaTest:.5})
}

function status(n){
  if(n.dead)return null
  if(n.state==='distress'||n.state==='thanks')return n.state
  if(n.state==='call'||n.state==='meet')return n.state
  if(n.alerted)return 'alert'
  if(n.suspicion>.05||n.state==='search')return 'search'
}

export function createPeople(scene,field,game){
  const hero=createFigure(scene)
  const shadows=contactShadows(scene)
  const transform=new T.Object3D()
  const crowd=[],marks=[],visible=[]
  let customer,preview,sim,last=0
  function place(figure,o,time,skin){
    const {x,z,scale=1,down=0,height=0}=o
    const y=o.swim?.058+Math.sin(time*2.8+x*.3+z*.28)*.047:(o.groundY??elevation(x,z))+(o.rampHeight||0)
    figure.mesh.visible=true
    figure.update({...o,y,skin},time)
    if(o.swim||o.kind==='boat')return
    const roll=o.rollTime>0?Math.sin(Math.PI*clamp(o.rollTime/.58)):0
    const yaw=roll?o.rollYaw:o.faceYaw??o.yaw??0
    transform.position.set(x,y+.022,z)
    transform.rotation.y=-yaw
    const size=scale*(1-.17*clamp(height))
    transform.scale.set(size*(1+.18*roll),size,size*(1+down*1.3+.35*roll))
    transform.updateMatrix()
    shadows.setMatrixAt(shadows.count++,transform.matrix)
  }
  return function update(p,time,patron){
    scene.userData.restoreCast?.()
    const dt=clamp(time-last,0,.11)
    last=time
    const life=game?.life
    hero.mesh.visible=!!p.onFoot&&!life?.room
    shadows.count=0
    if(hero.mesh.visible){
      const save=game?.career.save
      const heroPose={...p,eating:life?.eating,foodItem:life?.foodItem,parcel:!!(save?.pickup||life?.story?.job),
        carried:save?.weapon,shells:save?.ammo?.shotgun}
      const events=life?.combat?.effects
      for(let i=(events?.length||0)-1;i>=0;i--){
        const hit=events[i]
        if(hit.type!=='hurt'||hit.age>=.295)continue
        heroPose.stagger=.295-hit.age
        heroPose.hitYaw=hit.yaw
        heroPose.impact=clamp((hit.harm-hit.absorbed*.47)/22,.34,.94)
        break
      }
      place(hero,heroPose,time,save?.outfit??0)
    }
    if(customer)customer.mesh.visible=false
    if(patron&&Math.hypot(p.x-patron.x,p.z-patron.z)<130){
      customer??=createFigure(scene)
      place(customer,patron,time,patron.id)
    }
    // Standalone city previews can share the same visitor routes without a live game.
    if(!life?.people){
      preview??={p,field,cars:[],career:{save:{clock:1080}},traffic:{heat:0},life:{}}
      preview.p=p
      sim??=createSociety(preview)
      sim.tick(dt)
    }
    visible.length=0
    for(const n of life?.people||sim.people){
      if(!n.active)continue
      const d2=(n.x-p.x)**2+(n.z-p.z)**2
      if(d2<92*92)visible.push(n)
    }
    if(visible.length>64){
      visible.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))
      visible.length=64
    }
    let count=0,labels=0
    for(const n of visible){
      const figure=crowd[count]??(crowd[count]=createFigure(scene,n.skin))
      place(figure,n,time,n.skin)
      count++
      const id=status(n)
      if(!id||life?.room||life?.clean)continue
      const d=Math.hypot(n.x-p.x,n.z-p.z)
      const distress=id==='distress'
      if(d>(distress?47:28))continue
      const mat=label(id)
      let mark=marks[labels]
      if(!mark){
        mark=marks[labels]=new T.Sprite(mat)
        scene.add(mark)
      }
      mark.visible=true
      mark.material=mat
      const pulse=distress?1.2+.14*Math.sin(time*7):1
      const size=clamp(.35+.019*d,.39,1.14)*pulse
      mark.scale.setScalar(size)
      mark.position.set(n.x,figure.mesh.position.y+n.scale*(n.crouch?1.83:2.24)+
        (n.umbrella?.58:0)+.17*size+Math.sin(time*4+n.phase)*.045,n.z)
      labels++
    }
    for(let i=count;i<crowd.length;i++)crowd[i].mesh.visible=false
    for(let i=labels;i<marks.length;i++)marks[i].visible=false
    shadows.instanceMatrix.needsUpdate=true
  }
}
