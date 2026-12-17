import {ink,cream,mint,magenta,gold,label} from '../letter.js'
import {paint} from '../art.js'
import {tight,slab} from '../life/pixels.js'
import {clamp,distance} from '../world.js'
import {inSeason,weatherNames} from './state.js'
import {stocks} from './index.js'
import {lab,souvenirs,shortTime} from './photo.js'
import {aperture,lens} from './focus.js'
import {button,drawBook} from './book.js'
import {print,disk,coffee} from './stamps.js'

function instruments(c,W,H,add,ui,s,y,indoor){
  const middle=W/2,top=(y+91)/2
  const direction=(Math.round(ui.yaw*180/Math.PI)+360)%360
  const bearing=indoor?'실내':(['북','북동','동','남동','남','남서','서','북서'][Math.round(direction/45)%8]+'  '+direction+'°')
  const lens=Math.round(35*ui.zoom)+' MM'
  for(let i=-20;i<=20;i++){
    const h=i%5?7:18
    paint(c,i===0?gold:'#8e769e',middle+i*W*.018,top-h,2,h)
  }
  paint(c,gold,middle-3,top-26,7,30)
  tight(c,bearing+'   /   '+lens,middle,top+25,W*.75,21,cream,'center')
  const cy=H-(y+94)/2
  tight(c,'필름 선택    ·    관광 도장 '+s.found.length+' / 10',middle,cy-27,W-36,19,mint,'center')
  const w=(W-49)/4
  for(const [i,film] of stocks.entries()){
    const active=i===ui.filter,locked=s.found.length<film.need
    const x=28+w*i
    const name=locked?film.need+'장 해금':film.name
    const change=()=>{ui.filter=i}
    if(locked){
      slab(c,x,cy-6,w-8,48,'#281f40',5)
      tight(c,name,x+(w-8)/2,cy+18,w-16,16,'#bcadcf','center')
    }else button(c,add,x,cy-6,w-8,48,name,change,active?gold:'#57406c',active?ink:cream,17)
  }
}

function finder(c,W,H,add,ui,box,lab,s,game){
  const {frame}=ui
  const x=W*box.x,y=H*box.y,w=W*box.w,h=H*box.h
  const indoor=!!game.life.room
  const portrait=W/H<.91
  const available=frame?.id!=null
  const site=frame?.site
  const ready=available&&inSeason(site,s.clock,s.rain)
  const tint=available?ready?gold:mint:cream
  const pad=Math.max(19,Math.min(W*.042,48))
  const raw=(ui.filter||indoor)?lab.expose(box):null
  paint(c,ink,0,0,W,y)
  paint(c,ink,0,y+h,W,H-y-h)
  for(const u of [0,x+w])paint(c,'#180f2ee6',u,y,x,h)
  if(raw){
    c.imageSmoothingEnabled=false
    c.drawImage(raw,x,y,w,h)
  }
  const top=Math.min(y*.48,58)
  const keyHeight=game.life.settings.touch?54:43
  const head=portrait?94:129
  button(c,add,pad,top-keyHeight/2,head,keyHeight,'◀ 수첩',ui.album,coffee,cream,18)
  button(c,add,W-pad-head,top-keyHeight/2,head,keyHeight,'닫기',ui.close,coffee,cream,18)
  const display=available?site.name+(ready?'   ★  금박':'   ·   도장'):site&&distance(game.p,site.target)<site.reach*1.2?site.name+'  ·  '+frame.status:'자유 촬영'
  tight(c,display,W*.5,top-8,W-2*(pad+head)-22,portrait?20:25,tint,'center',950)
  const note=available?weatherNames[site.weather]+' 보너스':indoor?'실내 사진은 최근 한 장 보관':site?site.name+'까지  '+Math.round(distance(game.p,site))+'m':''
  tight(c,note,W*.5,top+20,W-2*(pad+head)-22,portrait?15:17,'#cfbadf','center',750)
  if(y>215)instruments(c,W,H,add,ui,s,y,indoor)
  for(const i of [-1,1])for(const j of [-1,1]){
    const u=W*.5+i*(w*.5-8),v=H*.5+j*(h*.5-8)
    paint(c,tint,u,v,-i*38,-j*4)
    paint(c,tint,u,v,-i*4,-j*38)
  }
  for(const t of [1/3,2/3]){
    paint(c,'#fff4da42',x+t*w,y+10,1,h-20)
    paint(c,'#fff4da42',x+10,y+t*h,w-20,1)
  }
  if(frame?.visible){
    const u=W*.5+w*.5*frame.u,v=H*.5-h*.5*frame.v
    for(const i of [-1,1])for(const j of [-1,1]){
      paint(c,tint,u+i*38,v+j*29,-i*14,-j*3)
      paint(c,tint,u+i*38,v+j*29,-i*3,-j*13)
    }
  }
  const lens=ui.zoom.toFixed(1)+'X'
  paint(c,'#180f2ebc',x+20,y+21,116,29)
  print(c,shortTime(s.clock),x+32,y+28,1.9,tint)
  disk(c,x+119,y+35,5,s.rain?'#65cfff':magenta)
  paint(c,'#180f2ebc',x+w-107,y+21,85,29)
  print(c,lens,x+w-64,y+28,2,tint,'center')
  const cy=H-Math.min(y*.58,59)
  const radius=clamp(y*.34,25,36)
  disk(c,W*.5,cy,radius+5,cream)
  disk(c,W*.5,cy,radius+2,ink)
  disk(c,W*.5,cy,radius-3,available?mint:magenta)
  label(c,'찰칵',W*.5,cy,17,available?ink:cream,'center',950)
  add(W*.5-radius-9,cy-radius-9,radius*2+18,radius*2+18,ui.shoot)
  const step=Math.min((W*.5-radius-27-pad)/2,172),cw=step-9
  const key=(i,text,run,bg='#493767')=>{
    const left=i<0?W*.5-radius-17+i*step:W*.5+radius+26+(i-1)*step
    button(c,add,left,cy-keyHeight/2,cw,keyHeight,text,run,bg,cream,portrait?17:19)
  }
  key(-2,stocks[ui.filter].name,ui.filterStep,'#9c3760')
  key(-1,indoor?'가운데':'자동 조준',ui.compose)
  key(1,'−  축소',()=>ui.zoomBy(1/1.25))
  key(2,'+  확대',()=>ui.zoomBy(1.25))
  if(!indoor)button(c,add,x+w-120,y+h-59,103,37,ui.tripod?'1인칭':'리오 포함',ui.changeLens,'#180f2edf',cream,16)
  const guide=game.life.settings.touch?'드래그로 조준  ·  두 손가락으로 확대':'WASD 조준    Z X 줌    H 정렬    F 필름    V 시점    E 촬영'
  const max=Math.min(w-160,portrait?398:568)
  slab(c,x+19,y+h-52,max,30,'#180f2ed8',4)
  tight(c,guide,x+30,y+h-37,max-21,16,cream)
}

