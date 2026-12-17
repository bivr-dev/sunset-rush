import * as T from 'three'
import {Batch,flat} from '../art.js'
import {TAU} from '../world.js'
import {chalk,ink,night,ice,sun,pink,metal,peach,rect,type,circle,gradient,fade,sign} from './studio.js'
import {bottle,shelfTones} from './objects.js'

const purple=0x7f4cff,cyan=0x3de6ff
const screens=['JET','FLUX','LUNA','FUSE','VOLT','ION']
const trim=[pink,ice,sun,0xfe67ae,cyan,0x94ed4b]

function cabinet(s,{x,z,w,d,variant:i}){
  const {box,panel,post,glow}=s
  const f=z+d/2,col=trim[i]
  box(x,0,z-.12,w,2.226,d-.24,night)
  box(x,.045,z,w-.08,.843,d,ink)
  box(x,.115,f,w-.216,.072,.031,col)
  box(x,.422,f,.245,.271,.042,0x363553)
  box(x,.49,f+.028,.072,.107,.017,pink)
  box(x,.918,z,w,.111,d,col)
  box(x,1.042,z,w,.041,d+.075,night)
  post(x-.263,1.083,f-.16,.031,.159,chalk)
  post(x-.263,1.222,f-.16,.077,.087,pink)
  for(let j=0;j<3;j++)post(x+.076+j*.11,1.083,f-.134-.04*(j%2),.043,.045,trim[(i+j)%6])
  const screen=s.canvas(60,52,(c,width,height)=>{
    gradient(c,width,height,0x130c2f,0x543079)
    if(i%3===0){
      for(let j=0;j<3;j++)for(let k=0;k<6;k++){
        const v=4+j*8,u=5+k*9
        rect(c,u,v,5,5,trim[(j+i)%6])
        rect(c,u-1,v+2,7,2,col)
        rect(c,u+1,v+1,3,1,ink)
      }
      for(let j=0;j<3;j++)rect(c,30,23+j*7,2,4,sun)
      rect(c,25,43,11,4,ice)
      rect(c,29,39,3,6,chalk)
    }else if(i%3===1){
      circle(c,30,15,10,sun)
      rect(c,0,21,width,31,0x26578c)
      for(let j=0;j<31;j++){
        rect(c,26-j,21+j,8+2*j,1,night)
        rect(c,25-j,21+j,2,1,pink)
        rect(c,33+j,21+j,2,1,pink)
        if(j%8<4)rect(c,29,21+j,2,1,chalk)
      }
      rect(c,18,38,15,9,col)
      rect(c,20,37,10,5,cyan)
      rect(c,21,44,9,2,ink)
    }else{
      for(let j=0;j<18;j++)for(let k=0;k<11;k++){
        if(s.rnd()<.31||j<4)continue
        const u=k*5+3,v=j*2+9
        rect(c,u,v,4,2,trim[(k+j*3)%6])
      }
      type(c,'GO!',30,3,1.6,col)
    }
    for(let y=0;y<height;y+=2)rect(c,0,y,width,1,'#17102f45')
  })
  panel(screen,x,1.196,f-.221,.819,.656)
  for(const sd of [-1,1])box(x+sd*.464,1.133,f-.178,.053,1.114,.206,col)
  box(x,1.92,z,w,.403,d,ink)
  panel(sign(s,screens[i],col),x,1.96,f+.028,w,.332)
  glow(x,1.54,f-.073,col,1.82,1.07)
}

