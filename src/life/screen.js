import {copy as deckType,plate as deckPlate,aqua as cyan} from '../modern/dash/draw.js'
import {ink,cream,mint,magenta,gold,label,letters} from '../letter.js'
import {paint,polygon} from '../art.js'
import {clamp,distance} from '../world.js'
import {neighborPortrait} from '../people/neighbor-portrait.js'
import {portrait} from '../people/portraits.js'
import {passport} from './passport.js'
import {newspaper} from './newspaper.js'
import {cityMap,mapInteractions} from './map.js'
import {signoffFrame} from '../signoff.js'
import {glyph,panelDark,violet,ash,blue,slab,trim,keyBox,wrap,tight,stripes,vinyl} from './pixels.js'
import {cash,clockText,homes} from './state.js'
import logoSVG from '../mark.svg'
const logo=new Image()
logo.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(logoSVG)
const azure=new Image()
const enamel=logoSVG.replace('#fffde7','#ffffff').replace('#fff699','#f3fcff')
  .replace('#ffda4b','#a3f8ff').replace('#ffb034','#46cce8').replace('#ff7240','#419cd5')
  .replace('#fff7c2','#e2faff').replace('#c83568','#046d90').replace('#1f1537','#031d39')
  .replace('#211538','#050b22').replace('#72ffee','#ff4675')
