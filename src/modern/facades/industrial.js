import {finish as mat} from './mesh.js'

export const steel='#6c8094',silver='#adc1d1',nickel='#48495a',carbon='#161a2b',black='#080b18'
export const shell='#943344',red='#ff1b3d',pink='#ff217d',gold='#ff762b',ice='#28f4ff',milk='#ffddac'
const tau=Math.PI*2

// Cross section perpendicular to the local z or x direction, with a single
// outward cap. Use these for sloping cantilevers and chamfered rail covers.
function extrusion(f,row,lo,hi,orientation,col,finish,cap,col2){
  const point=orientation?(p,d)=>[d,p[0],p[1]]:(p,d)=>[p[0],p[1],d]
  const start=row.map(p=>point(p,lo)),end=row.map(p=>point(p,hi))
  for(let i=0;i<row.length;i++){
    const j=(i+1)%row.length
    f.square(start[i],start[j],end[j],end[i],col,finish)
  }
  for(let i=1;i+1<row.length;i+=2){
    const k=Math.min(i+2,row.length-1)
    f.square(end[0],end[i],end[i+1],end[k],col2||col,finish)
    if(cap)f.square(start[0],start[k],start[i+1],start[i],col2||col,finish)
  }
}

export function cut(f,x,y,z,w,h,d,c,col,finish=mat.shield){
  const r=x+w*.5,l=r-w,k=y+h
  const a=Math.min(c,w*.493,h*.493)
  extrusion(f,[[l+a,y],[r-a,y],[r,y+a],[r,k-a],[r-a,k],[l+a,k],[l,k-a],[l,y+a]],
    z-d,z,false,col,finish,false)
}

export function ramp(f,x,w,profile,col,finish=mat.shield,other){
  extrusion(f,profile,x-.5*w,x+.5*w,true,col,finish,true,other)
}

export function strut(f,a,b,width,depth,color,finish=mat.alloy,seed=0){
  const dx=b[0]-a[0],dy=b[1]-a[1],mul=.5*width/(Math.hypot(dx,dy)||1)
  const p=(v,s,h=0)=>[v[0]-dy*mul*s,v[1]+dx*mul*s,v[2]-h]
  const l=p(a,-1),r=p(b,-1),t=p(b,1),u=p(a,1)
  f.square(l,r,t,u,color,finish,seed)
  if(depth<=0)return
  const L=p(a,-1,depth),R=p(b,-1,depth),T=p(b,1,depth),U=p(a,1,depth)
  f.square(L,R,r,l,color,finish,seed)
  f.square(U,u,t,T,color,finish,seed)
  f.square(T,t,r,R,color,finish,seed)
  f.square(U,L,l,u,color,finish,seed)
}

// Convex rings and blade vanes share local coordinates with the shop batch.
export function ring(f,x,y,z,outer,inner,depth,color,kind=mat.alloy,power=0,n=20){
  const p=(i,r,d=0)=>[x+r*Math.cos(i*tau/n),y+r*Math.sin(i*tau/n),z-d]
  for(let i=0;i<n;i++){
    const a=p(i,outer),b=p(i+1,outer),c=p(i+1,inner),d=p(i,inner)
    f.square(a,b,c,d,color,kind,power)
    if(depth>0){
      f.square(p(i,outer,depth),p(i+1,outer,depth),b,a,color,kind,power)
      if(inner>0)f.square(c,p(i+1,inner,depth),p(i,inner,depth),d,color,kind,power)
    }
  }
}

export function turbine(f,u,y,z,r,color,high=true){
  const n=high?24:12
  ring(f,u,y,z,r,r*.839,r*.22,steel,mat.alloy,0,n)
  ring(f,u,y,z-.024,r*.849,r*.775,0,color,mat.led,1.288,n)
  ring(f,u,y,z-.062,r*.785,0,0,black,mat.fret,0,n)
  const axle=f.origin(u,y,z)
  const side=f.side%2,origin=axle[side?2:0]
  const rate=side+(Math.abs(.617*u+.336*y)%1)*.651
  for(let i=0;i<10;i++){
    const p=(a,b,d)=>[u+r*Math.cos(i*tau/10+a)*b,y+r*Math.sin(i*tau/10+a)*b,z+d]
    f.square(p(0,.155,-.018),p(.11,.766,-.031),p(.48,.746,-.045),p(.61,.154,.035),i%2?nickel:steel,mat.rotor,rate,[origin,y,origin,y])
  }
  ring(f,u,y,z+.045,r*.263,0,.071,carbon,mat.alloy,0,10)
  ring(f,u,y,z+.048,r*.127,0,.0,color,mat.tube,.991,10)
  if(!high)return
  ring(f,u,y,z+.011,r*.956,r*.911,.014,carbon,mat.alloy,0,n)
  for(let i=0;i<4;i++){
    const a=i*Math.PI*.5+.39
    strut(f,[u+Math.cos(a)*r*.211,y+Math.sin(a)*r*.211,z+.046],[u+Math.cos(a)*r*.887,y+Math.sin(a)*r*.887,z+.017],.053,.033,carbon)
  }
}

export function conduit(f,path,r,col,finish=mat.alloy,segs=6,power=0){
  let prev
  for(let i=0;i<path.length;i++){
    const p=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
    const dx=b[0]-a[0],dy=b[1]-a[1],h=Math.hypot(dx,dy)
    if(h<.00001)continue
    const next=[]
    for(let j=0;j<segs;j++){
      const angle=j*tau/segs,cos=r*Math.cos(angle)/h
      next.push([p[0]-dy*cos,p[1]+dx*cos,p[2]+r*Math.sin(angle)])
    }
    if(prev){
      for(let j=0;j<segs;j++){
        const k=(j+1)%segs
        f.square(prev[j],prev[k],next[k],next[j],col,finish,power)
      }
    }
    prev=next
  }
}

export function festoon(f,start,end,bow,r,col=carbon,segments=8){
  const path=[]
  for(let i=0;i<=segments;i++){
    const t=i/segments
    path.push(start.map((s,k)=>s+(end[k]-s)*t-(k===1?bow*4*t*(1-t):0)))
  }
  conduit(f,path,r,col,mat.alloy,4)
}

export function screen(f,art,id,x,y,z,w,h,gain=1,finish=mat.media){
  f.panel(x,y,z,w,h,'#ffffff',finish,gain,art.screen(id))
}

