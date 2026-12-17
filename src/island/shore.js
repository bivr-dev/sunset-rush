import * as T from 'three'
import {Batch,flat} from '../art.js'
import {TAU} from '../world.js'
import {tree,rock,tuft} from '../marine/keys.js'
import {studio,ink,night,ice,sun,chalk,pink,peach,rect,type,korean,gradient,fade} from '../places/studio.js'
import {palms,rocks} from './terrain.js'
import {radioIsland,radioBoard,channels,booth} from './state.js'

const plum=0x843854,timber=0x9f5650,cedar=0xe8905c,sand=0xffda94

function shoreline(s){
  const {x,z,r}=radioIsland
  // Shallow shoals under the breaking waves. The top ring matches the radius
  // used by swimming, so walking in from the water never leaves a floating step.
  for(const [a,b,y,h,tint] of [
    [25.6,24.38,.059,.001,0x47b8bf],[24.38,23.62,.06,.014,0x99e8cc],
    [23.62,r,.074,.032,0xfee4a2],[r,r-.17,.106,.128,0xfab96e]
  ])s.post(x,y,z,a,h,tint,b,80)
  const texture=s.canvas(480,480,c=>{
    rect(c,0,0,480,480,sand)
    c.save()
    c.globalCompositeOperation='destination-in'
    c.fillStyle='#fff'
    c.beginPath()
    c.arc(240,240,239.7,0,TAU)
    c.fill()
    c.restore()
    c.globalCompositeOperation='source-atop'
    for(let i=0;i<27;i++){
      const u=s.rnd()*400+40,v=s.rnd()*400+40
      fade(c,u,v,55+s.rnd()*70,23+s.rnd()*42,i%2?0xfff4b1:0xe58360,.34)
    }
    for(let j=0;j<4600;j++){
      const x=s.rnd()*480,z=s.rnd()*480
      rect(c,x,z,s.rnd()*3.23+.4,1,j%6===0?0xfaad66:j%2?0xffeda9:0xf5bf73)
    }
  })
  s.floor(texture,x,.236,z,(r-.184)*2,(r-.184)*2)
  for(let k=0;k<3;k++){
    const geom=new Batch(),unit=(a,f)=>[Math.cos(a)*f,0,Math.sin(a)*f]
    for(let i=0;i<238;i++){
      if(s.rnd()<.07+k*.24)continue
      const a=TAU*i/238,b=a+TAU/235
      const size=k===0?.18:s.rnd()*.28+.09
      const d=23.31+k*.89+Math.sin(8*a)*.15
      geom.quad(unit(a,d-size),unit(a,d),unit(b,d),unit(b,d-size),k===2?0xafefdc:0xfffce7)
    }
    const mat=s.own(flat({transparent:true,depthWrite:false}))
    const mesh=new T.Mesh(s.own(geom.geo()),mat)
    s.scene.add(mesh)
    mesh.position.set(x,.128+k*.002,z)
    s.animate((t,dusk)=>{
      const swell=Math.sin(t*1.72-k*1.15)
      mesh.rotation.y=Math.sin(t*.18+k)*.098
      const a=1+swell*.014+Math.sin(t*.21)*.008
      mesh.scale.set(a,1,a)
      mat.opacity=(.68-swell*.22)*(1-dusk*.46)
    })
  }
  for(let i=0;i<91;i++){
    const a=s.rnd()*TAU,d=19.58+s.rnd()*3.03
    const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d
    const col=i%9===0?0xff667e:i%2?0xffb37d:0xfff8cf
    if(i%9===0)for(let j=0;j<5;j++){
      s.beam([u,.247,v],[u+Math.cos(a+j*TAU/5)*.186,.271,v+Math.sin(a+j*TAU/5)*.186],.069,.011,col)
    }
    else s.post(u,.232,v,.046+s.rnd()*.112,.051,col,.03,6)
  }
}
function walkPath(s,a,b,w=.92){
  const yaw=Math.atan2(b.z-a.z,b.x-a.x)
  const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.48)
  for(let j=1;j<n;j++){
    if(j%9===3&&s.rnd()<.3)continue
    const f=j/n
    const x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f
    s.box(x,.236,z,.318,.009+((j%3)*.003),w+s.rnd()*.22,j%4===1?0xe2a06c:0xf0b171,yaw+(s.rnd()-.5)*.117)
    for(const side of [-1,1]){
      const dx=Math.sin(yaw)*w*.38*side,dz=-Math.cos(yaw)*w*.38*side
      s.box(x+dx,.252,z+dz,.046,.008,.04,0xb97958,yaw)
    }
  }
}
function vegetation(s,piece){
  for(const [i,o] of palms.entries()){
    piece(o,.6,tree,140)
    for(let j=0;j<4;j++){
      const a=j*2.399+i
      tuft(s,o.x+.55*Math.cos(a),o.z+.55*Math.sin(a))
    }
    if(i%3===0){
      const u=o.x+.61,v=o.z+.59
      for(let k=0;k<5;k++){
        const a=k*TAU/5
        s.post(u+.117*Math.cos(a),.45,v+.1*Math.sin(a),.089,.1,pink,.068,5)
      }
      s.post(u,.475,v,.072,.088,sun)
    }
  }
  for(const o of rocks){
    rock(s,o)
    for(let i=0;i<5;i++)tuft(s,o.x+o.r*Math.cos(i*1.254),o.z+o.r*Math.sin(i*1.254))
  }
}
function lantern(s,o){
  const {x,z}=o
  s.post(x,.237,z,.112,1.1,timber,.092)
  s.post(x,1.274,z,.146,.069,ink)
  s.post(x,1.343,z,.132,.237,chalk)
  s.post(x,1.57,z,.203,.127,plum,.05,7)
  const glow=s.glow(x,1.438,z,sun,1.96,.9)
  s.shadow(x-.13,z+.09,1.4,1.09,.249)
  s.animate((t,dusk)=>glow.visible=dusk>.1)
}
function dock(s){
  const {x,z}=radioBoard
  for(const sd of [-1,1]){
    const px=x+sd*1.21
    s.box(px,.222,z,.146,2.45,.16,timber)
    s.box(px,2.43,z,.161,.151,.171,ice)
    for(const h of [.64,.73,.82])s.box(px,h,z,.182,.055,.186,sun)
    const cx=152.5+sd*2.32
    s.post(cx,-.22,325.66,.115,1.18,timber)
    s.post(cx,.815,325.66,.145,.17,ink)
    s.post(cx,.985,325.66,.115,.156,ice)
    s.glow(cx,1.014,325.66,ice,2,1)
    s.post(cx,.224,325.4,.342,.133,ink,.33,12)
    s.post(cx,.35,325.4,.227,.032,0x3c364a)
    for(let j=0;j<4;j++)s.box(cx-sd*j*.302,.246,327,.139,.017,.767,ice)
  }
  s.box(x,1.126,z,2.82,1.371,.179,night)
  const sign=s.canvas(196,88,(c,w,h)=>{
    gradient(c,w,h,0x201c4e,0x522763)
    fade(c,90,49,85,53,ice,.21)
    for(const y of [2,82])rect(c,2,y,w-4,3,ice)
    type(c,'RADIO ISLE',98,9,2.8,chalk,{slant:.17})
    korean(c,'라디오 섬',98,43,21,sun)
    for(let i=0;i<3;i++){
      const x=17+57*i
      rect(c,x,58,48,19,channels[i].color)
      type(c,channels[i].id,x+23,61,1.64,ink)
    }
  })
  for(const sd of [-1,1])s.panel(sign,x,1.176,z+sd*.1,2.724,1.229,sd<0?Math.PI:0)
  s.glow(x,2.488,z,ice,4,.34)
}
function gulls(s){
  for(let i=0;i<3;i++){
    const group=new T.Group()
    s.scene.add(group)
    const g=s.own(studio(group))
    g.box(0,0,0,.133,.119,.58,chalk)
    g.box(0,.03,-.31,.132,.107,.164,sun)
    for(const sd of [-1,1]){
      g.beam([0,.035,0],[sd*.556,.207,.11],.104,.071,chalk,4)
      g.beam([sd*.556,.207,.11],[sd*.937,.028,.094],.077,.019,metallic,4)
    }
    g.flush()
    s.animate(t=>{
      const u=t*.174+i*.58,r=19+i*1.17
      group.position.set(177+Math.cos(u)*r,11.42+i*1.1+Math.sin(1.76*u),341+Math.sin(u)*r)
      group.rotation.y=Math.PI-u
      group.rotation.z=.22+Math.cos(3*u)*.118
    })
  }
}
const metallic=0x515071
export function shore(s,piece){
  shoreline(s)
  vegetation(s,piece)
  piece(radioBoard,1.54,dock)
  const split={x:169.31,z:331.38},arc={x:175,z:334.11}
  walkPath(s,{x:165.2,z:327.3},split,1.06)
  walkPath(s,split,arc,1.06)
  walkPath(s,arc,{x:booth.x,z:booth.z-2.5},1.06)
  const ring=channels.flatMap(a=>[a.tape,a.dish])
  const stops=[split,...ring.map(o=>({x:177+(o.x-177)*.85,z:341+(o.z-341)*.85}))]
  for(let i=0;i<stops.length-1;i++)walkPath(s,stops[i],stops[i+1],.537)
  for(const [x,z] of [[166.95,327.56],[170.08,330.41],[173.31,332.3],[171.47,345.8],[183.21,349],[187.18,334.5]])lantern(s,{x,z})
  gulls(s)
}
