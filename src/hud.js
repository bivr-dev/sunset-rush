import {cornerControl} from './corner.js'
import {cockpit} from './modern/dash/index.js'
import logoSVG from './mark.svg'
import {route} from './route.js'
import {letters,label,mint,magenta,cream,gold,ink} from './letter.js'
import {roadMap,radar,dot} from './atlas.js'
import {STATIONS} from './audio.js'
import {location as zone,clamp,PI,TAU,distance,angleDelta} from './world.js'
import {paint,polygon} from './art.js'
import {paintLife,paintPlayer} from './life/overlay.js'
import {createBroadcast} from './broadcast.js'
const logo=new Image()
logo.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(logoSVG)

function star(c,x,y,active,scale=1){
  c.save()
  c.translate(x,y)
  c.scale(scale,scale)
  c.beginPath()
  for(let i=0;i<10;i++){
    const a=(i-2.5)*PI/5,r=i%2?6.6:14.5
    c.lineTo(Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r))
  }
  c.closePath()
  c.fillStyle=active?gold:'#241432c9'
  c.strokeStyle=ink;c.lineWidth=5.8;c.lineJoin='round';c.stroke();c.fill()
  c.strokeStyle=active?'#fff679':cream;c.lineWidth=2.4;c.stroke()
  c.restore()
}

