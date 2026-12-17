import {paint,polygon} from '../art.js'
import {ink,cream,gold,magenta,mint,label} from '../letter.js'
import {slab,tight} from '../life/pixels.js'
import {distance} from '../world.js'
import {sights,freeSlot,weatherNames} from './state.js'
import {stocks} from './index.js'
import {stamp,print,paper,coffee,leaf,disk,illustration} from './stamps.js'
import {shortTime,crop} from './photo.js'

const burgundy='#a7275a',grey='#76566b',pale='#ffedcc',salmon='#e48674'
export function button(c,add,x,y,w,h,text,run,bg=ink,fg=cream,size=19){
  slab(c,x+1,y+4,w,h,'#180e2baa',5)
  slab(c,x,y,w,h,bg,5)
  tight(c,text,x+w*.5,y+h*.5,w-11,size,fg,'center',900)
  add(x,y-3,w,h+9,run)
}

function cover(c,x,y,w,h){
  const grad=c.createLinearGradient(x,y,x+w,y+h)
  grad.addColorStop(0,'#ff6356')
  grad.addColorStop(1,'#a62061')
  slab(c,x+6,y+7,w,h,ink)
  slab(c,x,y,w,h,grad,9)
  slab(c,x+11,y+8,w-18,h-19,burgundy,7)
  slab(c,x+17,y+10,w-27,h-24,paper,5)
  for(let j=45;j<h-24;j+=25)paint(c,'#cc959b54',x+21,y+j,w-36,1)
  paint(c,'#f59a84',x+52,y+10,2,h-24)
  for(let v=36;v<h-27;v+=44){
    disk(c,x+31,y+v,8,coffee)
    slab(c,x-7,y+v-5,43,12,ink,3)
    slab(c,x-5,y+v-4,39,6,'#dce4f0',2)
    paint(c,'#ffffff',x-3,y+v-4,36,2)
  }
}

function card(c,x,y,w,h,site,entry,picture,chosen,shiny){
  const edge=Math.min(9,Math.ceil(w*.035)),labelH=Math.min(h*.238,42)
  const pw=w-edge*2,ph=h-edge-labelH
  if(chosen)slab(c,x-6,y-6,w+12,h+15,magenta,4)
  paint(c,'#7f466b99',x+3,y+5,w,h)
  paint(c,chosen?gold:'#fffbec',x,y,w,h)
  c.save()
  c.imageSmoothingEnabled=false
  crop(c,picture||illustration(site),x+edge,y+edge,pw,ph)
  c.restore()
  const side=Math.max(26,Math.min(w*.201,42))
  if(entry)stamp(c,x+w-side*.64,y+side*.66,side*.44,site,shiny)
  else{
    const mark=String(site.id+1).padStart(2,'0')
    paint(c,ink,x+edge,y+edge,side,side*.68)
    print(c,mark,x+edge+side*.5,y+edge+side*.13,side*.056,cream,'center')
  }
  if(chosen){
    polygon(c,magenta,[[x+w*.5-12,y-15],[x+w*.5+12,y-15],[x+w*.5,y+2]])
    paint(c,magenta,x+edge,y+h-labelH*.7,4,labelH*.44)
  }
  tight(c,site.name,x+w*.5,y+h-labelH*.49,w-edge*3,Math.min(labelH*.53,21),ink,'center',900)
}

function coverBar(c,add,x,y,w,ui,s,compact){
  const n=s.found.length
  const w0=w*(compact?.45:.42)
  print(c,'PORT AZURE   /   1996',x,y,compact?1.46:1.93,burgundy)
  tight(c,'관광 사진 수첩',x,y+42,w0,compact?29:34,ink,'left',950)
  const left=x+w*.493,width=w*.39
  const score=n+' / 10   ·   금박 '+s.photoGold.length+'개'
  tight(c,score,left,y+20,width,compact?17:21,coffee)
  for(let j=0;j<10;j++){
    const step=width/10
    const col=s.photoGold.includes(j)?gold:s.found.includes(j)?mint:'#e3baa7'
    paint(c,'#7d4855',left+j*step,y+39,step-3,12)
    paint(c,col,left+j*step+1,y+40,step-5,10)
  }
  const cw=Math.min(51,w*.088)
  button(c,add,x+w-cw,y+4,cw,43,'×',ui.close,coffee,cream,23)
}

