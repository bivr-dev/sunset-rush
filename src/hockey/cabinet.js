import {surface,paint,polygon} from '../art.js'
import {letters,cream,gold} from '../letter.js'
import {random,TAU} from '../world.js'
import {length as L,width as H,half as C,mid as M,aperture,corner} from './physics.js'

export const cyan='#42ffea',rose='#ff487d',base='#110d2b',ice='#defbff',sub='#b4b5e0'
export function disc(c,x,y,r,fill){
  c.beginPath()
  c.arc(x,y,r,0,TAU)
  c.fillStyle=fill
  c.fill()
}
export function ring(c,x,y,r,col,width=1,from=0,to=TAU){
  c.strokeStyle=col
  c.lineWidth=width
  c.beginPath()
  c.arc(x,y,r,from,to)
  c.stroke()
}
export function bloom(c,x,y,r,h,tint){
  c.save()
  c.translate(x,y)
  c.scale(r,h)
  const grad=c.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,tint)
  grad.addColorStop(1,tint.slice(0,7)+'00')
  c.fillStyle=grad
  c.fillRect(-1,-1,2,2)
  c.restore()
}
function gradient(c,w,h,colors){
  const grad=c.createLinearGradient(0,0,w,h)
  for(let i=0;i<colors.length;i++)grad.addColorStop(i/(colors.length-1),colors[i])
  return grad
}
export function segment(c,color,w,x1,y1,x2,y2){
  c.strokeStyle=color
  c.lineWidth=w
  c.beginPath()
  c.moveTo(x1,y1)
  c.lineTo(x2,y2)
  c.stroke()
}

let bed,sky
export const cabinet=()=>bed??=makeBed()
export const skyline=()=>sky??=makeSky()
function palm(c,x,y,h,side){
  const shadow='#150d32',accent='#47205c'
  for(let k=0;k<h;k++){
    const width=1+Math.floor(3*(k/h)**1.4)
    paint(c,shadow,x-width/2-side*k*k*.28/h,y+k,width,1)
  }
  for(let i=0;i<8;i++){
    const dir=i%2?1:-1
    const v=i>>1
    const length=h*(.49-.081*v)
    for(let j=0;j<length;j++){
      const f=j/length
      const u=x+j*dir*(1-v*.074)
      const t=y-h*(Math.sin((1-f)*f*3.8)*.15+.35*f)+h*f*(.4+v*.135)
      const size=(1-f)*h*.106
      paint(c,shadow,u,t,1,1+size*(j%4===3?.6:1))
      if(j%5===1)paint(c,accent,u,t,1,1)
    }
  }
}
function makeSky(){
  const w=520,h=300,c=surface(w,h),rnd=random(1096)
  paint(c,gradient(c,0,174,['#080823','#151149','#501a70','#ea4582']),0,0,w,h)
  for(let i=0;i<380;i++){
    const x=rnd()*w,y=rnd()*143
    paint(c,i%8?'#a08abc93':'#fae0ff',x,y,1,1)
    if(i%21===1){paint(c,'#a9afed',x-1,y,3,1);paint(c,'#f2d4ff',x,y-2,1,5)}
  }
  for(const x of [31,w-38]){
    const y=150,r=32
    bloom(c,x,y,74,76,'#ff6a436a')
    for(let k=-r;k<r;k++){
      if(k>0&&k%5<2)continue
      const d=Math.sqrt(r*r-k*k)
      paint(c,k<-12?'#ffd974':k<1?'#ff8b58':'#ff4d81',x-d,y+k,d*2,1)
    }
  }
  for(let layer=0;layer<2;layer++)for(let x=-6;x<w;){
    const bw=4+Math.floor(rnd()*14)
    const y=174+layer*5-Math.floor(8+rnd()*(layer?34:52))
    const col=layer?'#160f3c':'#3d1956'
    paint(c,col,x,y,bw,185-y)
    if(rnd()<.58){
      paint(c,col,x+2,y-7,bw-5,7)
      paint(c,col,x+2,y-13,1,8)
      paint(c,'#ff6b91',x+2,y-13,1,1)
    }
    if(layer&&rnd()<.63)paint(c,rnd()>.5?'#ff6292':'#31bec4',x+1,y+1,1,176-y)
    for(let j=y+3;j<182;j+=4)for(let i=x+3;i<x+bw-2;i+=3){
      if(rnd()>.47)paint(c,rnd()>.5?'#fcaf86ad':'#bf65e1aa',i,j,1,2)
    }
    x+=bw+Math.floor(3*rnd())
  }
  paint(c,gradient(c,0,h,['#ffc057','#1e3d7d','#210e4b','#100828']),0,181,w,119)
  for(let i=0;i<890;i++)paint(c,i%3?'#1bebff4b':'#fe58c84b',rnd()*w,181+34*rnd(),1+8*rnd(),1)
  for(let y=218;y<h;y+=(y-205)*.41)paint(c,'#c23cb96a',0,y,w,1)
  for(let x=-800;x<1440;x+=64)segment(c,'#e733c56b',1,260+(x-260)*.2,218,x,300)
  for(const x of [0,w]){
    const side=x===0?1:-1
    palm(c,x+side*14,103,148,side)
    palm(c,x+side*44,143,98,side)
    for(let i=0;i<20;i++)paint(c,'#100828',x+side*i*3,235+Math.sin(i*.8)*4,6,70)
  }
  for(let y=1;y<h;y+=3)paint(c,'#0c092024',0,y,w,1)
  return c.canvas
}
function rounded(c,pad,r,col){
  c.beginPath()
  c.roundRect(-pad,-pad,L+2*pad,H+2*pad,r)
  if(col){c.fillStyle=col;c.fill()}
}
export function badge(c,vertical){
  c.save()
  c.translate(C,M)
  if(vertical)c.rotate(Math.PI/2)
  ring(c,0,0,110,'#967fc0',2)
  ring(c,0,0,102,'#6d5daf',4)
  c.setLineDash([3,12])
  ring(c,0,0,91,'#8076cc',6)
  c.setLineDash([])
  const dusk=gradient(c,0,106,['#b269b3','#8549b8','#6749a2'])
  c.translate(0,-54)
  for(let y=0;y<104;y+=2){
    if(y>45&&y%10<5)continue
    const d=Math.sqrt(54*54-(y-54)**2)
    paint(c,dusk,-d,y,2*d,2)
  }
  polygon(c,'#342a79',[[-71,73],[-45,61],[-13,62],[23,39],[32,56],[73,75]])
  for(let i=0;i<3;i++)paint(c,'#7470c1',-48+i*5,79+i*7,96-i*10,3)
  letters(c,'96',-2,29,6.5,'#9988c0',{align:'center',slant:.28,edge:2})
  c.restore()
}

