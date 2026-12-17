import {AdditiveBlending,DoubleSide,Group,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three'
import {Batch} from '../art.js'
import {particleBatch} from '../action/batch.js'
import {marks} from './chapters.js'
import {negative} from './reel.js'
import {props,umbrella} from './props.js'

const mint=0x55ffd3,amber=0xffb52b,lemon=0xffecb2,ink=0x151430,red=0xff2c57
const filmFront=-263.32

function luminous(b,opacity){
  return b.mesh(new MeshBasicMaterial({vertexColors:true,side:DoubleSide,transparent:true,
    blending:AdditiveBlending,opacity,depthWrite:false}))
}
function spotlight(root,{x,z,y,span}){
  const b=new Batch()
  const edge=i=>[Math.sin(i*.245/5)*span,.173,-Math.cos(i*.245/5)*span]
  for(let i=-5;i<5;i++){
    b.quad([0,y,0],edge(i),edge(i+1),[0,y,0],lemon)
    b.quad([0,.173,0],edge(i),edge(i+1),[0,.173,0],amber,2)
  }
  const beam=luminous(b,.155)
  beam.position.set(x,0,z)
  root.add(beam)
  return (fx,c,t)=>{
    const pulse=c.alarm&&Math.cos(t*13)>0
    beam.visible=!c.cut&&!c.alarm&&c.phase!=='finish'
    beam.rotation.y=-c.beam
    const u=Math.sin(c.beam),v=-Math.cos(c.beam)
    fx.line(x-u*.33,y,z-v*.33,x+u*.25,y,z+v*.25,ink,.48)
    fx.line(x+u*.245,y,z+v*.245,x+u*.31,y,z+v*.31,pulse?red:beam.visible?lemon:0x585368,.39)
    if(!beam.visible)return
    for(const sign of [-1,1]){
      const yaw=c.beam+sign*.245
      fx.line(x,.164,z,x+Math.sin(yaw)*span,.164,z-Math.cos(yaw)*span,amber,.039)
    }
    fx.light(x+u*13,.13,z+v*13,lemon,7)
  }
}

function cinema(root,chapter){
  const {x,z}=chapter.case,sx=chapter.screen.x
  const frames=[negative(false),negative(true)]
  const screen=new Mesh(new PlaneGeometry(29.95,14.88),new MeshBasicMaterial({map:frames[0]}))
  screen.position.set(sx,11,filmFront)
  const b=new Batch()
  const p=[x,1.6,z-.74]
  const corners=[[sx-14.9,3.66,filmFront],[sx+14.9,3.66,filmFront],[sx+14.9,18.34,filmFront],[sx-14.9,18.34,filmFront]]
  for(let i=0;i<4;i++)b.quad(p,corners[i],corners[(i+1)%4],p,0xffdfbc)
  const rays=luminous(b,.05)
  root.add(screen,rays)
  return (fx,c,t)=>{
    const lit=c.phase==='project'||c.phase==='finish'
    const spin=c.screenTime*4.9
    for(const sign of [-1,1]){
      for(let j=0;j<5;j++){
        const a=spin+j*Math.PI*.4,v=2.1+Math.sin(a)*.172,d=z+sign*.315+Math.cos(a)*.172
        fx.line(x-.1,v,d,x+.1,v,d,ink,.097)
      }
    }
    screen.visible=rays.visible=lit
    if(!lit)return
    const flash=c.blocked?.28:.9+.074*Math.cos(t*54)
    screen.material.map=frames[Number(c.focused)]
    screen.material.color.setScalar(flash)
    screen.position.y=11+.022*Math.sin(t*23)
    rays.material.opacity=flash*.057
    fx.light(x,.14,z-.74,lemon,1.8)
    for(let i=0;i<12;i++){
      const f=(i*.357+t*.12)%1
      fx.box(x+(sx-x)*f+Math.sin(t+i*9)*8*f,1.6+f*(7+Math.cos(i*3)*4),z+(filmFront-z)*f,lemon,.045)
    }
    if(c.index===2)for(const sign of [-1,1])fx.light(sx+7*sign,.136,filmFront+2.9,0xffb586,18)
  }
}

function location(group,chapter,index){
  const layout=props(),animations=[]
  if(chapter.scanner){
    layout.pole(chapter.scanner)
    animations.push(spotlight(group,chapter.scanner))
  }
  if(index!==2){
    const booth=props()
    booth.phone({x:0,z:0})
    const mesh=booth.mesh(),{x,z}=chapter.finish,from=chapter.case||chapter.center
    mesh.position.set(x,0,z)
    mesh.rotation.y=Math.atan2(from.x-x,from.z-z)
    group.add(mesh)
  }
  if(index===0){
    layout.panel(chapter.switch)
    layout.crate(chapter.case)
    animations.push((fx,c,t)=>{
      const a=chapter.switch,b=chapter.case,s=c.cut?-1:1
      fx.line(a.x,1.34,a.z+.29,a.x,1.34+s*.17,a.z+.56,ink,.08)
      fx.box(a.x,1.34+s*.17,a.z+.56,c.cut?mint:red,.32,.095,.085)
      if(c.phase==='finish')return
      fx.box(b.x,1.302,b.z,lemon,.54,.09,.53)
      for(let i=0;i<5;i++){
        const d=i*Math.PI*.4
        fx.box(b.x+.169*Math.cos(d),1.356,b.z+.169*Math.sin(d),ink,.076,.015,.079)
      }
      fx.light(b.x,1.25,b.z,mint,1.45+.2*Math.sin(4*t))
    })
  }else if(index===1){
    layout.book(chapter.note)
    const shades=marks.map(m=>umbrella(m.color))
    group.add(...shades)
    animations.push((fx,c,t)=>{
      for(const [i,n] of c.contacts.entries()){
        const mesh=shades[i],col=marks[i].color
        mesh.visible=!!n.active
        if(!mesh.visible)continue
        mesh.position.set(n.x+Math.cos(n.yaw)*.32,.12+.034*Math.sin(4*t+i),n.z+Math.sin(n.yaw)*.32)
        mesh.rotation.set(.05*Math.sin(2*t+i),-n.yaw,.069)
        fx.light(n.x,.123,n.z,col,3.6)
        if(c.witness===n)fx.box(n.x,3.15+.09*Math.sin(4*t),n.z,mint,.25,.25,.25,t*1.9)
      }
    })
  }else{
    layout.speaker(chapter.switch)
    layout.projector(chapter.case)
    animations.push(cinema(group,chapter),(fx,c,t)=>{
      if(!c.cut)return
      const a=chapter.switch
      for(let i=-2;i<=2;i++){
        const v=.14+.28*(1+Math.sin(t*9+i*7))
        fx.box(a.x+i*.18,2.24+v*.5,a.z+.23,i%2?mint:amber,.12,v,.08)
      }
    })
  }
  group.add(layout.mesh())
  return (fx,c,t)=>{
    for(const draw of animations)draw(fx,c,t)
    const goal=c.chapter[c.phase]||(c.phase==='escort'?c.chapter.finish:null)
    if(goal)fx.light(goal.x,.138,goal.z,c.alarm?red:mint,3.7+.52*Math.cos(t*5))
  }
}

export function createSideFX(scene,game){
  const locations=[],root=new Group()
  let fx
  root.visible=false
  scene.add(root)
  return time=>{
    const c=game.life.side?.current
    root.visible=!!c&&!c.ended&&!game.life.room
    if(!root.visible)return
    if(!fx)fx=particleBatch(root)
    if(!locations[c.index]){
      const group=new Group()
      root.add(group)
      locations[c.index]={group,draw:location(group,c.chapter,c.index)}
    }
    for(const entry of locations)if(entry)entry.group.visible=entry===locations[c.index]
    fx.begin()
    locations[c.index].draw(fx,c,time)
    fx.flush()
  }
}
