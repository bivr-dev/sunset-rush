function taper(m,x,y,z,radius,top,height,color,n=12) {
  const point=(i,r,h)=>[x+Math.sin(i*Math.PI*2/n)*r,y+h,z+Math.cos(i*Math.PI*2/n)*r]
  for(let i=0;i<n;i++) {
    const side=Math.round((i+.5)*4/n)%4
    const a=point(i+1,top,height), b=point(i,top,height)
    m.quad(point(i,radius,0),point(i+1,radius,0),a,b,side,color)
    const center=[x,y+height,z]
    if(top) m.quad(b,a,center,center,4,color)
  }
}

export function tank(m,x,y,z) {
  for(const i of [-1,1]) for(const j of [-1,1]) m.box(x+i*1.46,y,z+j*1.46,.27,2.84,.27,'#493453')
  m.box(x,y+2.78,z,4.25,.32,4.25,'#5d3a55')
  taper(m,x,y+3,z,2.36,2.36,3.98,'#a65c54')
  for(let i=0;i<4;i++) taper(m,x,y+3.26+i*1.15,z,2.42,2.42,.16,'#4b3049')
  taper(m,x,y+6.95,z,2.64,.28,1.29,'#78435b')
  for(const i of [-1,1]) m.box(x+i*.45,y,z+2.51,.1,7.31,.1,'#4d344f')
  for(let i=1;i<16;i++) m.box(x,y+i*.47,z+2.51,.95,.1,.1,'#4d344f')
}

export function stacks(m,lot,y) {
  const {x,z}=lot
  for(const dx of [-3,3]) {
    taper(m,x+dx,y,z,2.68,2.05,5.46,'#786379')
    for(let i=0;i<5;i++) {
      const r=1.84-i*.18
      taper(m,x+dx,y+5.42+i*3.37,z,r,r-.18,3.37,i%2 ? '#a94746' : '#f4c496')
    }
    taper(m,x+dx,y+22.2,z,1.12,1.14,.68,'#413149')
    m.box(x+dx+.91,y+22.79,z,.19,.32,.19,'#ff4146')
  }
}

function truss(m, x, y, z, length, h, n, color) {
  for(let i=0;i<2;i++) m.box(x,y+i*h,z,length,.24,.32,color)
  for(let i=0;i<n;i++) {
    const x0=x-length/2+i*length/n, x1=x0+length/n
    const a=y+(i%2 ? h : 0), b=y+(i%2 ? 0 : h)
    const p=[x0,a,z],q=[x1,b,z],s=[x1,b+.3,z],t=[x0,a+.3,z]
    m.quad(p,q,s,t,0,color)
    m.quad(q,p,t,s,2,color)
  }
}

export function crane(m,lot,y) {
  const x=lot.x-3, z=lot.z, paint='#ed9b37'
  m.box(x,y,z,6,2,6,'#77516a')
  for(const i of [-1,1]) for(const j of [-1,1]) m.box(x+i*1.67,y,z+j*1.67,.48,18.8,.48,paint)
  for(let i=1;i<=5;i++) m.box(x,y+3.34*i,z,3.94,.27,3.94,'#ce6031')
  for(const dz of [-1.67,1.67]) {
    for(let i=0;i<5;i++) truss(m,x,y+3.34*i,z+dz,3.42,3.34,1,paint)
    truss(m,x+2.92,y+18.76,z+dz,lot.w-1,1.75,9,paint)
  }
  m.box(x,y+18.62,z,5.6,.46,4.86,'#9d4b42')
  m.box(x-5.15,y+18.66,z,4.5,3.08,3.24,'#814558')
  m.box(x+.54,y+20.41,z,3,2.82,3.7,'#255174')
  m.box(x+.54,y+22.78,z,3.56,.46,4.19,paint)
  m.box(x+8.3,y+18.64,z,2.34,2.16,3.56,'#b66d40')
  for(const dz of [-.8,.8]) m.box(x+8.3,y+10.2,z+dz,.12,8.68,.12,'#51324d')
  m.box(x+8.3,y+10,z,1.24,.94,2.66,paint)
  m.box(x+8.3,y+9.1,z,.29,.93,.26,'#493453')
}

export function cornerFins(m,lot,top,s) {
  const x=lot.x+lot.w/2-1.86,z=lot.z+lot.d/2-1.86
  for(let j=0;j<4;j++) {
    const size=3.68-.68*j
    m.box(x,top+j*.93,z,size,1.1,size,s.trim)
    m.box(x,top+j*.93+.74,z,size+.14,.21,size+.14,s.accent)
  }
  taper(m,x,top+3.91,z,.36,.2,2.1,s.trim)
  taper(m,x,top+5.95,z,.65,.2,.51,'#ffe187')
}

export function flowerBoxes(f,u,y,n) {
  for(let i=0;i<n;i++) {
    const left = (i%2===0 ? -1 : 1)
    const x=u+left*2.18,h=y+i*3.4+.4
    f.box(x,h,1.39,1.87,.48,.36,'#975061')
    f.box(x,h+.4,1.4,1.97,.12,.43,'#e99a73')
    f.panel(x,h+.48,1.39,2.17,.81,'leaves'+(i%2))
  }
}