function makeBed(){
  const ctx=surface(L+80,H+80),c=ctx
  c.translate(40,40)
  c.save()
  c.translate(0,8)
  rounded(c,29,corner+29,'#09061d')
  c.restore()
  const steel=gradient(c,0,H,['#8873c0','#302058','#5c4294','#251949','#7b65ac'])
  rounded(c,31,corner+31,'#231342')
  rounded(c,28,corner+28,steel)
  rounded(c,25,corner+25,'#171330')
  rounded(c,22,corner+22,gradient(c,L,0,['#136081','#251446','#a41d63']))
  rounded(c,15,corner+15,base)
  rounded(c,7,corner+7,gradient(c,L,0,[cyan,'#c693ff',rose]))
  rounded(c,3,corner+3,base)
  rounded(c,0,corner,gradient(c,L,0,['#123954','#242658','#30205f','#3a205e','#552045']))
  c.save()
  rounded(c,0,corner)
  c.clip()
  for(let x=0;x<L;x+=12){
    for(let y=4+(x%24?6:0);y<H;y+=12){
      paint(c,'#726db15e',x,y+1,2,2)
      paint(c,'#100e30c7',x,y,2,2)
    }
  }
  for(const [x,w] of [[125,49],[187,17],[724,24],[760,94]]){
    polygon(c,'#a89cfd0b',[[x,0],[x+w,0],[x+w-170,H],[x-170,H]])
  }
  for(const sd of [-1,1]){
    const x=C+sd*C,col=sd<0?cyan:rose
    bloom(c,x,M,311,324,col+'39')
    ring(c,x,M,191,col+'83',3)
    ring(c,x,M,202,col+'51',1)
    for(const y of [112,H-112]){
      ring(c,C+sd*210,y,39,col+'4b',2)
      ring(c,C+sd*210,y,32,col+'4b',1)
      disc(c,C+sd*210,y,5,col+'65')
    }
    for(let i=0;i<4;i++){
      const u=C+sd*(172+i*26)
      const tint=col+['35','48','61','78'][i]
      segment(c,tint,9,u-sd*10,M-22,u+sd*6,M+3)
      segment(c,tint,9,u-sd*10,M+22,u+sd*6,M-3)
    }
    for(const edge of [0,H]){
      const beam=c.createLinearGradient(0,edge,0,edge+(edge?-78:78))
      beam.addColorStop(0,col+'41')
      beam.addColorStop(1,col+'00')
      paint(c,beam,x===0?0:C,edge?H-80:0,C,80)
      for(let i=0;i<3;i++)ring(c,x,edge,85+i*9,col+'76',3)
    }
    for(let i=0;i<3;i++)ring(c,x,M,125+i*7,col+'91',3)
  }
  paint(c,'#a38ad0',C-1,0,3,M-110)
  paint(c,'#a38ad0',C-1,M+110,3,M-109)
  c.restore()
  for(const sd of [-1,1]){
    const col=sd===-1?cyan:rose,x=C+C*sd
    for(const edge of [-1,1]){
      const y=M+edge*(M+17)
      for(let i=0;i<4;i++){
        const u=C+sd*(67+i*99)
        paint(c,'#111032',u-42,y-4,86,9)
        paint(c,col+'aa',u-39,y-2,80,5)
      }
      for(const u of [C+sd*14,C+sd*418]){
        disc(c,u,y,5,base)
        disc(c,u,y-1,3,'#897caf')
        segment(c,base,1,u-2,y-1,u+2,y-1)
      }
      paint(c,col,x+sd*17-3,M+edge*169-29,6,58)
      const px=C+sd*(C-corner)
      const py=M+edge*(M-corner)
      const start=sd<0?edge<0?Math.PI:Math.PI/2:edge<0?Math.PI*1.5:0
      ring(c,px,py,corner+18,col,4,start,start+Math.PI/2)
    }
    const gx=sd<0?-29:L-5
    paint(c,base,gx,M-aperture,34,2*aperture)
    for(let t=-aperture;t<aperture;t+=12)paint(c,col+'68',gx+4,M+t,26,2)
    for(let k=0;k<3;k++)paint(c,col+'45',gx+4+10*k,M-aperture,2,2*aperture)
    paint(c,col,x+sd*27-2,M-aperture,4,2*aperture)
    bloom(c,x,M,46,aperture+30,col+'42')
    for(const edge of [-1,1]){
      disc(c,x,M+aperture*edge,10,base)
      disc(c,x,M+aperture*edge,7,cream)
      disc(c,x,M+aperture*edge,4,col)
    }
  }
  return c.canvas
}

