import * as T from 'three'
import {studio} from '../../places/studio.js'
import {tint,art,painted} from './mesh.js'
import {Fabrication,plating} from './metal.js'

const coating=new Map([
  [0x211a3b,'composite'],[0xffeed4,'ceramic'],[0xffce5d,'interior'],[0x7dffe3,'lamp'],
  [0x8795b4,'alloy'],[0x15142d,'rubber'],[0x934e58,'steel'],[0x9e5b52,'petrol'],
  [0xca7447,'anode'],[0xf28945,'ceramic'],[0x278990,'petrol'],[0xffdfae,'ceramic'],
  [0x974b47,'steel'],[0xc66b4f,'alloy'],[0x11677b,'pool'],[0x25babf,'coil']
])

// Mission props use the original dial, beacon and inventory callbacks. Replace
// the building blocks beneath those callbacks, including nested moving parts.
export function fittings(root,maps,seed=937){
  function enhanced(s){
    const own=s.own,flush=s.flush,b=new Fabrication()
    s.own=x=>own(x?.scene&&x?.flush&&x?.geo?enhanced(x):x)
    s.box=(x,y,z,w,h,d,c,a=0)=>{
      const stock=coating.get(c)??c
      if(Math.min(w,d)>.39&&h>.081)b.panel(x,y+h*.5,z,w,h,d,stock,.097,.029,-a)
      else b.box(x,y+h*.5,z,w,h,d,stock,-a)
    }
    s.beam=(a,v,r,q,c,n=8)=>b.tube(a,v,r,q,coating.get(c)??c,Math.max(n,r>.81?24:r>.26?13:5),true)
    s.post=(x,y,z,r,h,c,q=r,n=10)=>s.beam([x,y,z],[x,y+h,z],r,q,c,n)
    s.geo={
      quad:(a,v,p,d,c=0xffffff,k=1,uv)=>b.quad(a,v,p,d,tint(c,k),uv)
    }
    s.canvas=(w,h,draw)=>{
      const c=art(w*3,h*3)
      c.scale(3,3)
      draw(c,w,h)
      return own(painted(c))
    }
    s.flush=()=>{
      flush()
      if(!b.ix.length)return
      const material=own(plating())
      s.animate((time,dusk)=>material.userData.weather({time,dusk,rain:0}))
      const mesh=b.attach(s.scene,material,'nautical fittings')
      own(mesh.geometry)
    }
    return s
  }
  return enhanced(studio(root,seed))
}

export function shorelineSigns(name,local,accent='#e9a656'){
  const c=art(1024,288)
  const g=c.createLinearGradient(0,0,1024,288)
  g.addColorStop(0,'#095371');g.addColorStop(.55,'#0b1635');g.addColorStop(1,'#322789')
  c.fillStyle=g;c.fillRect(0,0,1024,288)
  c.fillStyle='#63e7ff';c.fillRect(0,0,27,288)
  for(let i=0;i<9;i++)c.fillRect(949+i*14,86+i*13,7,97)
  c.fillStyle=accent;c.fillRect(34,0,51,26);c.fillRect(92,0,24,26)
  c.font='italic 900 119px "Arial Black",sans-serif'
  c.fillStyle='#fbefc9';c.textAlign='center';c.fillText(name,507,150,831)
  c.fillStyle=accent;c.font='800 52px sans-serif';c.fillText(local,512,234,728)
  for(const x of [87,841])c.fillRect(x,212,96,4)
  const map=painted(c)
  return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.568,roughness:.491})
}

export function ironRing(b,x,y,z,r,size,col,n=18,k=5){
  b.grid(n,k,(u,v)=>{
    const q=r+size*Math.cos(v*Math.PI*2)
    return [x+q*Math.cos(u*Math.PI*2),y+size*Math.sin(v*Math.PI*2),z+q*Math.sin(u*Math.PI*2)]
  },col)
}
