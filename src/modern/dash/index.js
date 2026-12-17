import {clamp} from '../../world.js'
import {clockText} from '../../life/state.js'
import {STATIONS} from '../../audio.js'
import {spec} from '../../action/weapons.js'
import {glyph} from '../../life/pixels.js'
import {createMap} from './chart.js'
import {stroke,plate,copy,path,segment,glow,aqua,snow,shadow,hot,dim,acid} from './draw.js'

const coins=new Intl.NumberFormat('en-US')
function charge(c,x,y,fraction,color){
  const f=clamp(fraction)
  for(let i=0;i<10;i++){
    const start=x+i*15
    segment(c,start,y,13.36,8,'#4763748b')
    const n=clamp(f*10-i)
    if(n>0)segment(c,start,y,n*13.36,8,color)
  }
}
function vitals(c,game,W,H,settings){
  const {p,time}=game,s=game.career.save
  const k=W<975?.82:1
  c.save()
  c.translate(W<975?20:32,W<975?19:27);c.scale(k,k)
  const health=s.hp<24&&time%1<.42?snow:hot
  plate(c,0,0,247,94,'#05101dda','#68ebff55',12)
  stroke(c,aqua,2.4,[0,34],[0,11],[11,0],[46,0])
  stroke(c,'#a2dce366',1,[10,60],[233,60])
  path(c,[[17,14],[23,14],[23,19],[28,19],[28,25],[23,25],[23,30],[17,30],[17,25],[12,25],[12,19],[17,19]],health)
  path(c,[[13,38],[20,36],[27,38],[26,46],[20,51],[14,46]],'#4587ac',aqua,1.42)
  charge(c,38,18,s.hp/100,health)
  charge(c,38,40,s.armor/100,aqua)
  copy(c,s.hp,232,23,20,snow,'right')
  copy(c,s.armor,232,45,19,aqua,'right')
  copy(c,clockText(s.clock),14,78,20,snow)
  copy(c,s.day+'일차',94,77,14.9,dim)
  const climate=settings.rain>.18?'소나기':settings.dusk>.58?'밤':settings.daylight>.45?'낮':s.clock<720?'새벽':'노을'
  copy(c,climate,228,77,15,aqua,'right',700)
  if(!p.onFoot&&((p.hp??100)<99||p.burning)){
    const hp=p.hp??100
    plate(c,0,98,247,31,'#0b1220e6','#859ea850',7)
    glyph(c,p.kind==='boat'?'boat':'car',21,114,20,snow,hp<31?hot:acid,aqua)
    charge(c,38,110,hp/100,hp<31?hot:acid)
    copy(c,Math.round(hp)+'%',235,115,15,snow,'right')
  }
  c.restore()
}
function pursuit(c,game,x,y){
  const {traffic,time}=game
  c.save()
  c.translate(x,y)
  const color=traffic.heat?traffic.searching?aqua:hot:'#88dcf2'
  const flicker=traffic.busted>.03&&Math.sin(time*9.5)>.3?snow:color
  const digits=coins.format(game.balance??0)
  const width=Math.max(158,77+digits.length*17.38)
  plate(c,-width,-6,width,76,'#07111edb','#5385a78c',11)
  stroke(c,aqua,2,[0,31],[0,58],[-11,69],[-42,69])
  for(let j=0;j<5;j++){
    const lit=j<traffic.heat
    const x=-143+j*26
    if(lit)glow(c,flicker,7)
    const star=[]
    for(let k=0;k<10;k++){
      const a=(k-2.5)*Math.PI*.2
      star.push([x+11.3+(k%2?5:10)*Math.cos(a),12+(k%2?5:10)*Math.sin(a)])
    }
    path(c,star,lit?flicker:'#263753',lit?'#ffead6':'#b5dce8',lit?1.2:1.44)
    c.shadowBlur=0
  }
  copy(c,'현금',-width+14,48,14,dim,'left',680)
  copy(c,'$'+digits,-15,48,30,aqua,'right',760,width-56)
  if(traffic.heat){
    const danger=traffic.busted>.04
    const n=danger?traffic.busted:traffic.escape
    const state=danger?'검거 위험':game.life.response?.status||(n?'따돌리는 중':'추격 중')
    plate(c,-188,74,188,39,'#08101de8',flicker,7)
    for(let j=0;j<3;j++)segment(c,-176+j*7,84,4,9,flicker)
    copy(c,state,-14,88,16.5,snow,'right',780,132)
    c.fillStyle='#3b4555';c.fillRect(-176,101,162,4)
    c.fillStyle=n&&!danger?aqua:flicker;c.fillRect(-176,101,162*(n||1),4)
  }
  c.restore()
}

