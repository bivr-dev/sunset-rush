import {chalk,pink,sun,night,ink,bark,metal,ice,peach,sand,rect,rgba,type,fade,gradient,sign,circle} from './studio.js'
import {bottle,tin,shelfTones,snacks} from './objects.js'

function glass(c,w,h){
  c.save()
  c.transform(1,0,-.46,1,0,0)
  for(let x=14;x<w+38;x+=47){
    rect(c,x,0,12,h,'#ffffff29')
    rect(c,x+14,0,2,h,'#ffffff2f')
  }
  c.restore()
}

function chiller(s,{x,z,w,d,variant}){
  const {box,panel,glow}=s
  const accent=variant<0?ice:sun
  const drinks=s.canvas(156,96,(c,width,height)=>{
    gradient(c,width,height,0x21425f,0x0d1636)
    for(let j=0;j<5;j++){
      const v=6+j*18
      fade(c,78,v-2,86,19,accent,.45)
      for(let i=0;i<21;i++){
        const u=5+Math.floor(i*7.15),col=shelfTones[(Math.floor(i/3)+j*5)%8]
        const high=j%2===0||i>14
        const y=high?v+4:v+7
        rect(c,u+1,y,5,v+15-y,col)
        rect(c,u+3,y,3,v+14-y,'#110e3740')
        rect(c,u+1,y+3,5,3,chalk)
        rect(c,u+1,y+1,1,4,'#ffffff90')
        if(high)rect(c,u+2,v+1,3,3,col)
        rect(c,u+2,high?v:v+6,3,1,chalk)
      }
      rect(c,0,v+15,156,1,metal)
      rect(c,0,v-4,156,2,accent)
    }
    glass(c,width,height)
  })
  const f=z+d/2
  box(x,0,z,w,3.28,d-.07,night)
  box(x,.17,f,w-.17,.12,.035,metal)
  panel(drinks,x,.49,f,w-.18,2.24)
  panel(sign(s,variant<0?'ICE COLD':'FRESH',accent),x,2.79,f,w-.06,.48)
  for(let i=-1.5;i<=1.5;i++){
    const u=x+w*.317*i
    box(u,.41,f,.071,2.31,.11,metal)
    if(i<1.51&&i>0-1.49)box(u-.075,1.27,f+.108,.044,.48,.064,chalk)
  }
  for(let i=0;i<17;i++)box(x+.194*(i-8),.326,f,.15,.058,.033,ink)
  box(x,.018,f,w,.056,.073,accent)
  glow(x,2.71,f+.095,accent,4.48,.36)
}

function shelves(s,{x,z,w,d,variant}){
  const {box,post,panel,rnd}=s
  const f=z+d/2
  box(x,.08,z,w,1.42,d-.16,0x414767)
  for(let j=0;j<4;j++){
    const y=.15+j*.337
    box(x,y,z,w+.04,.059,d,0xf9ddc8)
    for(const side of [-1,1])for(let i=0;i<12;i++){
      const tone=shelfTones[(Math.floor(i/3)+j*2+(side+1))%8]
      const px=x+side*w*.49,pz=z-d*.45+i*.24
      if(j%2===1){
        box(px,y+.059,pz,.23,.212,.195,tone)
        box(px+side*.01,y+.15,pz,.246,.078,.14,chalk)
        box(px,y+.27,pz,.195,.021,.179,sun)
      }else tin(s,px,y+.059,pz,tone,.077)
    }
    for(let i=0;i<5;i++){
      const color=shelfTones[(j+3+Math.floor(i*.66))%8],u=x+(i-2)*.208
      box(u,y+.059,f-.069,.176,.245,.17,color)
      box(u,y+.13,f+.014,.145,.106,.027,chalk)
      box(u,y+.176,f+.027,.107,.041,.016,sun)
      box(u,y+.02,f+.015,.097,.039,.012,night)
    }
  }
  box(x,1.458,z,w+.054,.063,d,chalk)
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const u=x+(i-1.5)*.245,v=z+(j-.5)*.22+(variant<0?-.65:.72)
    post(u,1.524,v,.076,.18,shelfTones[2*i+j],.104,8)
    post(u,1.704,v,.113,.025,chalk)
  }
  panel(sign(s,variant<0?'SNACKS':'SODA',variant<0?sun:ice),x,1.226,f+.045,w+.03,.31)
}

function newspapers(s,{x,z,w,d}){
  const {box,panel,canvas}=s
  const cover=canvas(72,94,(c,width,height)=>{
    rect(c,0,0,width,height,chalk)
    type(c,'DAILY',36,4,2,ink)
    rect(c,4,22,64,41,0x4a698a)
    circle(c,44,37,11,sun)
    for(let i=0;i<14;i++)rect(c,i*4+7,62,3,-Math.floor(s.rnd()*28),night)
    for(let i=0;i<8;i++)for(const u of [5,36])rect(c,u,66+i*3,28,1,metal)
  })
  box(x,0,z,w,1.12,d,0x256b88)
  box(x,1.12,z,w,.086,d,0x4ac8c8)
  panel(cover,x,.19,z+d/2+.014,.64,.81)
  box(x,.26,z+d/2+.005,.91,.028,.05,sun)
  for(let j=0;j<2;j++){
    box(x,1.206,z+(j-.5)*.87,.68,.15,.76,chalk,.13)
    s.floor(cover,x,1.36,z+(j-.5)*.87,.67,.75,.13)
  }
}