function speedometer(c,p,x,y) {
  const value=Math.round(Math.abs(p.speed)*3.6)
  const gear=p.speed<-.1?'R':p.speed<.1?'N':Math.min(6,Math.floor(value/33)+1)
  c.save()
  c.translate(x-252,y-109)
  c.transform(1,0,-.16,1,14,0)
  const digits=String(value).padStart(3,'0')
  const dx=54
  for(let pass=0;pass<2;pass++){
    for(let j=0;j<3;j++){
      const x=dx*j+11, y=pass?12:16
      const unlit=j<3-String(value).length
      const lit=p.boost?'#87fff1':'#fff5d4'
      letters(c,digits[j],x,y,8.4,!pass?ink:unlit?'#bfb0c5':lit,{wide:1,bold:.32,edge:pass?1.95:3.6})
    }
  }
  polygon(c,ink,[[185,11],[227,11],[227,47],[185,47]])
  paint(c,p.boost?mint:magenta,188,14,36,30)
  letters(c,gear,206,18,3.12,ink,{align:'center',bold:.38})
  letters(c,'KM/H',171,56,2.52,cream,{edge:2,bold:.22})
  paint(c,ink,5,83,239,23)
  for(let i=0;i<16;i++){
    const u=i/16,active=p.fuel>u
    paint(c,active?(i>=13?magenta:i>=10?gold:mint):'#553951',34+i*13,87,10.4,15)
    if(active)paint(c,'#ffffff93',34+i*13,87,10.4,3)
  }
  polygon(c,gold,[[18,84],[28,84],[21,92],[28,92],[14,105],[17,96],[10,96]])
  c.restore()
}
function hintRow(c,keys,w,y){
  c.save()
  const size=14
  const parts=keys.map(([key,title])=>{
    const keyWidth=Math.round(14+key.length*9.5)
    return {key,title,keyWidth,width:keyWidth+size*title.length+22}
  })
  let x=(w-parts.reduce((v,it)=>v+it.width,0)+19)/2
  for(const {key,title,keyWidth,width} of parts){
    paint(c,ink,x-2,y-14,keyWidth+4,30)
    paint(c,'#a8a0ac',x,y-12,keyWidth,26)
    paint(c,cream,x,y-12,keyWidth,23)
    letters(c,key,x+keyWidth/2,y-6,1.55,ink,{align:'center',bold:.21})
    label(c,title,x+keyWidth+8,y,size,'#fff6e2','left',800,3.3)
    x+=width
  }
  c.restore()
}
function bonusMeter(c,bonus,right,y){
  const {title,points,chain,age,paid,missed}=bonus
  const color=missed?magenta:paid?mint:gold
  c.save()
  if(paid||missed)c.globalAlpha=clamp(3*(1.27-age))
  const caption=missed?'COMBO LOST':paid?'BONUS':title
  const value=missed?'X'+chain:(paid?'+$':'$')+points+(!paid&&chain>1?' X'+chain:'')
  letters(c,caption,right,y,2.46,color,{align:'right',edge:2.9,bold:.2,slant:.16})
  letters(c,value,right,y+26,3.52,cream,{align:'right',edge:3,bold:.23,slant:.14})
  if(!paid&&!missed){
    paint(c,ink,right-164,y+59,164,10)
    const n=160*clamp(1-age/2.7)
    paint(c,color,right-2-n,y+61,n,6)
  }
  c.restore()
}
function radio(c,station,x,y,t) {
  const s=STATIONS[station]
  for(let i=0;i<5;i++){
    const h=s?Math.round(7+Math.sin(i*1.4+t*7)*5+5):4
    paint(c,ink,x+i*5-1,y+8-h,5,h+3)
    paint(c,mint,x+i*5,y+9-h,3,h)
  }
  letters(c,s?s.frequency+' '+s.name:'RADIO OFF',x+35,y-6,1.89,cream,{edge:2,bold:.18,slant:.1})
}
export function makeHUD(game,solids,settings) {
  const atlas=roadMap(solids),canvas=document.querySelector('#hud'),c=canvas.getContext('2d')
  const geometry={}
  const panel=cockpit(solids)
  const corner=cornerControl()
  const toggle=document.getElementById('eraRack')
  const studio=createBroadcast(game)
  let W,H,scale
  function resize() {
    const pixel=Math.min(2,devicePixelRatio)
    canvas.width=innerWidth*pixel;canvas.height=innerHeight*pixel
    scale=settings.touch?Math.max(.46,Math.min(1,innerWidth/(innerWidth>innerHeight?1230:598),innerHeight/660)):
      Math.max(.53,Math.min(innerWidth/1366,innerHeight/768,1.4))
    W=innerWidth/scale;H=innerHeight/scale
    c.setTransform(scale*pixel,0,0,scale*pixel,0,0)
    Object.assign(geometry,{width:W,height:H,scale})
  }
  window.addEventListener('resize',resize)
  resize()
  const state={message:null,radioAt:-100,started:-1}
  function onEvent(ev) {
    if(ev.text)state.message={...ev,at:game.time,uiAt:game.life?.uiTime||0}
    return studio.receive(ev)
  }
  function draw(heading,settings,input,screen='play'){
    const {time,p,traffic}=game
    const compact=W<975
    const touch=settings.touch
    c.clearRect(0,0,W,H)
    const hidden=screen!=='play'||settings.clean||game.life.capture||!game.life.started||game.life.panel||game.life.activity
    const folded=corner(touch&&!hidden,scale,traffic.heat)
    if(hidden)return
    if(state.started<0&&(input.gas||input.turn||p.onFoot||traffic.heat))state.started=time
    const bottom=c.createLinearGradient(0,H-148,0,H)
    bottom.addColorStop(0,'#19133000');bottom.addColorStop(1,'#190e344d')
    c.fillStyle=bottom;c.fillRect(0,H-148,W,148)
    const pad=compact?21:33
    const rr=compact?68:82,rx=pad+rr+3,foot=touch?(state.padHeight||(compact?145:122))/scale:0
    const ry=H-rr-63-foot
    const district=zone(p.x,p.z)
    const hasRadio=!game.life.room&&((game.life.radioAt??-100)>time-4||!p.onFoot&&settings.prompts&&!game.career.active)
    const radioY=(p.hp??100)<99&&!p.onFoot?(compact?153:184):(compact?128:147)
    const split=settings.splitVisible,limit=W*settings.splitRatio
    toggle.style.setProperty('--era-top',Math.round(scale*(traffic.heat?pad+123:pad+81))+'px')
    if(split||!settings.modern){
      c.save()
      if(split){c.beginPath();c.rect(0,0,limit,H);c.clip()}
      paintPlayer(c,game,W,H,settings)
      if(!folded){
        for(let i=0;i<5;i++)star(c,W-pad-13-(4-i)*34,pad+10,i<traffic.heat)
        const cash='$'+String(game.balance??1250).padStart(6,'0')
        letters(c,cash,W-pad,pad+38,4.06,ink,{align:'right',edge:3.2,slant:.13,bold:.19})
        letters(c,cash,W-pad,pad+35,4.06,mint,{align:'right',edge:1.85,slant:.13,bold:.19})
        if(traffic.heat){
          const danger=traffic.busted>.04
          const fill=danger?traffic.busted:traffic.escape
          label(c,danger?'검거 위험':game.life.response?.status||(fill?'따돌리는 중':'추격 중'),W-pad,pad+86,18,danger?'#ff6989':cream,'right',900,4)
          paint(c,ink,W-pad-162,pad+101,162,10)
          paint(c,fill&&!danger?mint:magenta,W-pad-160,pad+103,158*(fill||1),6)
        }
      }
      if(!game.life.room)radar(c,atlas,game,rx,ry,rr,heading)
      if(!game.life.room)letters(c,district,rx,H-36-foot,Math.min(2.5,compact?24/district.length:28/district.length),cream,{align:'center',edge:2.6,slant:.16,bold:.27})
      if(!p.onFoot){
        c.save()
        c.translate(W-pad,H-pad-foot)
        if(compact&&touch)c.scale(.74,.74)
        speedometer(c,p,0,0)
        c.restore()
      }
      if(hasRadio)radio(c,settings.station,34,radioY,time)
      c.restore()
    }
    if(split||settings.modern){
      c.save()
      if(split){c.beginPath();c.rect(limit,0,W-limit,H);c.clip()}
      panel(c,game,settings,heading,{folded,W,H,pad,rr,rx,ry,foot,compact,radio:hasRadio,radioY})
      c.restore()
    }
    if(game.bonus.display&&!p.onFoot)bonusMeter(c,game.bonus.display,W-pad-11,H-pad-foot-190)
    const fare=game.taxi.current,offer=p.kind==='taxi'&&!game.career.active&&!game.life?.league?.active&&!game.life?.cab?.riding&&(fare||!traffic.heat)
    if(!game.life&&!touch&&W>1210 && !fare && !game.waypoint && !game.career.active && !game.career.results && (time-state.started<=7 || state.started<0)){
      const leave=p.onFoot?'타기':'내리기'
      const hints=p.onFoot?[['WASD','이동'],['SHIFT','달리기'],['SPACE','점프'],['E',leave],['M','지도']]:
        [['WASD','운전'],['SPACE','드리프트'],['SHIFT','니트로'],['E',leave],['H','추격'],['ENTER','임무'],['M','지도']]
      if(p.onFoot||W>=1320)hints.push(['ESC','조작법'])
      hintRow(c,hints,p.onFoot?W:W-64,H-38)
    }
    Object.assign(geometry,{width:W,height:H,scale,pad,rx,ry,rr,radio:hasRadio})
    geometry.taxi=offer?W-pad-171:0
    geometry.taxiY=(traffic.heat?pad+123:pad+81)+Math.max(49,(settings.touch?32:41)/scale+8)
    if(offer) {
      const x=geometry.taxi,y=geometry.taxiY
      paint(c,ink,x-4,y-4,179,54)
      paint(c,gold,x,y,171,46)
      for(let k=0;k<6;k++)for(let j=0;j<3;j++)if((j+k)%2===0)paint(c,ink,x+j*7,y+k*7+2,7,7)
      label(c,(touch?'':'J   ')+(fare?'영업 종료':'택시 영업'),x+97,y+24,21,ink,'center',900)
    }
    geometry.radioY=radioY
    if(settings.frameLocked)return
    studio.draw(c,W,H,compact,hasRadio,ry-rr,rx+rr)
    const active=game.career.active,results=game.career.results
    const target=game.objective||game.waypoint
    const middle=W/2
    if(fare){
      const top=compact?Math.max(200,geometry.taxiY+80):38,near=distance(p,fare.stop)<8.5
      const instruction=near?(fare.waiting>0?(fare.boarded?'승객 하차 중':'승객 탑승 중'):'차를 멈추세요'):(fare.boarded?'목적지':'승객 태우기')
      label(c,instruction+'  ·  '+fare.stop.name,middle,top,24,cream,'center',900,5)
      label(c,'요금 $'+fare.price+'    팁 +$'+fare.extra,middle,top+34,21,gold,'center',900,4)
      if(fare.waiting>0){
        paint(c,ink,middle-100,top+53,200,10)
        paint(c,mint,middle-98,top+55,196*clamp(fare.waiting/(fare.boarded?.45:fare.boardTime)),6)
      }
    }
    if(active){
      const {job,elapsed,next}=active
      const left=Math.max(0,job.limit-elapsed)
      const subtitle=job.stops.length?'   '+(next+1)+'/'+job.stops.length:''
      const top=compact?194:38
      label(c,job.title+subtitle,middle,top,compact?26:23,cream,'center',900,5)
      const clock=Math.floor(left/60)+':'+String(Math.floor(left)%60).padStart(2,'0')+'.'+Math.floor((left%1)*10)
      letters(c,clock,middle,top+22,3.1,left<10?magenta:gold,{align:'center',edge:2.7,bold:.24})
      if(active.trial){
        const {name,delta,target}=active.trial
        const mark=delta&&elapsed-delta.at<3.6
        const who=name==='NOVA'?'노바':'최고 기록'
        const time=mark?(delta.value>0?'+':'')+delta.value.toFixed(2):target.toFixed(2)
        label(c,who+'  '+time+'초',middle,top+65,19,mark&&delta.value>0?'#ff90ae':mint,'center',900,4.5)
      }
    }
    const navY=touch?compact?H-foot-152:H-32/scale:H-47
    const navX=touch&&!compact?middle-96/scale:middle
    if(active?.jumping) {
      letters(c,'AIR  '+p.air.toFixed(2)+' S',navX,navY-10,compact?2.25:3.7,mint,{align:'center',edge:3.2,slant:.13})
    }else if(target && !results&&!game.life.room&&(!p.onFoot||distance(p,target)>3.7)){
      const path=game.route
      let move=path.find(pt=>distance(pt,p)>14)||target
      const ahead=angleDelta(heading,Math.atan2(move.x-p.x,p.z-move.z))
      const h=navY
      c.save()
      c.translate(navX-48,h)
      c.rotate(ahead)
      polygon(c,ink,[[0,-22],[-19,7],[-8,4],[-8,19],[8,19],[8,4],[19,7]])
      polygon(c,gold,[[0,-16],[-12,1],[-4,-1],[-4,15],[4,15],[4,-1],[12,1]])
      c.restore()
      letters(c,Math.ceil(distance(p,target))+' M',navX-19,h-11,3,cream,{edge:3,slant:.13})
    }
    if(results) {
      const ok=results.won
      const text=ok?'DELIVERED!':'TRY AGAIN'
      letters(c,ok&&results.job.kind!=='delivery'?'CLEAR!':text,middle,H*.16,5.8,ok?gold:magenta,{align:'center',edge:4,slant:.16})
      label(c,ok?results.job.title+'  '+results.elapsed.toFixed(2)+'초   +$'+results.job.reward:results.reason,middle,H*.16+71,21,cream,'center',900,5)
      const rival=results.rival
      const split=rival?(rival.name==='NOVA'?'노바 대비 ':'이전 기록 대비 ')+(rival.delta>0?'+':'')+rival.delta.toFixed(2)+'초    ':''
      label(c,split+(results.record?'최고 기록    ':'')+(touch?'눌러서 닫기':'Enter  닫기'),middle,H*.16+104,16,cream,'center',800,4)
    }
    paintLife(c,game,geometry,settings,state,foot)
    const message=state.message
    if(!game.life&&message&&!results&&time-message.at<(message.duration||2.45)){
      c.save()
      c.globalAlpha=clamp(5*(time-message.at+.06))*clamp(3*((message.duration||2.45)-(time-message.at)))
      label(c,message.text,W/2,(compact?(fare?315:active?286:208):128)+(active?.trial?12:0),23,message.tone==='alert'?'#ff8ca3':cream,'center',900,5)
      c.restore()
    }
    if(!game.life&&p.onFoot && game.adjacent())label(c,touch?'가까운 차량에 타기':'E  차량 탑승',W/2,H*.755,18,mint,'center',800,4)
  }
  return {draw,atlas,state,onEvent,geometry,resize,c,previewRoute:(from,to)=>from.x>53||to.x>53?[to]:route(from,to,solids)}
}