function award(ui){
  const b=ui.receipt
  if(!b||b.id!==ui.selected||ui.time-b.at>4.3)return ''
  return b.title+(b.amount?'   +$'+b.amount:'')+(b.first?'   평판 +1':'')
}

function guide(c,x,y,w,h,site,player,earned,shine){
  if(h<72)return
  const cx=x+w*.5,cy=y+h*.5
  if(earned){
    c.save()
    c.translate(cx,cy)
    c.rotate(-.065)
    const rw=Math.min(w-24,281),rh=Math.min(h-28,89)
    const color=shine?burgundy:leaf
    c.strokeStyle=color
    c.lineWidth=3
    c.strokeRect(-rw*.5,-rh*.5,rw,rh)
    c.lineWidth=1.3
    c.strokeRect(-rw*.5+4,-rh*.5+4,rw-8,rh-8)
    print(c,'PORT AZURE  /  96',0,-rh*.32,rh*.019,color,'center')
    tight(c,earned,0,rh*.127,rw-19,Math.min(rh*.26,22),color,'center',950)
    c.restore()
    return
  }
  if(!site)return
  const r=Math.min(49,h*.363,w*.153)
  const u=x+r+15
  disk(c,u,cy,r+2,coffee)
  disk(c,u,cy,r-1,pale)
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12
    disk(c,u+r*.85*Math.sin(a),cy-r*.85*Math.cos(a),i%6?1.3:2.2,i===0?burgundy:coffee)
  }
  const dx=site.x-player.x,dz=site.z-player.z,d=Math.hypot(dx,dz)
  const look=d<3.6
  const deg=Math.atan2(look?site.target.x-player.x:dx,look?player.z-site.target.z:-dz)
  c.save()
  c.translate(u,cy)
  c.rotate(deg)
  polygon(c,burgundy,[[0,-r*.79],[-r*.26,r*.25],[0,r*.08],[r*.26,r*.25]])
  polygon(c,leaf,[[0,r*.74],[-r*.26,r*.3],[0,r*.14],[r*.26,r*.3]])
  c.restore()
  const right=u+r+21,ww=w-(right-x)
  const cardinal=['북','북동','동','남동','남','남서','서','북서'][(Math.round(deg*4/Math.PI)+8)%8]
  tight(c,look?'추천 촬영 위치':cardinal+'쪽  '+Math.round(d)+'m',right,cy-12,ww,21,burgundy,'left',900)
  tight(c,look?cardinal+'쪽으로 카메라 조준':site.id===9?'해상 이동 · 보트 권장':'길 안내로 촬영지 찾기',right,cy+15,ww,17,coffee)
}