const mascots=[[
  '            ####        ',
  '           #4444#       ',
  '          #444344#      ',
  '      #####444344#      ',
  '     #433333333244#     ',
  '    #43666633333344#    ',
  '   #4333333333333444#   ',
  '  #43333333333333344# ##',
  '  #333333333###33244##4#',
  ' #4333333333#6#33244444#',
  ' #3333333333###3322244# ',
  '#436666666333333322444# ',
  '#66666666666666662444#  ',
  '#6555555555555666244#   ',
  ' #665656565656666224##  ',
  ' #66655555566666222444# ',
  '  #6666666666622244#44# ',
  '   ##6666666222444##### ',
  '     ###########        '
],[
  '       #######          ',
  '     ##4333333##        ',
  '    #43666333334#       ',
  '   #4366333333334#      ',
  '  #433333333333334#     ',
  '  #433333333333334#     ',
  ' #43333333333333344#    ',
  ' #43333333333333344#    ',
  ' #33###3333333###34#    ',
  ' #43366#33333#66324#    ',
  ' #43#66#33333#66#24#  ##',
  ' #436##6333336##624# #34',
  '  #3333335553333244##34#',
  ' ##3223556665332244434# ',
  '#34332255665532222334#  ',
  '#33##2235553322##224#   ',
  ' ## #3223333223# #24#   ',
  '   #334#443#4334# ###   ',
  '   #44# ##4# #44#       ',
  '    ##    #   ##        '
]]
let rivals=[]
export function mascot(expert){
  const i=expert?1:0
  if(rivals[i])return rivals[i]
  const c=surface(24,24)
  const palette={'#':base,2:expert?'#96265e':'#6d4dab',3:expert?'#ff7c50':'#6cd2ff',4:expert?rose:'#4162ab',5:'#5b214b',6:ice}
  mascots[i].forEach((row,y)=>{
    for(let x=0;x<row.length;x++)if(palette[row[x]])paint(c,palette[row[x]],x,y+2,1,1)
  })
  return rivals[i]=c.canvas
}
