import {paint,surface} from '../art.js'
import {ink,cream,magenta,mint,label,gold} from '../letter.js'
import {clamp} from '../world.js'
import {sights,freeSlot,maxJPEG} from './state.js'
import {paper,stamp,print} from './stamps.js'
import {tight} from '../life/pixels.js'

const two=n=>String(n).padStart(2,'0')
export const shortTime=minutes=>two(Math.floor(minutes/60))+':'+two(Math.floor(minutes%60))

export function crop(ctx,image,x,y,w,h,fit=false){
  const a=image.width/image.height,b=w/h
  if(fit){
    const scale=Math.min(w/image.width,h/image.height)
    const u=image.width*scale,v=image.height*scale
    ctx.drawImage(image,x+(w-u)/2,y+(h-v)/2,u,v)
  }else if(a>b){
    const u=image.height*b
    ctx.drawImage(image,(image.width-u)/2,0,u,image.height,x,y,w,h)
  }else{
    const v=image.width/b
    ctx.drawImage(image,0,(image.height-v)/2,image.width,v,x,y,w,h)
  }
}

function grade(c,w,h,filter){
  if(!filter)return
  c.save()
  if(filter===2){
    c.globalCompositeOperation='saturation'
    paint(c,'#828282',0,0,w,h)
  }
  c.globalCompositeOperation='multiply'
  paint(c,['','#ffd9bb','#dfe2ed','#fface8'][filter],0,0,w,h)
  c.globalCompositeOperation='screen'
  paint(c,['','#37111f','#061123','#0f356d'][filter],0,0,w,h)
  if(filter===3){
    c.globalCompositeOperation='source-over'
    for(let j=0;j<h;j+=4)paint(c,'#21123832',0,j,w,1)
  }
  c.restore()
}

export function lab(game,renderer,ui){
  const s=game.career.save
  const c=surface(1,1),image=c.canvas
  function expose(box){
    const src=renderer.domElement
    const k=game.life.room?1/ui.zoom:1
    const sw=box.w*src.width*k,sh=box.h*src.height*k
    const sx=(src.width-sw)*.5*(game.life.room?1+clamp(ui.yaw,-1,1):1)
    const sy=(src.height-sh)*.5*(game.life.room?1-clamp(ui.pitch,-1,1):1)
    const scale=Math.min(1,704/Math.max(sw,sh))
    const w=Math.round(sw*scale),h=Math.round(sh*scale)
    if(image.width!==w||image.height!==h){
      image.width=w
      image.height=h
      c.imageSmoothingEnabled=false
    }
    c.drawImage(src,sx,sy,sw,sh,0,0,w,h)
    grade(c,w,h,ui.filter)
    return image
  }
  function develop(box){
    let canvas=expose(box)
    const slot=ui.frame?.id??freeSlot
    const available=934000-JSON.stringify(s).length+(s.postcards[slot]?.image.length||0)
    const limit=Math.min(maxJPEG,available)
    if(limit<3800)return ui.fail('저장 공간 부족 · 다시 촬영하세요')
    for(const q of [.92,.82,.71,.57,.41,.34]){
      const jpeg=canvas.toDataURL('image/jpeg',q)
      if(jpeg.length<=limit){
        ui.review(jpeg)
        if(ui.draft)ui.recent={card:ui.draft,canvas}
        return
      }
      if(q<=.71){
        const smaller=surface(Math.round(canvas.width*.793),Math.round(canvas.height*.793))
        smaller.drawImage(canvas,0,0,smaller.canvas.width,smaller.canvas.height)
        canvas=smaller.canvas
      }
    }
    ui.fail('사진이 너무 큽니다. 다른 구도를 선택하세요')
  }
  return {develop,expose}
}

function saveURL(url,name){
  const link=document.createElement('a')
  link.download=name
  link.href=url
  document.body.appendChild(link)
  link.click()
  link.remove()
}

