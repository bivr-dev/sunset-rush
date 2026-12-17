import {chalk,ink,ice,metal,night,pink,peach,sun,korean,type,rect,gradient,fade,rgba,circle,sign} from '../places/studio.js'
import {random} from '../world.js'

const violet=0x9944d8,gray=0x414664,red=0xe44565
const tones=[0x666584,0x62617e,0x61607d,0x6c6483]

function concrete(s,room){
  const {north,south}=room.bounds
  const width=room.place.width,size=42
  const dx=Math.round(width*size),dz=Math.round((south-north+4)*size)
  const slab=s.canvas(dx,dz,(c,w,h)=>{
    const r=random(6157)
    const u=x=>Math.round(w*.5+x*size),v=z=>Math.round((z-north)*size)
    rect(c,0,0,w,h,gray)
    for(let i=0;i<w;i+=76)for(let j=0;j<h;j+=76){
      rect(c,i,j,75,75,tones[Math.floor(r()*4)])
      rect(c,i+1,j,73,1,'#a9b8dd42')
      rect(c,i,j+1,1,73,'#b998e62f')
      for(let n=0;n<106;n++){
        rect(c,i+r()*76,j+r()*76,1+r()*3,1,r()>.35?'#352c531f':'#c1becd24')
      }
    }
    for(const x of [0,w])fade(c,x,h/2,size*3.65,h*1.23,ink,.79)
    fade(c,w/2,0,w,size*2.51,night,.86)
    fade(c,w*.4,h*.39,w*.55,h*.562,0x2b3971,.38)
    for(const x of [.21,.5,.79]){
      const tone=x===.5?0x9845d1:ice
      fade(c,w*x,h*.35,48,h*.75,tone,.257)
      for(let j=0;j<h;j+=5){
        const k=Math.sin(j/h*Math.PI)*r()
        rect(c,w*x+Math.floor((r()-.5)*24),j,6+r()*22,1+Math.floor(r()*4),rgba(tone,k*.24))
      }
    }
    for(const slot of room.slots){
      const center=u(slot.x),z=v(slot.z),l=86
      const bike=slot.kind==='bike'
      rect(c,center-l,z-130,l*2,259,'#16163567')
      for(const sd of [-1,1]){
        for(let i=0;i<73;i++)rect(c,center+sd*31+r()*3,z-51+i*3,7,3,rgba(ink,r()*.23))
        const edge=center+sd*l
        rect(c,edge,z-131,3,259,sun)
        rect(c,edge-18*(sd+1)*.5,z+116,18,4,sun)
        rect(c,edge-18*(sd+1)*.5,z-130,18,4,sun)
        for(let j=0;j<18;j++)rect(c,edge,z-120+r()*246,2,6,rgba(gray,r()*.99))
        for(let i=0;i<6;i++)rect(c,edge+sd*4,z-108+27*i,3,12,rgba(chalk,.35))
      }
      fade(c,center,z,bike?63:95,bike?79:139,ink,.81)
      fade(c,center,z+77,77,69,slot.wreck?red:slot.paint,.32)
    }
    for(const sd of [-1,1]){
      const x=u(sd*width*.5)
      for(let j=0;j<16;j++)rect(c,x-sd*(23+j*.91),j,sd*33,1,ink)
    }
    const edge=v(south-.206)
    for(const d of [3,7,12,29])rect(c,0,edge+d,w,2,ink)
    rect(c,0,edge+8,w,h-edge,'#130f2770')
    for(let i=0;i<w;i+=22)for(let j=0;j<11;j++)rect(c,i+j,edge+16+j,12,1,sun)
    rect(c,u(-1.35),v(3.21),2.7*size,81,ink)
    rect(c,u(-1.32),v(3.24),2.64*size,78,ice)
    rect(c,u(-1.25),v(3.3),2.5*size,73,night)
    type(c,'HOME',u(0),v(4.465),2.41,chalk)
    for(const side of [-1,1])for(let j=0;j<12;j++)
      rect(c,u(0)+side*(30+j),v(4.81)-j,3,3,ice)
  })
  s.floor(slab,0,0,(north+south+4)*.5,width,south-north+4)
}

function wallPoster(s,light){
  return s.canvas(110,137,(c,w,h)=>{
    gradient(c,w,h,light?0x4358b1:night,light?pink:0x6355c7)
    rect(c,0,0,w,6,ice)
    type(c,light?'PORT':'AZURE',55,13,2.5,chalk,{slant:.215})
    type(c,light?'RACE':'TOUR',55,34,3.41,sun,{slant:.262})
    circle(c,54,86,26,light?0xff942e:ice)
    for(let i=0;i<9;i++)rect(c,20,72+i*5,70,2,'#44145497')
    rect(c,0,91,w,46,night)
    for(let i=0;i<46;i++){
      rect(c,46-i,91+i,2,1,pink)
      rect(c,63+i,91+i,2,1,pink)
    }
    rect(c,31,86,48,17,ink)
    rect(c,23,96,64,19,light?0x22caf5:0xf54972)
    rect(c,35,89,40,9,0x362751)
    rect(c,27,101,12,4,sun)
    rect(c,71,101,12,4,sun)
    rect(c,39,107,32,4,ink)
    for(let i=0;i<14;i++)rect(c,i*8,123+i%2*7,8,7,chalk)
  })
}

