import {letters,label,ink,cream,gold} from '../letter.js'
import {paint,surface} from '../art.js'
import {slab,tight,wrap,glyph} from './pixels.js'
import {clockText,cash} from './state.js'
import {challenges} from './citydata.js'
import {signoffFrame} from '../signoff.js'

const headlines=[
 ['해안에 다시 울린 96.4','단골 배달원 리오가 웨이브로 돌아왔다. 주민들은 오래된 라디오에서 낯익은 목소리를 들었다고 전했다.'],
 ['소다 병에 숨은 비밀','단종된 라임 소다가 시장에 다시 나왔다. 병 바닥에는 시청에서 분실한 녹음테이프가 붙어 있었다.'],
 ['선셋 비치서 구조 요청','구조대 초소에 검은 차들이 몰렸다. 주민들은 마지막으로 본 배달원 수리의 행방을 수소문하고 있다.'],
 ['클럽에 도착한 암호','리오가 수리를 구출했다. 미라지 DJ 노바는 오늘 밤 비밀 주소를 음악에 담아 공개할 예정이다.'],
 ['12번 창고에 무슨 일?','항만 노동자들이 사라진 서류를 찾는다. 철거 소문이 번지면서 블랙핀 소속 경비들이 항구를 지키고 있다.'],
 ['철거 명단 단독 입수','해안가 점포에 내릴 철거 명령이 발견됐다. 방송국 측은 발신자를 보호하기 위해 이동 송신을 준비 중이다.'],
 ['도심 전파를 잡아라','오션 드라이브 수신기 세 곳이 켜졌다. 해경에 따르면 오래된 중계 장치 하나가 아직 바다에 남아 있다.'],
 ['폐등대 다시 불 밝혀','앞바다를 가로지른 보트 한 척이 해안의 방송을 살렸다. 마지막 결정은 리오의 손에 달렸다.'],
 ['해안 상인들의 승리','철거 명단을 공개한 직후 주민들이 클럽을 인수했다. 미라지는 오늘부터 지역 라디오의 새 집이 된다.'],
 ['블랙핀과 사라진 진실','철거 명단이 사라졌다. 시장의 인터뷰가 취소됐고 미라지의 마이크 옆에는 빈 봉투만 남아 있었다.']
]
const paper='#ffe6b4',faded='#e7ca9a',wine='#9e3344',dark='#2b2136'
const dither=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
function halftone(source){
  const ctx=surface(312,174)
  ctx.drawImage(source,0,0,312,174)
  const pic=ctx.getImageData(0,0,312,174)
  for(let i=0;i<pic.data.length;i+=4){
    const pixels=pic.data
    const lum=pixels[i]*.24+pixels[i+1]*.62+pixels[i+2]*.14
    const id=(i/4)%4+4*(Math.floor(i/(312*4))%4)
    const light=lum+4*dither[id]-31
    const tone=light<49?0:light<96?1:light<149?2:light<195?3:4
    pixels[i]=[42,82,148,214,254][tone]
    pixels[i+1]=[33,60,97,149,216][tone]
    pixels[i+2]=[54,71,97,119,165][tone]
  }
  ctx.putImageData(pic,0,0)
  return ctx.canvas
}
function picture(p,s){
  if(!p.print){
    p.print=halftone(signoffFrame(0))
    const source=s.stage>=5&&s.film||s.postcards.find(card=>card?.image)?.image
    if(source){
      const img=new Image()
      img.onload=()=>{p.print=halftone(img);p.userPhoto=true}
      img.src=source
    }
  }
  return p.print
}
function date(s){
  const day=new Date(Date.UTC(1996,7,15+s.day))
  return day.getUTCFullYear()+'. '+(day.getUTCMonth()+1)+'. '+day.getUTCDate()+'.  '+('일월화수목금토'[day.getUTCDay()])+'요일'
}
export function newspaper(c,game,W,H,add){
  const {life,career}=game,p=life.panel,s=career.save
  const compact=W<835
  const w=Math.min(W-40,1044),h=Math.min(H-38,compact?985:656)
  const x=(W-w)/2,y=(H-h)/2
  paint(c,'#1a0e31a3',0,0,W,H)
  paint(c,ink,x+7,y+9,w,h);paint(c,faded,x-3,y-3,w+6,h+6);paint(c,paper,x,y,w,h)
  for(let j=0;j<160;j++)paint(c,'#8854381c',x+(j*713%w),y+(j*127%h),1+j%4,1)
  const pad=x+23,right=x+w-23,line=(yy,r=1)=>paint(c,dark,pad,yy,w-46,r)
  line(y+21,3)
  letters(c,'THE AZURE TIMES',pad,y+33,compact?1.47:2.15,wine,{bold:.17,slant:.09})
  label(c,date(s),pad,y+70,compact?13:16,dark)
  const title=compact?31:45
  c.save();c.font='950 '+title+'px "AppleMyungjo","Batang",serif'
  c.textAlign='center';c.fillStyle=dark
  c.fillText('애 저 신 문',W/2,y+70)
  c.restore()
  if(!compact){
    label(c,s.day+'일차  ·  '+clockText(s.clock)+'   '+(s.rain?'소나기':'맑음'),right-56,y+43,17,dark,'right',850)
    label(c,'현금 '+cash(s.balance)+'   /   평판 '+s.rank,right-56,y+69,15,wine,'right')
  }
  slab(c,right-40,y+35,40,41,dark,2)
  label(c,'×',right-20,y+55,26,cream,'center')
  add(right-47,y+26,57,60,life.panels.back)
  line(y+88,5);line(y+96)
  const [headline,story]=headlines[s.stage+(s.routeChoice==='private'?1:0)]
  const leftWidth=compact?w-46:Math.min(383,w*.374)
  const tx=compact?pad:pad+leftWidth+32,tw=right-tx
  const ty=y+114
  const pic=picture(p,s)
  c.imageSmoothingEnabled=false
  if(!compact){
    tight(c,headline,pad,ty+25,leftWidth,33,dark,'left',960)
    paint(c,dark,pad,ty+63,leftWidth,leftWidth*.558+6)
    c.drawImage(pic,pad+3,ty+66,leftWidth-6,leftWidth*.558)
    const yy=ty+79+leftWidth*.558
    tight(c,p.userPhoto?s.stage>=5?'▲ 항구의 철거 명단  /  리오 제공':'▲ 현장 엽서  /  리오 제공':'▲ 애저만의 밤  /  자료 사진',pad,yy,leftWidth,15,wine)
    const count=wrap(c,story,pad,yy+40,leftWidth,18,dark,4,760)
    if(yy+count*26+110<y+h){
      paint(c,dark,pad,y+h-84,leftWidth,2)
      label(c,'특급 배달 구인',pad,y+h-60,19,wine,'left',960)
      tight(c,'솔라나 식당  ·  웨이브 편의점',pad,y+h-32,leftWidth,17,dark)
    }
    paint(c,dark,tx-16,ty,1.5,h-145)
  }else{
    tight(c,headline,pad,ty+17,leftWidth,27,dark,'left',960)
    if(h>762){
      c.drawImage(pic,pad,ty+45,185,103)
      wrap(c,story,pad+201,ty+56,leftWidth-201,16,dark,5,760)
    }
  }
  const begin=ty+(compact?(h>762?166:50):0)
  paint(c,dark,tx,begin,tw,39)
  label(c,'오늘의 도전',tx+13,begin+20,19,cream)
  const status=s.journal.claimed.length
  label(c,status+' / 3   ·   연속 '+p.streak+'일',right-13,begin+20,16,status===3?gold:cream,'right')
  const goals=challenges(s)
  const rows=p.items.length
  const height=y+h-begin
  const dy=Math.min(compact?83:71,(height-135)/rows)
  const first=begin+49
  for(const [i,item] of p.items.entries()){
    const at=first+i*dy,selected=i===p.selected
    const goal=goals[i],fg=selected?cream:dark
    paint(c,selected?wine:i%2?faded:paper,tx,at,tw,dy-4)
    const clock=at+dy*.5-2
    if(goal){
      const done=goal.claimed
      paint(c,fg,tx+13,clock-11,22,22)
      if(!done)paint(c,selected?wine:paper,tx+16,clock-8,16,16)
      if(done)label(c,'✓',tx+24,clock+1,17,selected?wine:paper,'center',950)
    }else glyph(c,i===rows-1?'star':i===rows-2?'tape':'parcel',tx+24,clock,23,fg,fg,selected?wine:paper)
    tight(c,item.name,tx+49,clock,tw*.6-49,20,fg,'left',920)
    tight(c,item.right,right-15,clock,tw*.38-10,17,selected?gold:wine,'right',950)
    add(tx,at,tw,dy,()=>life.panels.choose(i),i)
  }
  const fy=first+rows*dy
  paint(c,dark,tx,fy+3,tw,2)
  const selected=p.items[p.selected]
  if(selected.hint)wrap(c,selected.hint,tx,fy+23,tw,15.5,dark,2,750)
  if(y+h-fy>79)tight(c,'새 소식은 자정에 도착합니다',right,y+h-23,tw,15,wine,'right',800)
}
