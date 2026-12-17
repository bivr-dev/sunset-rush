import * as T from 'three'
import {surface,polygon} from '../../art.js'
import {elevation,random} from '../../world.js'
import {ramps,rampSurface} from '../../stunts.js'
import {Assembly,localCopies} from '../street-kit.js'

const pitch=Math.atan2(1.68,9.2)
const span=Math.hypot(1.68,9.2)

function bridge(){
  const b=new Assembly(),iron=0x423c3e,alloy=0xb5b0a8,red=0xb72e1e
  const y=t=>rampSurface(t)-.095
  for(const s of [-1,1]){
    const x=s*3.37
    b.box(x,.036,.02,.177,.079,9.19,iron)
    b.box(s*3.405,.778,0,.197,.196,span,red,0,0,pitch)
    b.box(s*3.395,.857,0,.202,.037,span,alloy,0,0,pitch)
    for(let i=0;i<8;i++){
      const t=i*1.14-3.46,h=y(t)
      b.box(x,h*.5,-t,.128,h,.112,iron)
      b.box(x,.042,-t,.22,.073,.344,alloy)
      if(i)b.bar([x,.064,-t+1.14],[x,h,-t],.054,red,.054,8)
      if(i>2){
        b.box(x+s*.069,h*.52,-t,.023,.192,.117,red)
        b.box(x+s*.078,h*.52,-t,.014,.074,.087,0xffebc3)
      }
    }
  }
  for(let i=0;i<8;i++){
    const z=i*1.14-4.52
    b.box(0,y(-z),z,6.7,.136,.176,iron,0,0,pitch)
  }
  for(let i=-2;i<=2;i++)b.box(i*1.38,.81,0,.129,.111,span,iron,0,0,pitch)
  b.box(0,.057,-4.504,6.94,.11,.156,iron)
  for(let i=0;i<4;i++){
    const x=-3.356+i*1.678
    b.box(x+1.678,.78,-4.493,.136,1.54,.141,iron)
    b.bar([x,.058,-4.49],[x+1.68,1.55,-4.49],.058,red,.058,8)
    b.bar([x+1.68,.058,-4.426],[x,1.55,-4.426],.048,alloy,.048,8)
  }
  for(let i=0;i<20;i++){
    const x=-3.328+i*.35
    b.box(x,1.571,-4.633,.35,.164,.088,i%2?0xe6432e:0xfff2ce)
  }
  return b.geometry()
}

function plate(){
  const c=surface(768,1024),r=random(17319)
  const ink='#201f1c',amber='#ffb518'
  c.fillStyle='#544f49'
  c.fillRect(0,0,768,1024)
  for(let i=0;i<5000;i++){
    c.fillStyle=i%2?'#12111035':'#efe4d629'
    c.fillRect(r()*768,r()*1024,1+r()*6,1+r()*3)
  }
  for(let x=4;x<768;x+=14)for(let y=0;y<1024;y+=14){
    const s=(x+y)%4?1:-1
    c.strokeStyle='#bfbdbc58';c.lineWidth=1.66
    c.beginPath();c.moveTo(x,y);c.lineTo(x+6,y+s*6);c.stroke()
    c.strokeStyle='#211f2099'
    c.beginPath();c.moveTo(x,y+2);c.lineTo(x+6,y+s*6+2);c.stroke()
  }
  for(const s of [-1,1]){
    const x=s<0?6:682
    c.fillStyle=ink;c.fillRect(x,0,80,1024)
    c.fillStyle='#fff6e8';c.fillRect(x+(s<0?82:-7),0,5,1024)
    for(let i=-1;i<9;i++){
      const a=i*128
      polygon(c,amber,[[x,a-34*s],[x+80,a+34*s],[x+80,a+34*s+64],[x,a-34*s+64]])
    }
  }
  for(const y of [83,386,689]){
    const shape=[[384,y],[621,y+142],[621,y+245],[384,y+104],[147,y+245],[147,y+142]]
    polygon(c,'#191617',shape)
    c.lineJoin='round'
    c.strokeStyle=ink;c.lineWidth=14;c.stroke()
    polygon(c,y===83?amber:'#fff0c8',shape)
    c.strokeStyle='#f5e3c3';c.lineWidth=3;c.stroke()
  }
  for(let i=0;i<10;i++){
    const x=193+r()*65,w=5+r()*21
    c.fillStyle='#19141124'
    c.fillRect(x,0,w,1024);c.fillRect(x+249,0,w,1024)
  }
  for(let y=0;y<1024;y+=128){
    c.fillStyle='#221f1c';c.fillRect(0,y,768,2)
    c.fillStyle='#bca38d';c.fillRect(0,y+2,768,1)
    for(let x=11;x<768;x+=57){
      c.fillStyle=ink;c.fillRect(x,y+6,5,5)
      c.fillStyle='#d9cfba';c.fillRect(x,y+6,4,2)
    }
  }
  for(let i=0;i<9400;i++){
    c.fillStyle=i%2?'#251b1655':'#3b2d2277'
    c.fillRect(r()*768,r()*1024,1+r(),1+r()*5)
  }
  const map=new T.CanvasTexture(c.canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  return map
}

export function stuntRamps(group){
  const sites=ramps.map(({x,z,yaw})=>({x,z,y:elevation(x,z),a:-yaw}))
  const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.64,roughness:.42})
  const steel=localCopies(group,'Launch trusses',bridge(),metal,sites,164)
  const face=new T.PlaneGeometry(7.02,span).rotateX(pitch-Math.PI*.5).translate(0,.89,0)
  const map=plate()
  const mat=new T.MeshStandardMaterial({map,roughness:.65,metalness:.11,emissiveMap:map,emissive:0xffffff})
  const deck=localCopies(group,'Reflective hazard strips',face,mat,sites,164)
  const lamps=new Assembly()
  for(const s of [-1,1])for(let i=0;i<12;i++){
    const t=i*.76-4.18
    lamps.box(s*3.473,rampSurface(t)+.017,-t,.059,.037,.37,i%3?0xffba39:0xfff4d8,0,0,pitch)
  }
  const led=new T.MeshBasicMaterial({vertexColors:true})
  const edges=localCopies(group,'Ramp guide lights',lamps.geometry(),led,sites,164,false)
  return function update({p,low,time,dusk}){
    steel(p,low);deck(p,low);edges(p,low)
    mat.emissiveIntensity=.057+dusk*.41
    led.color.setScalar(1.21+.58*Math.sin(time*6.4)+dusk*.64)
  }
}