function tools(s,{side,x,z,w,d}){
  const {box,beam,post}=s
  if(side<0){
    box(x,.013,z,w,.938,d,red)
    box(x,.951,z,w,.088,d,metal)
    for(const sd of [-1,1])for(let j=0;j<4;j++){
      box(x+sd*.761,.098+j*.201,z+d*.5,1.421,.159,.078,0xab2749)
      box(x+sd*.761,.16+j*.201,z+d*.5+.048,.684,.04,.048,chalk)
    }
    box(x,1.161,z-.309,w,1.761,.121,ink)
    for(let i=0;i<11;i++){
      const u=x+(i-5)*.242,h=2.126+.207*(i%2)
      beam([u,1.553,z-.194],[u,h,z-.194],.037,.037,metal)
      box(u,h,z-.197,.156,.099,.096,chalk)
      box(u,1.343,z-.197,.086,.242,.093,i%2?peach:0x7381d4)
    }
  }else{
    for(let i=-1;i<=1;i++){
      const u=x+.971*i
      for(let j=0;j<5+i;j++){
        const y=.029+j*.248
        post(u,y,z,.438,.233,ink,.438,12)
        post(u,y+.07,z,.449,.054,0x383651,.449,12)
        post(u,y+.232,z,.281,.013,metal,.281,12)
        post(u,y+.247,z,.119,.012,ink,.119,12)
      }
    }
    s.panel(sign(s,'MOTOR',sun),x,1.696,z-.189,2.996,.838)
  }
}

function envelope(s,room){
  const {north,south}=room.bounds,{width:w}=room.place
  const {box,panel,glow}=s
  const span=south-north+5,mid=(north+south+5)*.5
  box(0,-.02,north-.151,w,9,.302,0x39344e)
  for(const side of [-1,1]){
    const x=side*w*.5
    box(x,-.043,mid,.261,9,span,0x444662)
    box(x-side*.15,.023,mid,.11,1.23,span,0x232643)
    box(x-side*.166,1.213,mid,.115,.145,span,side>0?ice:pink)
    box(x-side*.169,1.467,mid,.114,.069,span,metal)
    box(x-side*.16,3.62,mid,.111,.14,span,night)
    for(let z=north+1.18;z<south+.4;z+=4.408){
      box(x-side*.123,0,z,.278,5.39,.46,night)
      box(x-side*.241,1.768,z,.149,2.355,.201,ink)
      box(x-side*.349,1.853,z,.066,2.162,.116,chalk)
      glow(x-side*.389,2.776,z,side>0?ice:pink,2.843,1.61)
    }
    const poster=wallPoster(s,side<0)
    for(let z=north+3.36;z<south;z+=8.816)panel(poster,x-side*.178,1.625,z,1.611,1.966,side*Math.PI/2)
  }
  const mainDoor=w<13?4.95:7.48
  box(0,.02,north+.128,mainDoor,3.117,.196,ink)
  for(let j=0;j<18;j++){
    box(0,.164*j+.08,north+.226,mainDoor-.199,.14,.082,j%2?0x596181:0x656984)
    if(j===10||j===11)for(const side of [-1,1])
      box(side*mainDoor*.218,.164*j+.081,north+.282,mainDoor*.296,.138,.041,0x252747)
  }
  for(const side of [-1,1]){
    const x=side*(mainDoor/2+.09)
    box(x,.015,north+.224,.198,3.314,.214,night)
    for(let i=0;i<6;i++)box(x,.161+i*.248,north+.345,.202,.126,.034,sun)
  }
  const logo=sign(s,"RIO'S GARAGE",ice)
  box(0,3.032,north+.291,6.582,1.419,.236,ink)
  panel(logo,0,3.111,north+.435,6.431,1.267)
  glow(0,3.758,north+.571,ice,7.54,.599)
  for(const side of [-1,1])for(let i=0;i<2;i++)
    box(side*(w/4+1.796),3.38+i*.471,north+.073,w/2-3.61,.071,.076,i===0?pink:ice)
  for(let v=north+1.74;v<south+1.36;v+=4.452){
    box(0,5.633,v,w,.36,.318,night)
    for(const side of [-1,1]){
      box(side*w*.269,5.517,v,w*.251,.107,.381,0x565877)
      box(side*w*.269,5.468,v,w*.24,.069,.251,white)
    }
  }
  for(const f of room.fixtures)if(f.type==='equipment')tools(s,f)
}

const white=0xffefd7
export function buildGarage(s,room){
  concrete(s,room)
  envelope(s,room)
}