function gestures(canvas,ui){
  const touches=new Map()
  let span=0
  const gap=()=>{
    const [a,b]=touches.values()
    return Math.hypot(a.x-b.x,a.y-b.y)
  }
  const stop=e=>{e.preventDefault();e.stopImmediatePropagation()}
  canvas.addEventListener('wheel',e=>{
    if(!ui.active)return
    stop(e)
    if(ui.shooting)ui.zoomBy(Math.exp(clamp(-e.deltaY*.0019,-.3,.3)))
    else if(ui.mode!=='review')ui.move(Math.sign(e.deltaY))
  },{capture:true,passive:false})
  canvas.addEventListener('pointerdown',e=>{
    if(!ui.shooting)return
    const u=e.clientX/canvas.clientWidth,v=e.clientY/canvas.clientHeight
    const box=aperture(canvas.clientWidth/canvas.clientHeight)
    if(v<box.y||v>box.y+box.h||v>box.y+box.h-.115&&u>.70)return
    stop(e)
    canvas.setPointerCapture(e.pointerId)
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(touches.size===2)span=gap()
  },true)
  canvas.addEventListener('pointermove',e=>{
    const past=touches.get(e.pointerId)
    if(!past||!ui.shooting)return
    stop(e)
    if(touches.size===1){
      const k=1.61/(canvas.clientHeight*ui.zoom)
      ui.turn((past.x-e.clientX)*k,(e.clientY-past.y)*k)
    }
    past.x=e.clientX;past.y=e.clientY
    if(touches.size===2){
      const d=gap()
      if(span>1&&d>1)ui.zoomBy(d/span)
      span=d
    }
  },true)
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>touches.delete(e.pointerId),true)
}

export function createPostcardUI({game,camera,renderer,canvas}){
  const ui=game.life.postcards,s=game.career.save
  const pose=lens(game,camera,ui)
  const processor=lab(game,renderer,ui)
  const box=()=>aperture(camera.aspect)
  const shutter={position:camera.position.clone(),rotation:camera.rotation.clone(),fov:camera.fov}
  Object.assign(ui,souvenirs(ui,s))
  gestures(canvas,ui)
  ui.draw=(c,W,H,add)=>{
    ui.time=game.life.uiTime
    if(ui.shooting)finder(c,W,H,add,ui,box(),processor,s,game)
    else drawBook(c,W,H,add,ui,s,game.p)
    if(ui.errorUntil>ui.time){
      const w=Math.min(W-42,516)
      slab(c,W*.5-w*.5,18,w,54,ink,4)
      tight(c,ui.error,W*.5,45,w-36,20,gold,'center')
    }
  }
  return {
    arrange(angle,input){
      // Keep the framing of the shutter while the print is under review.
      // The saved photograph itself never changes when switching eras.
      if(ui.active&&ui.mode==='review'){
        camera.position.copy(shutter.position)
        camera.rotation.copy(shutter.rotation)
        camera.fov=shutter.fov
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        return ui.yaw
      }
      return ui.shooting?pose(angle,input,box()):angle
    },
    snap(){
      if(!ui.shooting)return
      if(game.life.room)pose(0,{},box())
      if(ui.pending){
        shutter.position.copy(camera.position)
        shutter.rotation.copy(camera.rotation)
        shutter.fov=camera.fov
        processor.develop(box())
      }
    }
  }
}