function booth(s,{x,z,w,d,variant}){
  const {box,post}=s
  // Red vinyl, stitched seatbacks, chrome feet and a laminated tabletop.
  for(const sd of [-1,1]){
    const pz=z+sd*(d/2-.394)
    box(x,.023,pz,w-.32,.37,.61,night)
    box(x,.36,pz,w,.21,.82,0xe74665)
    box(x,.536,pz,w-.14,.074,.77,0xff786e)
    box(x,.36,pz+sd*.352,w,.94,.202,0xd73960)
    box(x,1.28,pz+sd*.33,w,.066,.22,peach)
    for(let j=-6;j<=6;j++)box(x+j*.211,.58,pz+sd*.238,.179,.63,.05,j===0?peach:0xfc5271)
    box(x,.41,pz-sd*.415,w,.033,.044,peach)
    for(const dir of [-1,1])box(x+dir*(w/2-.05),.33,pz+sd*.346,.06,.96,.237,metal)
  }
  for(const dir of [-1,1]){
    post(x+dir*.82,.044,z,.235,.07,night)
    post(x+dir*.82,.114,z,.063,.703,metal)
  }
  box(x,.812,z,w-.16,.12,1.08,metal)
  box(x,.932,z,w-.15,.052,1.08,chalk)
  const side=Math.sign(x)
  bottle(s,x+side*.93,.984,z,pink)
  bottle(s,x+side*1.13,.984,z,sun)
  box(x+side*1.05,.984,z+.18,.32,.28,.145,metal)
  box(x+side*1.05,1.254,z+.18,.254,.097,.046,chalk)
  if(variant>0)snacks(s,x-side*.5,.984,z)
}
function menu(s,x){
  const board=s.canvas(116,68,(c,w,h)=>{
    gradient(c,w,h,night,0x4a263e)
    const items=x<0?['BURGER','FRIES','BAGEL']:['SHAKE','SODA','COFFEE']
    type(c,'- SOLANA -',58,6,1.52,sun)
    for(const [i,t] of items.entries()){
      const y=23+i*14
      type(c,t,9,y,1.45,chalk,{align:'left'})
      type(c,'$'+(9-i*2),106,y,1.37,ice,{align:'right'})
      rect(c,10,y+11,w-18,1,'#ffdfae68')
    }
  })
  s.box(x,2.24,-4.88,2.56,1.54,.111,peach)
  s.panel(board,x,2.29,-4.805,2.44,1.444)
}

function rifle({box},x,y,z,speedy=false){
  const stock=speedy?night:bark
  box(x-.446,y-.09,z,.314,.165,.086,stock)
  box(x-.194,y+.013,z,.218,.103,.08,stock)
  box(x+.055,y,z,.351,.146,.109,0x30374b)
  box(x-.01,y-.19,z,.083,.197,.073,night)
  box(x+.179,y-.21,z,.09,.223,.064,metal)
  box(x+.522,y+.051,z,.672,.064,.049,ink)
  box(x+.762,y+.088,z,.063,.075,.05,metal)
  box(x+.328,y+.013,z,.325,.091,.071,stock)
  if(speedy)box(x+.035,y+.157,z,.3,.082,.085,ink)
}

function display(s,{x,z,w,d,variant}){
  const {box,glow,canvas,panel}=s
  const f=z+d/2
  box(x,.01,z,w-.09,.296,d-.12,night)
  box(x,.3,z,w,.61,d-.09,0x303c4c)
  box(x,.91,z,w,.052,d,metal)
  box(x,.962,z,w-.18,.021,d-.185,0x6d6874)
  for(const side of [-1,1]){
    box(x+side*(w/2-.046),.3,f,.088,.61,.093,metal)
    rifle(s,x+side*.84-.089,.645,f-.004,side>0)
    box(x+side*.84,.43,f,.371,.071,.039,sun)
  }
  box(x,.291,f,w,.045,.064,sun)
  glow(x,.56,f+.09,sun,2.54,.37)
  const rack=canvas(144,88,(c,width,height)=>{
    rect(c,0,0,width,height,0x8d655c)
    for(let j=2;j<height;j+=4)for(let i=2;i<width;i+=4)rect(c,i,j,1,1,0x422c3e)
  })
  box(x,.85,-5.064,w-.18,2.69,.17,night)
  panel(rack,x,.92,-4.966,w-.31,2.54)
  for(let i=0;i<4;i++){
    const y=1.291+i*.571
    rifle(s,x-.231,y,-4.884,i%2)
    for(const sd of [-1,1]){
      box(x+sd*1.09,y-.03,-4.871,.37,.13,.093,ink)
      box(x+sd*1.09-.14,y-.22,-4.874,.093,.24,.086,bark)
      box(x+sd*1.09,y+.094,-4.871,.39,.024,.079,metal)
    }
  }
  for(let i=0;i<3;i++){
    const u=x+variant*(1.16-i*.46)
    box(u,.984,z,.39,.196,.26,0x7f8554)
    box(u,1.179,z,.411,.055,.28,0x4c523b)
    box(u,1.019,z+.142,.213,.088,.015,sun)
  }
}