function album(c,W,H,add,ui,s,player){
  const portrait=W/H<.93
  ui.columns=portrait?2:5
  const rows=10/ui.columns
  const maxW=portrait?761:1320
  const w=Math.min(W-33,maxW),h=Math.min(H-25,portrait?1510:850)
  const bx=(W-w)/2,by=(H-h)/2-2
  const compact=w<860||h<662
  cover(c,bx,by,w,h)
  const x=bx+67,y=by+28,width=w-96
  coverBar(c,add,x,y,width,ui,s,compact)
  const foot=compact?(portrait?188:155):168
  const end=by+h-foot-16
  const gridY=y+82
  const dx=width/ui.columns,dy=(end-gridY)/rows
  const cardW=Math.min(dx-20,(dy-24)*1.49),cardH=Math.min(dy-25,cardW*.84)
  for(const site of sights){
    const col=site.id%ui.columns,row=Math.floor(site.id/ui.columns)
    const u=x+col*dx+(dx-cardW)*.5,v=gridY+row*dy+(dy-cardH)*.5
    const entry=s.postcards[site.id]
    card(c,u,v,cardW,cardH,site,entry,ui.photo(entry),ui.selected===site.id,s.photoGold.includes(site.id))
    add(u-4,v-4,cardW+8,cardH+8,()=>ui.sitePage(site.id))
  }
  const site=ui.site,choice=ui.card
  const title=site?site.name+'   ·   '+Math.round(distance(player,site))+'m':'자유 촬영'
  const line1=award(ui)||(choice?choice.caption:site?.hint)
  const line2=site?(ui.gold?'★ 금박 도장 획득':'★ '+weatherNames[site.weather]+'   +$48'):'최근 한 장'
  paint(c,'#dcaa97',x,end+3,width,2)
  tight(c,title,x,end+26,width*.62,compact?19:23,ink,'left',950)
  tight(c,line2,x+width,end+26,width*.38,compact?16:20,burgundy,'right',900)
  tight(c,line1,x,end+54,width,compact?17:20,coffee)
  const actions=[
    ['자세히',()=>ui.sitePage(),coffee,cream],
    [site?'길 안내':'자유 사진',site?ui.route:()=>ui.sitePage(),leaf,cream],
    ['8  사진기',()=>ui.camera(ui.selected),ink,gold]
  ]
  if(s.postcards[freeSlot]&&site)actions.unshift(['최근 사진',()=>ui.sitePage(freeSlot),leaf,cream])
  if(ui.complete)actions.unshift(['포스터',ui.poster,burgundy,cream])
  const gap=10,step=(width+gap)/actions.length
  const y0=end+75
  for(const [j,[title,run,bg,fg]] of actions.entries())
    button(c,add,x+j*step,y0,step-gap,compact?41:47,title,run,bg,fg,compact?17:20)
  const unlock=s.found.length<3?'3장 모으면 실버 필름':s.found.length<7?'7장 모으면 크롬 필름':!ui.complete?'10장 모으면 기념 포스터':'기념 포스터 완성'
  const help=portrait?'첫 사진 +$96  ·  '+unlock:'방향키로 선택    Enter 자세히    M 길 안내    8 카메라       /       첫 사진 +$96    ·    '+unlock
  tight(c,help,x+width*.5,y0+(compact?62:69),width,compact?15:17,grey,'center',750)
}