function airhockey(s,{x,z,w,d,variant}){
  const {box,post}=s
  for(const sd of [-1,1]){
    box(x+sd*.926,.04,z,.243,.706,1.24,ink)
    box(x+sd*.93,.09,z,.254,.106,1.252,variant>0?pink:cyan)
  }
  box(x,.696,z,w,.198,d,0x423d83)
  box(x,.77,z,w+.01,.057,d+.01,variant>0?pink:cyan)
  const top=s.canvas(124,70,(c,width,height)=>{
    rect(c,0,0,width,height,0x28205f)
    for(let i=2;i<124;i+=4)for(let j=2;j<70;j+=4)rect(c,i,j,1,1,0x151337)
    for(const u of [0,62,124]){
      const tint=u<62?cyan:u===62?chalk:pink
      circle(c,u,35,19,tint)
      circle(c,u,35,18,0x363571)
      if(u!==62)fade(c,u,35,51,44,tint,.41)
    }
    rect(c,61,0,1,height,ice)
    circle(c,62,35,13,0xd32e88)
    for(let i=0;i<6;i++)rect(c,48,34+i*2,28,1,0x4c2191)
    type(c,'96',62,30,1.65,chalk,{slant:.26})
    type(c,'WAVE',62,6,1.2,cyan)
    type(c,'PUCK',62,56,1.2,pink)
  })
  s.floor(top,x,.899,z,w,d)
  for(const sd of [-1,1]){
    const tint=sd>0?pink:cyan
    box(x,.898,z+sd*d*.485,w,.142,.082,ink)
    box(x+sd*(w/2-.051),.898,z,.113,.142,d,metal)
    box(x+sd*(w/2-.051),.899,z,.136,.149,.72,ink)
    for(const edge of [-1,1]){
      box(x+sd*.651,1.041,z+edge*d*.485,1.24,.013,.054,tint)
      box(x+sd*1.32,1.041,z+edge*.56,.061,.017,.372,tint)
    }
    post(x+sd*.83,.903,z+sd*.24,.169,.062,tint)
    post(x+sd*.83,.964,z+sd*.24,.121,.013,chalk)
    post(x+sd*.83,.973,z+sd*.24,.073,.135,tint)
    s.glow(x+sd*1.31,1.03,z,tint,1.28,.39)
  }
  post(x-.18,.9,z-.244,.081,.034,sun)
  post(x-.18,.935,z-.244,.052,.009,chalk)
}
function speaker(s,{x,z,w,d}){
  const {box,beam}=s,f=z+d/2
  box(x,.067,z,w,2.163,d,ink)
  for(const y of [.615,1.633])for(const [a,b,r,col] of [[0,.037,.465,pink],[.04,.076,.429,night],[.08,.102,.33,0x4e466d],[.11,.144,.174,ink]]){
    beam([x,y,f+a],[x,y,f+b],r,r,col,16)
  }
  for(const sd of [-1,1])box(x+sd*.52,.14,f,.018,2,.018,metal)
}
function boothDJ(s,{x,z,w,d}){
  const {box,post,panel}=s
  box(x,.016,z,w,.965,d,night)
  for(let i=0;i<4;i++)box(x,.194+i*.176,z+d/2,w,.067,.032,i%2?purple:pink)
  panel(sign(s,'DJ',ice),x,.244,z+d/2+.047,1.32,.51)
  box(x,.968,z,w,.049,d,ice)
  box(x,1.015,z,w,.068,d,ink)
  for(const sd of [-1,1]){
    const u=x+sd*.974
    post(u,1.081,z,.536,.052,metal,.536,20)
    post(u,1.133,z,.481,.024,ink,.481,20)
    post(u,1.156,z,.18,.018,sd>0?ice:pink)
    post(u,1.173,z,.03,.021,chalk)
    s.beam([u+sd*.405,1.162,z-.24],[u+sd*.255,1.182,z+.176],.023,.023,metal)
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)
      box(x+sd*(.093+i*.098),1.085,z+.354-j*.176,.061,.052,.091,trim[(i*2+j)%6])
  }
}
function bar(s,{x,z,w,d}){
  const {box,glow}=s
  box(x,.05,z,w,.89,d,ink)
  for(let j=0;j<5;j++)box(x,.12+j*.14,z+d/2,w,.024,.035,purple)
  box(x,.93,z,w,.041,d,pink)
  box(x,.971,z,w,.081,d,night)
  for(let j=0;j<2;j++){
    for(let i=0;i<5;i++)bottle(s,x+(i-2)*.232+j*.13,1.052,z-.28+j*.22,shelfTones[(i+j*2)%8])
  }
  glow(x,1,z+d/2+.05,pink,3.82,.46)
}

// All illuminated panels share a single dynamic vertex buffer, even in the club.
function lights(s,room,club){
  const g=new Batch(),dots=[],tint=new T.Color()
  if(club){
    for(let j=0;j<7;j++)for(let i=-5;i<=5;i++){
      g.ground(i*.807,.013,j*.712-1.21,.752,.656)
      dots.push({tone:(i+j*2+12)%6,phase:Math.hypot(i,j-3)*-.96,brightness:.76})
    }
  }
  for(const sd of [-1,1]){
    for(let i=0;i<18;i++){
      const x=sd*(2.63+i*(room.bounds.x-3.19)/18)
      for(let j=0;j<6;j++){
        const y=2.286+j*.235
        g.quad([x,y,-5.171],[x+.149,y,-5.171],[x+.149,y+.164,-5.171],[x,y+.164,-5.171])
        dots.push({tone:[4,4,1,2,3,0][j],phase:i*.712+sd,brightness:1,level:j})
      }
    }
  }
  const geometry=s.own(g.geo()),color=geometry.getAttribute('color')
  color.setUsage(T.DynamicDrawUsage)
  s.scene.add(new T.Mesh(geometry,s.own(flat())))
  s.animate(t=>{
    const beat=t*TAU*(club?2:.72)
    dots.forEach(({tone,phase,brightness,level},i)=>{
      const bright=level==null?.31+.24*Math.cos(beat+phase):level<(3+2.12*Math.cos(beat+phase)+.79*Math.sin(beat*.42+phase))?1:.072
      tint.set(trim[tone]).multiplyScalar(bright*brightness)
      for(let j=0;j<4;j++)color.setXYZ(i*4+j,tint.r,tint.g,tint.b)
    })
    color.needsUpdate=true
  })
}

export function nightlife(s,room){
  const {id}=room.place
  const club=id==='club'
  if(id==='arcade'||club){
    lights(s,room,club)
    for(const sd of [-1,1]){
      const x=sd*(room.bounds.x*.64)
      s.box(x,2.15,-5.22,room.bounds.x-2.86,1.63,.068,ink)
      s.glow(x,2.719,-4.86,sd>0?cyan:pink,4.72,1.09)
    }
    if(club){
      const ball=s.own(new T.IcosahedronGeometry(.382,1)),scene=s.scene
      const colors=[]
      for(let i=0;i<ball.attributes.position.count;i+=3){
        const c=new T.Color([ice,pink,cyan,peach,chalk,purple][s.rnd()*6|0])
        for(let j=0;j<3;j++)colors.push(c.r,c.g,c.b)
      }
      ball.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      const obj=new T.Mesh(ball,s.own(flat()))
      obj.position.set(-2.22,3.716,-.07)
      scene.add(obj)
      s.beam([-2.22,3.72,-.07],[-2.22,5.45,-.07],.016,.016,metal)
      s.glow(-2.22,3.72,.04,pink,2.62,1)
      const points=[]
      for(let j=0;j<9;j++)points.push(s.glow(0,.17,0,trim[j%6],2.3,1.1))
      s.animate(t=>{
        obj.rotation.y=t*1.72
        for(let j=0;j<points.length;j++)points[j].position.set(Math.cos(t*.95+j*2.43)*5.43,.33,Math.sin(t*.714+j*.764)*2.82)
      })
    }
  }
}

export const leisure={cabinet,airhockey,speaker,boothDJ,bar}