azure.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(enamel)
const hex=n=>'#'+n.toString(16).padStart(6,'0')
function purchaseLabel(item){
  const price=item.right?.startsWith('$')?item.right:''
  if(price){
    const action=item.skin!=null?'구입 · 착용':item.stats?'구입 · 장착':
      item.vehicle&&!item.icon?'도색':item.icon==='car'?'구입 확인':'구입'
    return price+'   '+action
  }
  if(item.skin!=null)return item.name+'  착용'
  if(item.stats)return item.right==='장착 중'?'정비소로':'무료 교체'
  if(item.icon==='car'){
    if(item.right==='도장 보상')return '무료 인수'
    if(item.right?.startsWith('도장'))return '주민 수첩 열기'
    if(item.right?.startsWith('카세트'))return '해금 조건'
    return item.right?.startsWith('복구')?item.right:'차량 출고'
  }
  if(item.vehicle)return item.right==='무료'?'무료 도색':'현재 색상 유지'
  return item.name+'  선택'
}
const headers={archive:'SAVE FILE',paper:'AZURE TIMES',shop:'MARKET',confirm:'CONFIRM',bank:'AZURE BANK',wardrobe:'WARDROBE',options:'SETTINGS',pause:'PAUSED',help:'CONTROLS',garage:'MOTOR CLUB',jobs:'SIDE A',story:'SIDE B',arms:'HARBOR',contacts:'CONTACTS',list:'PORT AZURE',records:'RECORDS',radio:'FM STEREO'}
const tones=[mint,magenta,gold,blue,'#bf94ff','#ff905c',mint,gold,magenta,blue,'#bb9af7','#f382b7','#cba0ff',mint,'#ff886d','#e6aaff',gold,cream]
export function createScreen(game,hud,unlock,preview){
  const {life}=game,s=game.career.save,c=hud.c,canvas=c.canvas
  let W=0,H=0,S=1,buttons=[],press=null,t=0
  window.addEventListener('blur',()=>{press=null})
  const add=(x,y,w,h,run,i=-1,row=null)=>buttons.push({x,y,w,h,run,i,row})
  const choose=i=>()=>life.panels.choose(i)
  mapInteractions(canvas,game,hud)
  function hit(e){
    const x=e.clientX/S,y=e.clientY/S
    for(let i=buttons.length-1;i>=0;i--){
      const b=buttons[i]
      if(x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)return b
    }
  }
  canvas.addEventListener('pointermove',e=>{
    if(life.activity?.type==='range')life.range.drag(e.clientX/S,e.clientY/S,W,H,e.pointerId,e.buttons)
    if(life.activity?.type==='hockey')life.hockey.drag(e.clientX/S,e.clientY/S,W,H,e.pointerId)
    if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>11)press.drag=true
    const b=hit(e)
    if(b?.i>=0&&life.panel&&e.pointerType==='mouse')life.panel.selected=b.i
    canvas.style.cursor=b?'pointer':'default'
  })
  canvas.addEventListener('pointerdown',e=>{
    if(!life.panel&&!life.activity)return
    e.preventDefault()
    unlock()
    const b=hit(e)
    if(press&&press.panel===life.panel)return
    if(b?.row&&e.pointerType!=='mouse'){
      // Wait for release. A swipe across a shop or bank must not spend money.
      press={id:e.pointerId,x:e.clientX,y:e.clientY,panel:life.panel,b,drag:false}
      canvas.setPointerCapture(e.pointerId)
      return
    }
    if(b){buttons=[];b.run(e)}
    else if(life.activity){
      canvas.setPointerCapture(e.pointerId)
      life.activityDriver.pointer(e.clientX/S,e.clientY/S,W,H,true,e.pointerId,e.button,e.pointerType)
    }
  })
  for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,e=>{
    life.activityDriver?.release?.(e.pointerId,e.buttons,e.type)
    if(press?.id!==e.pointerId)return
    const {x,y,panel,b,drag}=press
    press=null
    if(key!=='pointerup'||panel!==life.panel)return
    const dx=e.clientX-x,dy=e.clientY-y
    if(Math.abs(dy)>26&&Math.abs(dy)>Math.abs(dx)){
      b.row.turn?.(dy<0?1:-1)
    }else if(!drag&&Math.hypot(dx,dy)<=11&&hit(e)?.i===b.i){
      buttons=[]
      if(b.row.preview)panel.selected=b.i
      else b.run(e)
    }
  })
  canvas.addEventListener('contextmenu',e=>{if(life.activity)e.preventDefault()})
  canvas.addEventListener('wheel',e=>{
    if(!life.panel)return
    e.preventDefault()
    life.panels.move(Math.sign(e.deltaY))
  },{passive:false})
  function title(p){
    const future=life.settings.modern
    const landscape=W/H>=1.16
    c.imageSmoothingEnabled=future
    if(!future){
      const frame=signoffFrame(t)
      const scale=landscape?Math.max(W/frame.width,H/frame.height):H*.63/frame.height
      const w=frame.width*scale,h=frame.height*scale
      paint(c,ink,0,0,W,H)
      c.drawImage(frame,landscape?(W-w)*.95:W/2-w*.7,landscape?(H-h)*.5:0,w,h)
    }
    const bg=landscape?c.createLinearGradient(0,0,W*.64,0):c.createLinearGradient(0,H*.43,0,H*.7)
    bg.addColorStop(0,landscape?future?'#030819f7':'#110d2df7':'#110d2d00')
    bg.addColorStop(.52,landscape?future?'#03122abe':'#1b1039bd':'#110c2cdc')
    bg.addColorStop(1,landscape?'#1b103900':future?'#061326':'#140c28')
    paint(c,bg,0,0,W,H)
    const k=landscape?Math.min(W/1260,H/770,1.35):Math.min(W/552,H/1060)
    const x=landscape?W*.072:(W-422*k)*.5,y=landscape?H*.5-311*k:H*.56-34*k
    c.save()
    c.translate(x,y);c.scale(k,k)
    const top=landscape?18:-245
    if(!landscape){
      c.save();c.translate(0,-H*.43/k+200);c.scale(.73,.73)
    }
    const wordmark=future?azure:logo
    if(wordmark.complete&&wordmark.naturalWidth)c.drawImage(wordmark,-17,top,484,237)
    const lineY=top+259
    paint(c,magenta,0,lineY-3,72,5)
    paint(c,mint,355,lineY-3,75,5)
    label(c,'잃 어 버 린   주 파 수',214,lineY,24,cream,'center',950,5)
    if(!landscape)c.restore()
    const base=landscape?336:36
    const n=p.items.length,spacing=n>5?47:n===5?52:n===4?55:62
    for(let i=0;i<n;i++){
      const item=p.items[i],on=p.selected===i,by=base+i*spacing
      if(on){
        polygon(c,magenta,[[-8,by+5],[420,by+5],[400,by+51],[-19,by+51]])
        polygon(c,future?cyan:gold,[[-3,by],[427,by],[407,by+44],[-15,by+44]])
        const bounce=Math.round(Math.sin(t*6)*3)
        polygon(c,ink,[[12+bounce,by+10],[12+bounce,by+34],[28+bounce,by+22]])
        stripes(c,348,by+10,24)
      }
      label(c,item.name,44,by+23,on?26:24,on?ink:item.run===life.settings.coastEntry?mint:cream,'left',950,on?0:6)
      if(item.run===life.settings.coastEntry&&life.settings.coastEntry){
        c.save()
        deckPlate(c,229,by+5,161,34,on?'#180f2e':'#051425e8',on?'#180f2e':'#51f6d393',7)
        deckType(c,'1996',265,by+23,20,gold,'center',760)
        label(c,'⇄',310,by+21,20,cream,'center',850)
        deckType(c,'2096',355,by+23,20,cyan,'center',760)
        c.restore()
      }else if(on&&item.right)tight(c,item.right,325,by+23,146,15,ink,'right',800)
      add(x-10*k,y+by*k,430*k,(spacing-3)*k,choose(i),i)
    }
    const bottom=base+spacing*n+25
    if(life.settings.touch)label(c,'메뉴를 눌러 시작하세요',46,bottom,19,mint,'left',870,4)
    else{
      keyBox(c,'ENTER',0,bottom,cream,14)
    label(c,'선택',76,bottom,17,cream,'left',800,3)
    keyBox(c,'↑ ↓',153,bottom,cream,14)
      label(c,'이동',214,bottom,17,cream,'left',800,3)
    }
    c.restore()
  }
  function back(x,y){
    slab(c,x-24,y-19,48,38,'#4f3864',4)
    label(c,'×',x,y-1,26,cream,'center',900)
    add(x-30,y-27,60,54,life.panels.back)
  }
  function phone(p){
    paint(c,'#130b285c',0,0,W,H)
    const tall=W<800&&H>875
    const w=Math.min(tall?512:415,W-35),h=Math.min(tall?906:691,H-30)
    const x=W<800?(W-w)/2:W-w-72,y=(H-h)/2
    trim(c,x,y,w,h,mint)
    slab(c,x+10,y+10,w-20,h-20,'#433669',9)
    slab(c,x+16,y+12,w-32,h-25,'#27203f',8)
    for(let j=0;j<9;j++)paint(c,ink,x+w/2-31+j*7,y+21,5,6)
    paint(c,ink,x+25,y+40,w-50,h-103)
    const top=y+44,inner=w-58
    const grad=c.createLinearGradient(0,top,0,y+h)
    grad.addColorStop(0,'#352969');grad.addColorStop(.65,'#622858');grad.addColorStop(1,'#ff7c6d')
    paint(c,grad,x+29,top,inner,h-111)
    for(let i=0;i<22;i++){
      const j=(i*19%21)/22
      paint(c,'#180e3355',x+29+j*inner,y+h-67-(i*19%75)-39,inner/21+3,39+i*19%75)
    }
    for(let i=0;i<4;i++)paint(c,mint,x+44+i*6,top+22-i*4,4,i*4+4)
    letters(c,'AZURE',x+79,top+13,1.8,cream)
    letters(c,clockText(s.clock),x+w-86,top+13,1.92,cream,{align:'right'})
    paint(c,cream,x+w-73,top+14,24,13);paint(c,cream,x+w-49,top+17,3,7);paint(c,ink,x+w-71,top+16,20,9);paint(c,mint,x+w-70,top+17,16,7)
    const start=top+45,rh=(h-224)/Math.ceil(p.items.length/3),cw=(inner-16)/3
    p.items.forEach((v,i)=>{
      const px=x+37+(i%3)*cw,py=start+Math.floor(i/3)*rh,sel=p.selected===i
      if(sel){
        slab(c,px+4,py+4,cw-8,rh-8,gold,6)
        slab(c,px+7,py+7,cw-14,rh-14,ink,4)
      }
      const box=Math.round(Math.min(tall?78:54,rh*.5)),cx=px+cw*.5,cy=py+rh*.39
      slab(c,cx-box/2+1,cy-box/2+4,box,box,ink,6)
      slab(c,cx-box/2,cy-box/2,box,box,tones[i],5)
      glyph(c,v.icon,cx,cy,box*.64,ink,cream,tones[i])
      label(c,v.name,cx,py+rh*.78,tall?21:17,sel?gold:cream,'center',900,sel?0:3)
      add(px,py,cw,rh,choose(i),i)
    })
    tight(c,'현금 '+cash(s.balance)+'    예금 '+cash(s.bank),x+w/2,y+h-97,w-75,18,cream,'center',800,3)
    letters(c,'SR-96',x+37,y+h-42,2,ash,{slant:.14})
    slab(c,x+w/2-39,y+h-48,78,25,'#574571',5)
    slab(c,x+w/2-28,y+h-45,56,17,ink,3)
    label(c,'닫기',x+w-61,y+h-36,17,cream,'center',900)
    add(x+10,y+h-63,w-20,61,life.close)
    if(W>900){
      letters(c,'INBOX',74,H*.48-92,3.65,mint,{edge:4,slant:.15})
      label(c,'포트 애저 통신망',74,H*.48-32,32,cream,'left',950,7)
      const lines=life.story.chapter
      const msg=lines?lines[1]+'   ·   '+lines[3]:'리오   ·   다음 행선지를 정해 볼까?'
      const width=Math.min(W-w-240,450)
      slab(c,70,H*.48+7,width,124,'#190f32e8')
      wrap(c,msg,93,H*.48+40,width-46,20,cream,3)
    }
  }
  function talk(p){
    const w=Math.min(W-56,946),x=(W-w)/2
    const portraitOn=W>780
    const top=H-218-49*p.items.length
    const y=Math.max(16,top)
    paint(c,'#21123a2f',0,0,W,H)
    trim(c,x,y,w,177+49*p.items.length,magenta)
    const left=x+(portraitOn?187:28)
    if(portraitOn){
      slab(c,x+22,y+22,143,143,'#49366f')
      const face=p.title.includes('노바')?'nova':p.title.includes('수리')?'suri':p.title.includes('마라')?'mara':p.title.includes('이네스')?'ines':p.title.includes('블랙핀')?'boss':null
      if(face||p.person){
        c.imageSmoothingEnabled=false
        const frame=t%3<.12?'blink':t-p.at<3.8&&Math.sin(t*18)>.2?'talk':'idle'
        const image=p.person?neighborPortrait(p.person.skin,p.person.id,frame):portrait(face,frame)
        c.drawImage(image,x+23,y+23,140,140)
      }else{
        vinyl(c,x+94,y+86,t,53)
        letters(c,'96.4 FM',x+94,y+144,1.7,mint,{align:'center',edge:1})
      }
    }
    label(c,p.title,left,y+32,26,gold,'left',950)
    wrap(c,p.desc,left,y+72,x+w-left-32,20,cream,3)
    back(x+w-41,y+31)
    for(let i=0;i<p.items.length;i++){
      const item=p.items[i],sel=i===p.selected,bx=left,by=y+155+49*i
      slab(c,bx,by,x+w-bx-22,43,sel?mint:violet,4)
      tight(c,(sel?'▶   ':'     ')+item.name,bx+18,by+22,x+w-bx-56,19,sel?ink:cream,'left',900)
      add(bx,by,x+w-bx-22,45,choose(i),i)
    }
  }
  function list(p){
    const help=p.type==='help'
    const withPreview=['garage','wardrobe','arms'].includes(p.type)
    const touch=life.settings.touch&&!help
    // The garage also hosts the mechanic's navigation menu. Only defer actions
    // in catalogues, where the player needs to inspect the item before paying.
    const shop=touch&&withPreview&&(p.type!=='garage'||!!p.items[0]?.vehicle)
    const w=Math.min(W-38,help?760:610)
    const select=p.items[p.selected]
    const x=help||W<960?(W-w)/2:W-w-65
    const compact=shop&&x<=385
    const head=compact?293:124,foot=touch?126:84
    const maxH=H-46,line=help?52:touch?clamp(36/S,54,66):47
    const maxRows=touch?clamp(Math.floor((maxH-head-foot)/line),3,9):
      Math.max(3,Math.min(9,Math.floor((maxH-218)/47)))
    const total=p.items.length,pages=Math.max(1,Math.ceil(total/maxRows))
    // Balance short final pages. Keep the buttons at the same height between pages.
    const slots=touch?Math.ceil(total/pages):Math.min(total,maxRows)
    const h=Math.min(maxH,(touch?head+foot:225)+slots*line),y=(H-h)*.5
    const side=w,left=x
    paint(c,'#100a253f',0,0,W,H)
    trim(c,x,y,w,h,magenta)
    const bx=left+24,bw=side-48
    letters(c,headers[p.type]||'PORT AZURE',bx,y+22,1.84,mint,{slant:.13,bold:.26})
    tight(c,p.title,bx,y+63,bw-142,30,cream,'left',950)
    if(life.started&&!help)letters(c,'$'+s.balance,left+side-35,y+54,2.42,gold,{align:'right',slant:.1})
    back(left+side-44,y+27)
    const description=shop&&p.type==='arms'?'무기 버튼으로 교체  ·  장전 버튼으로 탄약 보충':
      shop&&p.items[0]?.vehicle&&!p.items[0].icon&&!p.items[0].stats?'색상을 미리 보고 도색 버튼을 누르세요.':p.desc
    tight(c,description,bx,y+102,bw,touch?19:18,'#d4c8df','left',700)
    if(compact)preview(c,p,select,bx,y+121,bw)
    const begin=y+head,end=Math.max(0,total-maxRows)
    const page=slots?Math.floor(p.selected/slots):0
    const offset=touch?page*slots:clamp(p.selected-Math.floor(maxRows/2),0,end)
    const shown=Math.min(slots,total-offset)
    const turn=pages>1?d=>life.panels.move(((page+d+pages)%pages)*slots-p.selected):null
    const rh=slots?Math.min(line,(h-head-foot)/slots):line
    for(let j=0;j<shown;j++){
      const i=j+offset,item=p.items[i],on=p.selected===i
      const py=begin+j*rh
      const fg=on?ink:cream,other=on?'#4b1d44':mint
      slab(c,bx,py,bw,rh-4,on?gold:j%2===0?'#382850':'#2c2145',3)
      if(on)paint(c,magenta,bx-3,py,6,rh-4)
      const yy=py+rh*.5-2
      let xp=bx+19
      if(item.icon&&item.icon!=='weapon'||item.color){
        if(item.color)slab(c,xp,yy-10,23,21,hex(item.color),3)
        else glyph(c,item.icon,xp+9,yy,22,fg,on?magenta:gold,on?gold:ink)
        xp+=34
      }else if(on&&!help){
        polygon(c,fg,[[xp,yy-7],[xp,yy+7],[xp+9,yy]])
        xp+=21
      }
      const ratio=help?.4:item.right?.length>9?.56:.65
      tight(c,item.name,xp,yy+1,(item.right?bw*ratio:bw-10)-(xp-bx),help?18:touch?22:20,fg,'left',on?950:800)
      tight(c,item.right,bx+bw-15,yy+1,bw*(1-ratio)-22,help?18:touch?20:17,other,'right',850)
      const inspect=shop&&(item.skin!=null||item.vehicle||item.gun||item.icon==='armor')
      add(bx,py,bw,rh,choose(i),i,touch?{turn,preview:inspect||p.type==='records'}:null)
    }
    if(!touch&&end>0){
      paint(c,'#524865',bx+bw+7,begin,4,rh*shown-4)
      paint(c,mint,bx+bw+7,begin+(rh*shown-36)*offset/end,4,31)
      add(bx+bw-10,begin,32,rh*shown,e=>life.panels.move(e.clientY/S>begin+rh*shown*.5?1:-1))
    }
    const fy=y+h-28
    if(help){
      label(c,'◀   이전',bx,fy-12,19,mint)
      label(c,(p.page+1)+'  /  '+p.total,left+side/2,fy-12,19,gold,'center')
      label(c,'다음   ▶',bx+bw,fy-12,19,mint,'right')
      add(bx,fy-32,bw/2,45,()=>p.step(-1));add(bx+bw/2,fy-32,bw/2,45,()=>p.step(1))
    }else if(touch){
      const hint=select?.hint||(shop?'목록을 눌러 미리 본 뒤 아래 버튼으로 선택하세요.':'')
      const bottom=y+h-76
      if(hint)wrap(c,hint,bx,bottom-35,bw,17.5,'#f1dded',2,680)
      else stripes(c,bx,bottom-36,13)
      const button=(x,w,name,run,accent=false)=>{
        slab(c,x,bottom+4,w,55,accent?'#158391':'#523960',5)
        slab(c,x,bottom,w,54,accent?mint:'#493860',5)
        tight(c,name,x+w/2,bottom+27,w-16,21,accent?ink:cream,'center',930)
        add(x,bottom-3,w,64,run)
      }
      const backW=shop?98:137
      if(turn){
        const size=shop?65:Math.min(125,(bw-backW-105)/2)
        button(bx,size,shop?'◀':'◀  이전',()=>turn(-1))
        label(c,(page+1)+' / '+pages,bx+size+38,bottom+27,18,gold,'center',900)
        button(bx+size+76,size,shop?'▶':'다음  ▶',()=>turn(1))
      }else if(!shop)label(c,(p.selected+1)+' / '+total,bx,bottom+27,18,ash)
      const right=bx+bw
      button(shop?bx+(turn?216:0):right-backW,backW,p.back?'뒤로':'닫기',life.panels.back)
      if(shop){
        const start=bx+(turn?216:0)+backW+10
        button(start,right-start,purchaseLabel(select),()=>{
          life.panels.choose(p.selected)
          // Buying a gun rebuilds the list as ammunition offers. Keep the same
          // row in view instead of silently switching to the first weapon.
          if(p.type==='arms'&&life.panel?.type==='arms'&&life.panel.items[p.selected])life.panel.selected=p.selected
        },true)
      }
    }else{
      if(select?.hint)wrap(c,select.hint,bx,begin+rh*shown+15,bw,16.5,'#f1dded',2,650)
      else stripes(c,bx,begin+rh*shown+13,13)
      label(c,(p.selected+1)+' / '+p.items.length,bx,fy,15,ash)
      label(c,'선택  Enter      뒤로  Esc',bx+bw,fy,16,ash,'right',750)
      add(bx+bw-122,fy-17,133,35,life.panels.back)
    }
    if(withPreview&&x>385)preview(c,p,select,x-192,H*.5)
  }
  const evidenceImage=new Image()
  if(s.film)evidenceImage.src=s.film
  function evidence(){
    const w=Math.min(W-74,Math.max(340,(H-196)*16/9),990),h=w*9/16
    const x=W/2-w/2,y=H/2-h/2
    paint(c,'#140c27ad',0,0,W,H)
    trim(c,x-16,y-59,w+32,h+126,mint)
    label(c,'블랙핀 · 철거 명단 원본',x+5,y-28,22,cream)
    back(x+w-18,y-28)
    if(life.filmCanvas)c.drawImage(life.filmCanvas,x,y,w,h)
    else if(evidenceImage.complete&&evidenceImage.naturalWidth)c.drawImage(evidenceImage,x,y,w,h)
    letters(c,'PORT INDIGO  /  12',x+6,y+h+23,2.05,mint,{slant:.13})
    label(c,'돌아가기',x+w-6,y+h+32,19,gold,'right')
    add(x,y,w,h+60,life.panels.back)
  }
  function draw(){
    const p=life.panel
    ;({width:W,height:H,scale:S}=hud.geometry)
    buttons=[];t=life.uiTime
    canvas.style.pointerEvents=p||life.activity?'auto':'none'
    if(!p&&!life.activity)return
    c.save()
    if(!life.started&&p.type!=='title'&&life.settings.modern)paint(c,'#080d21ac',0,0,W,H)
    else if(!life.started&&p.type!=='title'){
      c.imageSmoothingEnabled=false
      const scene=signoffFrame(t),k=Math.max(W/scene.width,H/scene.height)
      c.drawImage(scene,(W-scene.width*k)/2,(H-scene.height*k)/2,scene.width*k,scene.height*k)
      paint(c,'#190d2a95',0,0,W,H)
    }
    if(life.activity)life.activityDriver.draw(c,W,H)
    else if(p.type==='title')title(p)
    else if(p.type==='phone')phone(p)
    else if(p.type==='passport')passport(c,game,W,H,add)
    else if(p.type==='postcards')life.postcards.draw(c,W,H,add)
    else if(p.type==='paper')newspaper(c,game,W,H,add)
    else if(p.type==='map')cityMap(c,hud,game,W,H,add)
    else if(p.type==='talk')talk(p)
    else if(p.type==='evidence')evidence()
    else list(p)
    const msg=hud.state.message
    if(p&&p.type!=='title'&&p.type!=='postcards'&&msg&&t-msg.uiAt<2.05&&msg.uiAt>=p.at-.05){
      const top=H<700?H-36:38
      const w=Math.min(W-44,520)
      slab(c,W/2-w/2,top-24,w,47,ink)
      tight(c,msg.text,W/2,top,w-38,20,msg.tone==='alert'?magenta:mint,'center',900)
    }
    c.restore()
  }
  return {draw}
}
