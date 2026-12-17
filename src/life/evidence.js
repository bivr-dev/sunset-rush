import * as T from 'three'
import {Batch,surface,texture,paint,polygon} from '../art.js'
import {clamp,distance,PI} from '../world.js'
import {label,letters,cream,ink,mint,magenta,gold} from '../letter.js'
import {slab,tight} from './pixels.js'

const crate={x:-429.5,z:320.7}
function documentArt(){
  const c=surface(288,208)
  paint(c,'#bda793',0,0,288,208)
  paint(c,'#fff0c8',3,2,282,201)
  paint(c,'#22203b',8,7,272,45)
  for(let i=0;i<6;i++)paint(c,'#ffbe3c',12+i*5,14+i*4,3,28-i*4)
  letters(c,'BLACKFIN',54,18,3.3,cream,{slant:.16})
  letters(c,'12',237,17,3.65,gold)
  label(c,'해안 지구 철거 명단',15,73,17,ink,'left',950)
  for(let i=0;i<4;i++){
    const y=90+i*21
    paint(c,i%2?'#ded1b1':'#eddcb6',11,y,264,21)
    label(c,['웨이브 편의점','솔라나 식당','미라지 · 방송실','팜스 아파트'][i],18,y+10,12,ink)
    for(const j of [120,157,215])paint(c,'#927e65',j,y+8,j===120?23:42,3)
  }
  c.save()
  c.translate(214,119);c.rotate(-.17)
  c.strokeStyle='#d53b49';c.lineWidth=3;c.strokeRect(-54,-23,108,46)
  label(c,'철거 승인',0,0,20,'#d12833','center',950)
  c.restore()
  letters(c,'PORT INDIGO  96-08-16',14,185,1.28,ink)
  for(let i=0;i<22;i++)paint(c,ink,205+i*3,181,1+i%2,16)
  return texture(c)
}

export function createEvidence(scene,game,camera,renderer){
  const {life,career}=game,s=career.save
  const root=new T.Group()
  root.position.set(crate.x,.13,crate.z)
  const b=new Batch()
  b.box(0,.47,0,2.08,.94,1.39,0x813c39)
  for(let i=0;i<7;i++)b.box(0,.97,i*.194-.58,2.08,.08,.182,i%2?0xf4a953:0xd28244)
  for(let i=0;i<5;i++)b.box(0,i*.158+.12,0,2.05,.144,1.41,i%2?0xc78343:0xc37040)
  for(const sign of [-1,1]){
    b.box(.819*sign,.51,0,.19,1.03,1.44,0x473351)
    b.box(.819*sign,.52,.72,.104,.98,.022,0x9a6b68)
    b.box(.819*sign,1.035,0,.136,.022,1.44,0xb3998b)
    b.box(0,.52,.708*sign,.98,.53,.022,0xffcf55)
    for(let i=0;i<5;i++)b.box((i-2)*.175,.58,.725*sign,.076,.33,.023,0x36223e)
  }
  b.box(.02,1.041,0,1.08,.067,.84,0x52364b,-.16)
  b.box(.02,1.084,0,1.02,.026,.78,0xef9353,-.16)
  for(let i=0;i<3;i++)b.box(-.57,1.067+i*.06,.14,.25,.055,.44,0x33264e,.13)
  b.box(-.57,1.222,.14,.23,.018,.27,0xff4f86,.13)
  b.box(.63,1.11,0,.042,.052,.56,0x247295,-.21)
  b.box(.59,1.11,.274,.048,.052,.099,0xffc560,-.21)
  root.add(b.mesh())
  const page=new T.Mesh(new T.PlaneGeometry(.918,.677),new T.MeshBasicMaterial({map:documentArt(),side:T.DoubleSide,fog:false}))
  page.position.set(.02,1.112,0)
  page.rotation.order='YXZ';page.rotation.set(-PI/2,-.16,0,'YXZ')
  root.add(page)
  const light=new T.Mesh(new T.RingGeometry(.25,.36,12),new T.MeshBasicMaterial({side:T.DoubleSide,color:0xffd664,transparent:true,depthWrite:false}))
  root.add(light)
  scene.add(root)
  const photo=surface(448,252)
  const aim=new T.Vector3(crate.x,1.215,crate.z)
  function arrange(time){
    root.visible=distance(game.p,crate)<110
    light.visible=!life.capture&&s.stage===4&&life.story.active
    light.position.y=1.74+Math.sin(time*3.45)*.13
    light.material.opacity=.63+Math.cos(time*3.4)*.3
    light.quaternion.copy(camera.quaternion)
    if(!life.capture)return
    const f=clamp((life.uiTime-life.capture.at)/.95)
    const ease=1-(1-f)**3
    // Keep the page inside a landscape print even on a tall phone.
    const range=Math.max(1.52+Math.max(0,.87-camera.aspect)*.7,.88/camera.aspect)
    camera.position.set(crate.x-.16+(1-ease)*.42,1.25+(range+.61*(1-ease))*.89,crate.z+.77+(1-ease)*.95)
    camera.lookAt(aim)
    camera.updateMatrixWorld()
  }
  function snap(){
    const q=life.capture
    if(!q||q.recorded||life.uiTime-q.at<.78)return
    q.recorded=true
    const source=renderer.domElement
    const {width:w,height:h}=photo.canvas
    const scale=Math.min(source.width/w,source.height/h)
    const sw=scale*w,sh=scale*h
    photo.drawImage(source,(source.width-sw)/2,(source.height-sh)/2,sw,sh,0,0,w,h)
    life.filmCanvas=photo.canvas
    s.film=photo.canvas.toDataURL('image/jpeg',.89)
    career.persist()
  }
  function frame(c,w,h){
    const shot=life.capture
    if(!shot)return
    const age=life.uiTime-shot.at,n=clamp(age/.16)*clamp((2.45-age)*5)
    c.save();c.globalAlpha=n
    paint(c,ink,0,0,w,h*.094)
    paint(c,ink,0,h*.906,w,h*.094)
    const x=w*.5,y=h*.5,hw=Math.min(h*.575,w*.464),hh=hw*9/16
    for(const i of [-1,1])for(const j of [-1,1]){
      const left=x+i*hw,top=y+j*hh
      paint(c,cream,left,top,42*-i,4*-j)
      paint(c,cream,left,top,4*-i,42*-j)
    }
    letters(c,'RIO  /  35 MM',33,h*.047-9,2.32,cream)
    letters(c,'FILM  01',w-35,h*.047-9,2.32,gold,{align:'right'})
    tight(c,age<.78?'증거 촬영 중':'블랙핀 철거 명단 확보  ·  휴대폰 본편에서 확인',x,h*.954,w-70,24,age<.78?cream:mint,'center')
    if(age>=.78&&age<1.13){c.globalAlpha=(1-(age-.78)/.35)*.94;paint(c,'#fff8d5',0,0,w,h)}
    c.restore()
  }
  return {arrange,snap,frame}
}