function dial(c,p,x,y,mini){
  c.save()
  c.translate(x,y)
  if(mini)c.scale(.73,.73)
  const v=Math.round(Math.abs(p.speed)*3.6)
  const neutral=p.speed<.1&&p.speed>=-.1
  const gear=p.speed<-.1?'R':neutral?'N':Math.min(6,1+Math.floor(v/33))
  const rpm=neutral?.055:clamp(.193+((v%33)/33)*.8+(p.boost?.21:0))
  const lamp=p.boost?acid:aqua
  const bg=c.createLinearGradient(-244,0,0,0)
  bg.addColorStop(0,'#03112400')
  bg.addColorStop(.26,'#0714259a')
  bg.addColorStop(.77,'#041222d0')
  bg.addColorStop(1,'#08132ada')
  path(c,[[-244,-109],[0,-109],[0,-9],[-9,0],[-244,0]],bg)
  stroke(c,'#8eecf282',1.2,[0,-48],[0,-10],[-10,0],[-90,0])
  for(let i=0;i<30;i++){
    const x=-212+i*6.67
    const h=i%5===0?11:6
    const col=i>=26?hot:lamp
    segment(c,x,-96-h,4.92,h,rpm*30>i?col:i>=26?'#bf4868b7':'#7aaabb89')
  }
  c.save()
  c.transform(1,0,-.127,1,-16,0)
  const digits=String(v).padStart(3,'0')
  for(let j=0;j<3;j++){
    const muted=j<3-String(v).length
    const tone=muted?'#acceec91':p.boost?acid:snow
    glow(c,muted?'#0008':'#101032b0',6)
    copy(c,digits[j],-186+45*j,-53,75,tone,'center',730)
  }
  c.restore()
  plate(c,-52,-86,37,32,lamp,'transparent',6)
  copy(c,gear,-34,-68,26,shadow,'center',800)
  copy(c,'KM/H',-12,-37,16,snow,'right',760)
  const nitrogen=clamp(p.fuel||0)
  path(c,[[-220,-20],[-211,-20],[-216,-14],[-210,-14],[-223,-4],[-220,-11],[-225,-11]],lamp)
  for(let i=0;i<24;i++){
    const x=-202+7.76*i
    segment(c,x,-17,6.1,7,'#45616f')
    const n=clamp(nitrogen*24-i)
    if(n>0)segment(c,x,-17,6.1*n,7,lamp)
  }
  c.restore()
}

export function receiver(c,index,x,y,time){
  const station=STATIONS[index]
  c.save()
  c.translate(x,y)
  plate(c,-2,-16,213,30,'#061521cc','#5181997e',7)
  for(let i=0;i<6;i++){
    const h=station?6+12*Math.abs(Math.sin(i*1.21+time*6)):3
    c.fillStyle=aqua
    c.fillRect(10+i*4.2,-h*.5-1,2.46,h)
  }
  copy(c,station?station.frequency+'  '+station.name:'라디오 꺼짐',42,1,16.8,snow,'left',670,159)
  c.restore()
}
export function cockpit(solids){
  const chart=createMap(solids)
  return (c,game,settings,heading,{folded,pad,W,H,rx,ry,rr,foot,compact,radio,radioY})=>{
    vitals(c,game,W,H,settings)
    if(!folded)pursuit(c,game,W-pad,pad)
    if(!game.life.room)chart(c,game,rx,ry,rr,heading)
    if(!game.p.onFoot)dial(c,game.p,W-pad,H-pad-foot,compact&&settings.touch)
    if(radio)receiver(c,settings.station,compact?22:34,radioY,game.time)
  }
}

export function loadout(c,game,x,y,settings){
  const {p,life:l,career:{save:s}}=game
  const wpn=spec(s.weapon),item=s.ammo[s.weapon]
  const tinted=l.combat.reloadTime?'#ffb944':aqua
  const progress=1-l.combat.reloadTime/(wpn.reload||1)
  c.save()
  c.translate(x-185,y)
  plate(c,0,0,185,86,'#061528e8','#a6ffff81')
  stroke(c,aqua,2.24,[185,45],[185,76],[175,86],[130,86])
  glyph(c,p.swim?'boat':s.weapon,37,37,49,snow,tinted,'#568ca5',true)
  copy(c,p.swim?'수영':wpn.name,170,23,17.1,snow,'right',730,102)
  if(item&&!p.swim){
    copy(c,item.clip+' / '+item.reserve,170,50,24,tinted,'right',760,104)
    for(let i=0;i<15;i++)segment(c,15+10.37*i,69,8.97,5,progress*15>i?tinted:'#2f5267')
  }else{
    const act=p.swim?(settings.touch?'헤엄치기':l.padHints?'A  가속':'Shift  가속'):l.sneaking?'은신 보행':settings.touch?'연속 공격':l.padHints?'RT  공격':'J  공격'
    copy(c,act,170,55,16,tinted,'right',760,101)
  }
  c.restore()
}
export function interaction(c,x,y,w,key,name,touch){
  c.save()
  c.translate(x-w*.5,y)
  plate(c,0,-21,w,42,'#051427ed','#91fbffad',9)
  if(touch)copy(c,name,w*.5,1,19,aqua,'center',770,w-24)
  else{
    const shift=key.length>1?49:31
    plate(c,9,-13.5,shift,27,aqua,'transparent',5)
    copy(c,key,9+shift*.5,1.6,18,shadow,'center',800,shift-6)
    copy(c,name,22+shift,1,19.5,snow,'left',760,w-37-shift)
  }
  c.restore()
}
export function footnote(c,info,x,y,max){
  c.save()
  c.font='640 16px Oxanium,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif'
  const wide=Math.min(max,c.measureText(info).width)
  plate(c,x-wide*.5-15,y-13.5,wide+30,27,'#051124cb','#adefff20',7)
  copy(c,info,x,y+.5,16,snow,'center',660,max)
  c.restore()
}
