import {food,cash} from '../../life/state.js'

const milk=0xf4e8d6,bronze=0xad8053,iron=0x232629,alloy=0xbec4c4
const stock=[
  [0x1a8858,'SURGE','LIME'],[0xc72a19,'RUSH','COLA'],[0xe3a11c,'SOL','ORANGE'],[0x25698c,'PIER','SPRING'],
  [0xb1471c,'CAFE','MOKA'],[0x682459,'JUNE','GRAPE'],[0x243d5c,'HOT','CHIPS'],[0x782317,'BEAN','ROAST']
]
const color=n=>'#'+n.toString(16).padStart(6,'0')

function printed(s){
  const map=s.canvas(768,416,c=>{
    for(const [i,[col,brand,kind]] of stock.entries()){
      c.save()
      c.translate(i%4*192,Math.floor(i/4)*208)
      c.fillStyle=color(col)
      c.fillRect(0,0,192,208)
      c.strokeStyle='#ffe3bc'
      c.lineWidth=2
      c.strokeRect(8,8,176,192)
      c.translate(96,104)
      c.rotate(-.16)
      c.fillStyle='#fff4cc26'
      c.beginPath();c.arc(0,-4,74,0,Math.PI*2);c.fill()
      c.fillStyle='#fff1d2'
      c.font='bold 17px Georgia,serif';c.textAlign='center';c.fillText('AZURE',0,-51)
      c.fillRect(-61,-39,122,2)
      c.font='italic bold 56px Georgia,serif'
      c.fillStyle='#401f13';c.fillText(brand,1,17,163)
      c.fillStyle='#fff9d4';c.fillText(brand,0,13,163)
      c.fillRect(-61,23,122,2)
      c.font='bold 24px sans-serif';c.fillText(kind,0,49)
      c.restore()
    }
  })
  return (id,x,y,z,w,h,yaw=0)=>{
    const u=id%4*.25,v=.5-Math.floor(id/4)*.5
    s.panel(map,x,y,z,w,h,yaw,0xffffff,[u+.006,v+.009,u+.244,v+.491])
  }
}

function header(s,title,sub,tint){
  return s.canvas(544,70,c=>{
    c.fillStyle='#152525';c.fillRect(0,0,544,70)
    c.strokeStyle=color(tint);c.lineWidth=2;c.strokeRect(3,3,538,64)
    c.font='italic 800 40px Helvetica,sans-serif'
    c.fillStyle='#fff2cd';c.fillText(title,21,50,304)
    c.font='bold 24px "Apple SD Gothic Neo",sans-serif'
    c.textAlign='right';c.fillStyle=color(tint);c.fillText(sub,522,44,186)
    c.fillRect(19,54,348,2)
  })
}

function chill(s,f,print){
  const {x,z,w,d,variant}=f
  const {slab,post,box}=s
  const green=variant<0,tint=green?0x83f4d0:0xffb565
  const front=z+d*.5-.231
  const span=(w-.214)/3
  box(x,.021,z-.311,w,3.32,d-.178,iron,0,'metal')
  slab(x,.392,front-.128,w-.13,2.41,.051,0x5d706d,'metal')
  slab(x,.094,front-.086,w-.052,.293,.164,0x28292a,'satin')
  s.panel(header(s,green?'ICE COLD':'FRESH',green?food.soda[0]+' '+cash(food.soda[1]):'오늘 입고',tint),x,2.852,front+.003,w-.098,.441)
  for(let i=0;i<39;i++)slab(x+.0911*(i-19),.155,front+.002,.043,.164,.022,0x67696e,'metal')
  // Individual bottle silhouettes behind three glazed hinged doors.
  for(let row=0;row<5;row++){
    const y=.407+row*.473
    slab(x,y,front-.016,w-.125,.059,.316,alloy,'metal')
    slab(x,y+.011,front+.143,w-.113,.019,.031,row===0?tint:0xbadcdc,'lamp')
    for(let door=0;door<3;door++){
      const n=row===4?6:7
      for(let i=0;i<n;i++){
        const b=row%2===0
        const id=(door+row*2+Math.floor(i/4)+(green?0:2))%6
        const u=x+span*(door-1)+(i-(n-1)*.5)*(span-.143)/n
        const py=y+.06,pz=front+.022
        const col=stock[id][0],r=b?.067:.071
        post(u,py,pz,r,b?.222:.243,col,r,10,'gloss')
        if(b){
          post(u,py+.222,pz,r,.055,col,.026,10,'gloss')
          post(u,py+.277,pz,.028,.044,col,.028,10,'gloss')
          post(u,py+.321,pz,.033,.03,milk)
        }else post(u,py+.242,pz,r,.012,alloy,r,10,'metal')
        print(id,u,py+.038,pz+r+.002,.101,.141)
      }
    }
  }
  for(let j=0;j<4;j++){
    const u=x+(j-1.5)*span
    slab(u,.391,front+.165,.076,2.434,.086,alloy,'metal')
    if(j===3)continue
    slab(u+span*.5,.401,front+.183,span-.078,2.413,.02,0x589ba2,'glass')
    slab(u+.07,.442,front+.159,.015,2.353,.036,0xbbffff,'led')
    for(const h of [1.25,1.825])box(u+.119,h,front+.252,.067,.058,.133,iron,0,'metal')
    post(u+.119,1.259,front+.309,.026,.598,alloy,.026,16,'polish')
  }
  slab(x,.06,front+.093,w,.045,.041,tint,'led')
  s.glow(x,2.78,front+.264,tint,4.144,.311)
}