function detail(c,W,H,add,ui,s,player){
  const review=ui.mode==='review'
  const site=ui.site,entry=ui.card,picture=ui.photo(entry)
  const narrow=W/H<1.04
  const w=Math.min(W-34,narrow?714:1220),h=Math.min(H-28,narrow?1135:768)
  const x=(W-w)*.5,y=(H-h)*.5-2
  const small=h<618||w<875
  const gap=small?8:13
  cover(c,x,y,w,h)
  const left=x+69,top=y+30,width=w-99
  button(c,add,left,top,88,42,review?'다시 찍기':'◀ 수첩',ui.back,coffee,cream,17)
  const name=site?.name||'자유 촬영'
  tight(c,review?'사진 확인':name,left+105,top+22,width-195,small?22:30,ink,'left',950)
  const index=site?String(site.id+1).padStart(2,'0')+' / 10':'FREE'
  print(c,index,left+width,top+14,small?1.74:2.25,burgundy,'right')
  const body=top+65
  const pw=narrow?width:width*.605,ph=narrow?Math.min((h-115)*.54,pw*.86):h-141
  const caption=entry?.caption||site?.caption||''
  const footer=small?54:75
  paint(c,'#7f466b88',left+5,body+6,pw,ph)
  paint(c,'#fffdf1',left,body,pw,ph)
  paint(c,ink,left+10,body+10,pw-20,ph-footer-10)
  const img=picture||(!entry&&site?illustration(site):null)
  if(img){
    c.save()
    c.imageSmoothingEnabled=false
    crop(c,img,left+10,body+10,pw-20,ph-footer-10,!!picture)
    c.restore()
  }
  const shownGold=ui.gold||review&&ui.computeReward().gold
  if(site&&entry)stamp(c,left+pw-36,body+35,28,site,shownGold)
  const date=entry?entry.day+'일  '+shortTime(entry.clock)+'   '+(entry.rain?'비':'맑음')+'   /   '+stocks[entry.filter].name:'촬영 전    /    '+site.brand
  tight(c,date,left+15,body+ph-footer*.72,pw-28,small?14:17,burgundy)
  tight(c,caption,left+15,body+ph-footer*.31,pw-28,small?17:21,ink,'left',900)
  const right=narrow?left:left+pw+27,v=narrow?body+ph+22:body+3
  const ww=narrow?width:width-pw-27,space=y+h-v-33
  const proposal=ui.computeReward()
  const bill=review&&proposal.amount?'   +$'+proposal.amount:''
  const loc=site?Math.round(distance(player,site))+'m':'제한 없음'
  const desc=site?site.hint:'내가 고른 장면을 한 장 보관합니다.'
  const condition=site?(shownGold?'★ 금박 도장 획득':'★ '+weatherNames[site.weather]+'에 찍으면 +$48'):'다음 자유 사진 보관 시 교체됩니다.'
  const heads=small?23:28
  tight(c,review?name+bill:entry?'보관 중   ·   '+loc:'촬영지   ·   '+loc,right,v+15,ww,heads,ink,'left',950)
  tight(c,desc,right,v+47,ww,small?16:19,coffee)
  tight(c,condition,right,v+75,ww,small?16:19,burgundy,'left',900)
  const info=review?(proposal.complete?'열 장 완성! 포스터와 완주 보상':proposal.allGold?'금박 완성 보상 포함':s.postcards[ui.selected]?'저장하면 이전 사진을 교체합니다':'확인 후 수첩에 보관합니다'):
    entry?'캡션을 넣은 기념 엽서도 받아 보세요.':'낮과 밤은 N, 비는 Y로 바꿀 수 있어요.'
  const actions=review?[
    [s.postcards[ui.selected]?'기존 사진 교체':'수첩에 보관',ui.keep,ink,gold],['C  한 줄 쓰기',ui.edit,leaf,cream],
    ['R  원본 저장',ui.download,coffee,cream],['J  엽서 저장',ui.postcard,burgundy,cream]
  ]:[
    [entry?'8  다시 촬영':'8  사진기 열기',()=>ui.camera(ui.selected),ink,gold]
  ]
  if(!review&&site)actions.push(['M  길 안내',ui.route,leaf,cream])
  if(!review&&entry)actions.push(['C  한 줄 쓰기',ui.edit,coffee,cream],['R  원본 저장',ui.download,coffee,cream],['J  엽서 저장',ui.postcard,burgundy,cream])
  const cols=narrow||space<359?2:1
  const rows=Math.ceil(actions.length/cols)
  const bottom=review?0:57
  const rowHeight=Math.min(64,(space-(space>288?131:93)-bottom)/rows)
  const cw=(ww+gap)/cols
  const spare=space-bottom-rowHeight*rows-126
  const receipt=!review&&award(ui)
  const seal=receipt||(review&&proposal.amount?(proposal.allGold?'금박 수첩 완성':proposal.complete?'관광 수첩 완성':proposal.gold?'금박 도장':'첫 관광 사진'):'')
  if(space>288)tight(c,spare<72&&receipt?receipt:info,right,v+106,ww,small?15:17,grey)
  guide(c,right,v+121,ww,spare,site,player,seal,shownGold)
  actions.forEach(([text,run,bg,fg],j)=>{
    const px=right+j%cols*cw,py=v+space-bottom-rowHeight*(rows-Math.floor(j/cols))
    button(c,add,px,py,cw-gap,rowHeight-gap,text,run,bg,fg,small?17:20)
  })
  if(!review)for(let j=0;j<2;j++)
    button(c,add,right+(ww+gap)*.5*j,v+space-43,(ww-gap)*.5,40,j?'다음  ▶':'◀  이전',()=>ui.move(j?1:-1),salmon,ink,17)
}

export function drawBook(c,W,H,add,ui,s,player){
  paint(c,'#150d29b9',0,0,W,H)
  if(ui.mode==='album')album(c,W,H,add,ui,s,player)
  else detail(c,W,H,add,ui,s,player)
  if(ui.mode==='review'&&ui.at+.19>ui.time)paint(c,'rgba(255,246,212,'+Math.max(0,.74-(ui.time-ui.at)/.26)+')',0,0,W,H)
}
