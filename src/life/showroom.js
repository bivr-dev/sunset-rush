import {releaseOnLoss} from '../graphics-recovery.js'
import * as T from 'three'
import {interiors} from '../modern/inside/index.js'
import {makeCar} from '../cars.js'
import {createFigure} from '../people.js'
import {launchModel,bikeModel} from '../marine/machines.js'
import {kitFor} from '../tuning.js'
import {fleet} from '../driving.js'
import {weapons} from '../action/weapons.js'
import {letters,label,cream,ink,mint,magenta,gold} from '../letter.js'
import {surface,paint,polygon} from '../art.js'
import {glyph,slab,tight,blue,trim} from './pixels.js'

const w=252,h=162
const rgb=v=>'#'+v.toString(16).padStart(6,'0')
// A cached thumbnail belongs to the active renderer and street vehicle finish.
export function showroom(renderer){
  const cache=new Map()
  let target
  releaseOnLoss(renderer,()=>target?.dispose())
  function thumbnail(item){
    if(item.skin==null&&!item.vehicle)return null
    const kind=item.vehicle,person=item.skin!=null
    const art=interiors(renderer),modern=art?.settings.modern
    const id=(modern?'modern-':'retro-')+(person?'wear-'+item.skin:kind+'-'+item.color+'-'+kitFor(item).id+(item.stats?'-rear':''))
    if(cache.has(id))return cache.get(id)
    const scene=new T.Scene()
    const span=person?3.52:kind==='bike'?3.78:kind==='boat'?7.2:6.28
    const area=span/2
    const cam=new T.OrthographicCamera(-area,area,area*h/w,-area*h/w,.1,40)
    const resources=[]
    if(person){
      for(const side of [-1,1]){
        const hero=createFigure(scene,item.skin)
        hero.update({x:side*.66,y:0,z:0,yaw:side>0?.31:Math.PI-.31},.3)
        resources.push(hero)
      }
      cam.position.set(0,1.65,8)
      cam.lookAt(0,.98,0)
    }else{
      if(modern){
        const display=art.display(kind,item.color,{kit:kitFor(item).id})
        scene.add(display)
        resources.push({dispose:()=>display.userData.dispose?.()})
      }else if(kind==='bike'||kind==='boat'){
        const root=new T.Group()
        const rig=kind==='boat'?launchModel(root,item.color,false):bikeModel(root,item.color)
        scene.add(root);rig.tick(.01,{speed:0,steer:.17,brake:false});resources.push(rig)
      }else{
        const car=makeCar(kind,item.color,item.kit)
        scene.add(car.root)
        car.pose(0,-.34,false,.32,kind==='patrol')
      }
      const level=kind==='van'?.98:kind==='boat'?.54:kind==='bike'?.62:.69
      cam.position.set(kind==='bike'?9:7,level+(kind==='bike'?2:3.16),kind==='bike'?-4.2:item.stats?5.65:-5.65)
      cam.lookAt(0,level,0)
    }
    const width=modern?2*w:w,height=modern?2*h:h
    target??=new T.WebGLRenderTarget(width,height,{colorSpace:T.SRGBColorSpace})
    target.setSize(width,height)
    const last=renderer.getRenderTarget(),bg=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
    const bytes=new Uint8Array(width*height*4)
    let restore
    try{
      if(modern){
        scene.environment=art.scene.environment
        scene.environmentIntensity=.369
        const sun=new T.DirectionalLight(0xffdfb3,2.644)
        sun.position.set(2.34,4.155,-3.42)
        const edge=new T.DirectionalLight(0xbad9ff,1.956)
        edge.position.set(-4.2,1.72,3.337)
        scene.add(new T.HemisphereLight(0xfff8ef,0xb5988e,1.731),sun,edge)
        if(person)restore=art.dress(scene,cam,false)
      }
      renderer.setRenderTarget(target)
      renderer.setClearColor(0x000000,0)
      renderer.render(scene,cam)
      renderer.readRenderTargetPixels(target,0,0,width,height,bytes)
    }finally{
      restore?.()
      renderer.setRenderTarget(last);renderer.setClearColor(bg,alpha)
      for(const entry of resources)entry.dispose()
    }
    const ctx=surface(width,height)
    const pic=ctx.createImageData(width,height)
    for(let y=0;y<height;y++)pic.data.set(bytes.subarray(y*width*4,(y+1)*width*4),(height-y-1)*width*4)
    ctx.putImageData(pic,0,0)
    if(cache.size>=40)cache.delete(cache.keys().next().value)
    cache.set(id,ctx.canvas)
    return ctx.canvas
  }
  return (c,p,it,x,y,compactWidth=0)=>{
    const vehicle=it.vehicle,skin=it.skin,weap=p.type==='arms'&&weapons.find(w=>w.id===it.gun)
    const image=thumbnail(it)
    const tint=it.color?rgb(it.color):p.type==='arms'?gold:mint
    const title=p.type==='arms'?'HARBOR':p.type==='wardrobe'?'REEF':it.stats?'INDIGO':vehicle?'AUTO BEL':'INDIGO'
    const more=!!(vehicle||weap),top=y-(more?205:170)
    const ay=top+55
    if(compactWidth){
      slab(c,x,y,compactWidth,158,'#34234c',5)
      // Stack the same model and values above the list on a narrow screen.
      c.save()
      c.translate(x+116,y+5)
      c.scale(.78,.78)
      c.translate(-x,-ay)
    }else{
      trim(c,x-158,top,316,more?410:340,mint)
      letters(c,title,x-133,top+24,2.45,mint,{slant:.16})
      letters(c,String(p.selected+1).padStart(2,'0'),x+134,top+23,2.66,cream,{slant:.13,align:'right'})
    }
    const bg=c.createLinearGradient(0,ay,0,ay+190)
    bg.addColorStop(0,'#251638');bg.addColorStop(.64,'#673365');bg.addColorStop(.641,'#352049');bg.addColorStop(1,'#2c244c')
    paint(c,bg,x-136,ay,272,190)
    c.save()
    c.beginPath();c.rect(x-136,ay,272,190);c.clip()
    for(let j=0;j<7;j++){
      paint(c,'#704076',x-136,ay+122+2.21*j*j,272,1.2)
      for(const side of [-1,1])polygon(c,'#724573',[[x+side*j*27,ay+122],[x+side*j*52,ay+190],[x+side*j*52+1.5,ay+190],[x+side*j*27+1.2,ay+122]])
    }
    for(let j=0;j<4;j++)paint(c,tint,x-136,ay+11+j*8,64-j*9,3)
    if(skin!=null)for(const side of [-1,1]){
      c.fillStyle='#160d28bc';c.beginPath();c.ellipse(x+side*51,ay+171,33,6,0,0,Math.PI*2);c.fill()
    }
    if(image){c.imageSmoothingEnabled=!!interiors(renderer)?.settings.modern;c.drawImage(image,x-136,ay+8,272,175)}
    else glyph(c,weap?.id||it.icon||'gear',x,ay+94,140,cream,tint,blue,true)
    c.restore()
    if(compactWidth)c.restore()
    const mid=compactWidth?x+112+compactWidth*.5:x
    const nameY=compactWidth?y+(more?29:56):top+276
    tight(c,it.name,mid,nameY,265,compactWidth?26:24,cream,'center',930)
    tight(c,it.right||'선택하기',mid,nameY+(compactWidth?37:32),259,compactWidth?21:18,gold,'center',850)
    if(!more)return
    const model=fleet[vehicle]
    const kit=kitFor(it),power=1+(it.tune||0)*.086
    const stats=it.stats|| (weap?[['사거리',weap.range/88,weap.range+'m'],['장전',1-weap.reload/3,weap.reload+'초']]:
      [['최고 속도',model.vmax*power*kit.vmax/48,Math.round(model.vmax*power*kit.vmax*3.6)+' km/h'],['가속력',model.pull*power*kit.pull/16,Math.round(model.pull*power*kit.pull/16*100)+'%']])
    for(let i=0;i<stats.length;i++){
      const [name,value,v]=stats[i],py=compactWidth?y+101+31*i:top+344+28*i
      tight(c,name,mid-133,py,69,compactWidth?17:15,cream,'left',750)
      for(let j=0;j<10;j++)paint(c,j<Math.round(value*10)?i?magenta:mint:'#493554',mid-60+j*11,py-5,9,10)
      tight(c,v,mid+135,py,79,compactWidth?18:16,cream,'right',800)
    }
  }
}