function aisle(s,f,print){
  const {x,z,w,d,variant}=f
  const {box,slab,post}=s
  const front=z+d/2
  box(x,.047,z,w-.156,1.439,d-.34,iron,0,'metal')
  for(let row=0;row<4;row++){
    const y=.128+row*.348
    slab(x,y,z,w+.079,.045,d+.008,milk,'satin')
    slab(x,y+.004,front+.016,w+.066,.031,.022,bronze,'metal')
    for(const side of [-1,1]){
      slab(x+side*(w*.5+.043),y+.004,z,.019,.032,d,bronze,'metal')
      for(let i=0;i<12;i++){
        const col=(Math.floor(i/3)+row*2+(side>0?3:0))%8
        const u=x+side*w*.452,pz=z-d*.417+i*.217
        if(row%2){
          slab(u,y+.046,pz,.187,.256,.169,stock[col][0],'satin')
          slab(u,y+.296,pz,.194,.019,.175,milk,'satin')
        }else{
          post(u,y+.047,pz,.091,.238,stock[col][0],.089,10,'gloss')
          post(u,y+.28,pz,.089,.017,alloy,.089,10,'metal')
        }
        print(col,u+side*.097,y+.062,pz,.152,.198,-side*Math.PI/2)
      }
    }
    for(let i=0;i<5;i++){
      const col=(row+Math.floor(i*.738)+(variant<0?4:0))%8
      const u=x+(i-2)*.212
      slab(u,y+.046,front-.058,.189,.267,.172,stock[col][0],'satin')
      slab(u,y+.302,front-.063,.194,.014,.183,milk,'satin')
      print(col,u,y+.053,front+.033,.182,.244)
    }
  }
  slab(x,1.514,z,w+.103,.057,d+.019,alloy,'metal')
  const side=variant<0
  const key=side?'burger':'soda'
  const label=header(s,side?'SNACKS':'SODA',food[key][0]+' '+cash(food[key][1]),side?0xffd98b:0x91ede0)
  box(x,1.579,z,.065,.328,1.853,iron)
  slab(x,1.573,z,1.2,.343,.066,0x184533,'metal')
  s.panel(label,x,1.596,z+.042,1.168,.269)
  for(const a of [-1,1])for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const id=(a<0?4:0)+Math.floor(i/2)+(side?0:1)
    const u=x+(i-2)*.216,pz=z+a*(.548+.219*j)
    post(u,1.578,pz,.086,.227,stock[id][0],.086,10,'gloss')
    post(u,1.804,pz,.086,.016,alloy,.086,10,'metal')
    if(j===2&&a>0)print(id,u,1.607,pz+.088,.124,.162)
  }
}

export function provisions(s,room){
  const print=printed(s)
  for(const f of room.fixtures){
    if(f.type==='chiller')chill(s,f,print)
    if(f.type==='shelves')aisle(s,f,print)
  }
}