export function editor(ui){
  const frame=document.createElement('form')
  frame.style.cssText='position:fixed;inset:0;background:#130e2bba;display:grid;place-items:center;z-index:30;touch-action:manipulation'
  const sheet=document.createElement('div')
  sheet.style.cssText='width:min(510px,94vw);padding:22px;background:#282043;border:3px solid #fff5d6;box-shadow:5px 6px 0 #fe4f79'
  const heading=document.createElement('label')
  heading.textContent='엽서에 한 줄 남기기'
  heading.style.cssText='font-size:20px;font-weight:900;color:#ffdf6e'
  const input=document.createElement('input')
  input.value=ui.card.caption
  input.type='text'
  input.maxLength=46
  input.placeholder='오늘의 포트 애저'
  input.style.cssText='display:block;width:100%;font:700 18px/1.45 system-ui;margin:14px 0;padding:12px;border:0;outline-color:#51f6d3;background:#fff0cc;color:#241235;user-select:text;-webkit-user-select:text'
  heading.appendChild(input)
  sheet.appendChild(heading)
  const cancel=()=>{frame.remove();ui.editing=false}
  const button=(name,type,color)=>{
    const node=document.createElement('button')
    node.type=type
    node.textContent=name
    node.style.cssText='font-size:17px;font-weight:900;border:0;padding:10px 24px;margin-right:8px;background:'+color+';color:#241235'
    sheet.appendChild(node)
    return node
  }
  button('적용','submit',mint)
  button('취소','button',cream).onclick=cancel
  frame.appendChild(sheet)
  frame.onsubmit=e=>{e.preventDefault();ui.caption(input.value);cancel()}
  frame.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===frame)cancel()})
  frame.addEventListener('keydown',e=>{
    e.stopPropagation()
    if(e.key==='Escape'&&!e.isComposing)cancel()
  })
  frame.addEventListener('keyup',e=>e.stopPropagation())
  ui.editing=true
  document.body.appendChild(frame)
  input.focus()
  input.select()
}

function memento(c,card,site,image,x,y,w,h,shiny){
  const name=site?.name||'자유 촬영'
  paint(c,ink,x+7,y+9,w,h)
  paint(c,paper,x,y,w,h)
  paint(c,ink,x+15,y+15,w-30,h-122)
  c.imageSmoothingEnabled=false
  crop(c,image,x+15,y+15,w-30,h-122,true)
  tight(c,name,x+19,y+h-74,w*.46,24,ink,'left',950)
  tight(c,'1996    /    '+card.day+'일    '+shortTime(card.clock),x+w-19,y+h-74,w*.46,21,'#7d4d69','right')
  tight(c,card.caption,x+19,y+h-35,w-38,22,ink)
  if(site)stamp(c,x+w-52,y+52,35,site,shiny)
}

export function souvenirs(ui,s){
  const pictures=new WeakMap()
  function photo(card){
    if(!card)return
    if(!pictures.has(card)){
      const pic=new Image()
      pic.src=card.image
      pictures.set(card,pic)
    }
    const pic=pictures.get(card)
    if(pic.complete&&pic.naturalWidth>0){
      if(card===ui.recent?.card)ui.recent=null
      return pic
    }
    return card===ui.recent?.card?ui.recent.canvas:null
  }
  function download(){
    if(ui.card)saveURL(ui.card.image,'AZURE-96-'+two(ui.selected+1)+'.jpg')
  }
  function postcard(){
    const image=photo(ui.card)
    if(!image)return ui.fail('사진을 불러오는 중입니다')
    const w=Math.round(image.width/image.height*748)+32
    const c=surface(w+68,1010)
    paint(c,ink,0,0,w+68,1010)
    print(c,'PORT AZURE   /   1996',34,31,3.4,mint)
    paint(c,magenta,34,65,w,7)
    memento(c,ui.card,ui.site,image,34,92,w,875,ui.gold)
    saveURL(c.canvas.toDataURL('image/png'),'AZURE-96-CARD-'+two(ui.selected+1)+'.png')
  }
  function poster(){
    if(!ui.complete)return
    const prints=sights.map(o=>photo(s.postcards[o.id]))
    if(prints.some(p=>!p))return ui.fail('사진을 불러오는 중입니다')
    const c=surface(2340,1112)
    const g=c.createLinearGradient(0,0,2340,1112)
    g.addColorStop(0,'#241c44');g.addColorStop(1,'#932563')
    paint(c,g,0,0,2340,1112)
    print(c,'PORT AZURE   /   1996',64,49,7,gold)
    label(c,'리오의 여름  ·  관광 사진 수첩',2268,73,44,cream,'right',950)
    for(let k=0;k<10;k++)memento(c,s.postcards[k],sights[k],prints[k],66+445*(k%5),
      157+432*Math.floor(k/5),422,406,s.photoGold.includes(k))
    print(c,'AZURE FM   /   10 SOUVENIRS',67,1047,3.2,mint)
    label(c,'금박 도장    '+s.photoGold.length+' / 10',2268,1056,29,gold,'right',900)
    saveURL(c.canvas.toDataURL('image/png'),'AZURE-96-SUMMER.png')
  }
  return {photo,download,postcard,poster,edit:()=>{if(!ui.editing&&ui.card)editor(ui)}}
}