function ammo(s,{x,z}){
  const {box}=s
  for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
    const v=z+(i-1)*.808,y=.021+j*.475
    box(x,y,v,1.31,.407,.736,0x9e8459)
    box(x,y+.391,v,1.36,.084,.752,0x62563d)
    for(const sd of [-1,1])box(x+sd*.442,y,v,.09,.477,.768,0x3b4140)
    box(x,y+.15,v+.37,.275,.139,.014,sun)
    box(x,y+.199,v+.381,.174,.04,.022,night)
  }
}
function target(s,{x,z}){
  const target=s.canvas(64,90,(c,w,h)=>{
    rect(c,0,0,w,h,chalk)
    circle(c,32,16,12,ink)
    rect(c,8,26,48,54,ink)
    for(let i=5;i>=1;i--)circle(c,32,42,4*i,i%2===0?ink:i===1?pink:chalk)
  })
  s.box(x,.05,z,.124,1.04,.153,metal)
  s.panel(target,x,1,z,1.26,1.78)
}

function rack(s,{x,z,w}){
  const {post,box,beam}=s
  for(const sd of [-1,1]){
    const px=x+sd*w*.48
    box(px,.061,z,.151,.093,.94,metal)
    post(px,.121,z,.049,2.099,metal)
  }
  box(x,2.184,z,w,.076,.083,sun)
  for(let i=0;i<12;i++){
    const u=x+(i-5.5)*.262,v=z+(s.rnd()-.5)*.178
    const color=shelfTones[Math.floor(i/2)+(x>0?2:0)]
    beam([u,2.236,z],[u,2.05,v],.022,.023,peach)
    box(u,1.61,v,.24,.45,.74,color,.48)
    box(u,.88+i%3*.067,v,.22,.95,.54,color,.48)
    box(u,1.89,v,.241,.116,.63,chalk,.48)
    box(u+.135,1.438,v+.226,.157,.167,.05,night,.48)
  }
}
function stack(s,{x,z,w,d}){
  const {box}=s
  box(x,.039,z,w,.74,d,0xac705a)
  box(x,.779,z,w+.05,.106,d+.024,chalk)
  for(let i=0;i<4;i++)for(let j=0;j<3+i%2;j++){
    const v=z+(i-1.5)*.498,y=.885+j*.102
    const col=shelfTones[i*2+j%2]
    box(x,y,v,.761,.102,.438,col,j*.018)
    box(x,y+.087,v,.478,.017,.422,chalk)
    box(x,y+.089,v,.393,.02,.42,col)
  }
}

export const retail={chiller,shelves,newspapers,booth,display,ammo,target,rack,stack}

export function shopDetails(s,room){
  switch(room.place.id){
    case 'bank':{
      const proof=s.canvas(144,31,(c,w,h)=>{
        rect(c,0,0,w,h,ink)
        rect(c,3,3,w-6,1,sun)
        rect(c,3,h-4,w-6,1,sun)
        type(c,'BLACKFIN  06',72,8,2,ice)
      })
      s.box(-4.35,2.909,-4.01,3.07,.762,.21,night)
      s.panel(proof,-4.35,2.95,-3.898,2.98,.652)
      s.box(-5.62,.164,-3.916,.47,1.304,.24,ink)
      s.box(-5.62,1.468,-3.916,.58,.17,.39,sun)
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)
        s.box(-5.74+i*.116,1.049+j*.118,-3.779,.085,.078,.057,(i+j)%3?ice:pink)
      const light=s.glow(-5.62,1.34,-3.717,ice,.82,.78)
      s.animate((t,r)=>{light.visible=r.near?.id==='vault'||Math.sin(t*3)>.1})
      break
    }
    case 'diner':
      for(const x of [-3.92,3.92])menu(s,x)
      snacks(s,1.117,.985,-2.344)
      break
    case 'store':
      for(let i=0;i<4;i++)for(let j=0;j<2;j++)tin(s,1+i*.157,.985,-2.33+j*.155,shelfTones[i*2+j],.066)
      break
    case 'wear':
      for(const x of [-2.66,2.66]){
        s.post(x,0,.47,.61,.16,night,.631,18)
        s.post(x,.09,.47,.636,.036,pink,.636,18)
        s.glow(x,.36,.47,pink,1.89,.63)
      }
      break
  }
}