export function cashPoint(s,{x,z,w,d}){
  const front=z+d/2-.23
  const legend=s.canvas(248,204,c=>{
    c.fillStyle='#083047';c.fillRect(0,0,248,204)
    c.fillStyle='#66efd2';c.fillRect(5,5,238,47)
    c.fillStyle='#123145';c.font='italic 900 34px Helvetica';c.fillText('AZURE',15,42)
    c.textAlign='center'
    c.fillStyle='#eaf9ec'
    c.font='600 19px "Apple SD Gothic Neo",sans-serif'
    c.fillText('현금 입출금',124,101)
    c.fillStyle='#39d7b2'
    c.fillRect(44,122,160,3)
    for(let i=0;i<4;i++)for(const side of [0,1])c.fillRect(9+side*212,71+30*i,18,7)
    c.font='700 17px monospace';c.fillText('24  HOURS',124,158)
    c.fillStyle='#cff2de';c.fillRect(44,176,160,2)
  })
  s.panel(legend,x,1.168,front+.006,w-.345,.79)
  s.slab(x,1.164,front+.012,w-.338,.809,.006,0x88cfcd,'glass')
  const handle=z+.649
  s.box(x,.375,handle,.871,.213,.056,0x383a3d,0,'metal')
  s.slab(x,.479,handle+.036,.661,.033,.032,0x101518,'satin')
  for(const side of [-1,1])s.orb(x+side*.389,.477,handle+.038,.018,.018,.009,alloy,'metal')
  s.slab(x,.576,handle+.036,.65,.018,.032,0xc4f4f9,'led')
}

export function dining(s,room){
  const {box,post,orb,loop}=s
  for(const dir of [-1,1]){
    const west=dir===-1
    const menu=s.canvas(414,246,(c,w,h)=>{
      const background=c.createLinearGradient(0,0,0,h)
      background.addColorStop(0,'#1a2629');background.addColorStop(1,'#362d29')
      c.fillStyle=background;c.fillRect(0,0,w,h)
      c.lineWidth=2;c.strokeStyle='#d4aa77';c.strokeRect(6,6,w-12,h-12)
      c.textAlign='center';c.font='italic bold 36px Georgia,serif'
      c.fillStyle='#f5cd8e';c.fillText(west?'House Menu':'Take Away',w*.5,49)
      c.fillRect(34,58,w-68,1.65)
      for(const [i,id] of ['taco','meal','soda'].entries()){
        const [name,price]=food[id]
        c.textAlign='left'
        c.fillStyle='#ffefd9'
        c.font=west?'bold 30px Georgia,serif':'bold 30px "Apple SD Gothic Neo",sans-serif'
        const y=106+49*i
        c.fillText(west?['Fish tacos','Catch of the day','Lime soda'][i]:name,39,y,245)
        c.textAlign='right'
        c.fillStyle='#8effcf';c.font='bold 33px Georgia,serif'
        c.fillText(cash(price),371,y)
        c.fillStyle='#dfc49462';c.fillRect(36,y+11,w-72,1.65)
      }
    })
    const x=3.92*dir
    s.panel(menu,x,2.278,-4.793,2.473,1.47)
    for(const side of [-1,1])for(const y of [2.322,3.691])orb(x+side*1.181,y,-4.779,.021,.021,.009,bronze,'metal')
  }
  for(const f of room.fixtures)if(f.type==='booth'){
    const {x,z,w,d}=f,side=Math.sign(x)
    const tx=x+side*.413
    box(x,.979,z,w-.141,.028,1.092,0xfbeede,0,'marble')
    for(const dir of [-1,1]){
      const pz=z+dir*(d*.5-.394)
      const stripe=pz+dir*.454
      s.slab(x,1.214,stripe,w-.086,.023,.025,alloy,'polish')
      s.slab(x,.461,stripe,w-.086,.022,.025,alloy,'polish')
      for(let j=0;j<13;j++){
        const u=x+(j-6)*.211
        box(u,.504,stripe+dir*.017,.176,.673,.046,j===6?0x9e3729:0x8e2323,0,'leather')
        orb(u,.833,stripe+dir*.042,.017,.017,.012,0x7e140f,'gloss')
      }
      for(const k of [-1,1])orb(x+k*(w/2-.061),1.248,stripe+dir*.021,.035,.034,.014,alloy,'polish')
      const u=x+side*.725,v=z+dir*.106
      post(u,1.007,v,.053,.124,dir<0?0xeadecb:0x4e3830,.044,12,'gloss')
      post(u,1.133,v,.049,.034,alloy,.043,12,'metal')
    }
    post(tx,1.007,z-.063,.17,.015,milk,.179,18,'gloss')
    post(tx,1.023,z-.063,.085,.126,milk,.111,18,'gloss')
    post(tx,1.151,z-.063,.092,.008,0x502418,.092,18,'gloss')
    loop(tx+.106,1.096,z-.063,.044,milk,'gloss')
    const ux=x-side*.061
    box(ux,1.007,z+.129,.297,.013,.397,milk,.077,'fabric')
    box(ux,1.023,z+.119,.269,.009,.316,0xb12d25,.077,'fabric')
    box(ux,1.035,z+.133,.049,.016,.374,alloy,.077,'polish')
  }
}

