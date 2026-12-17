import * as T from 'three'

// Tailored, corrugated fabric, drawn as a single shared instanced mesh. The
// waist, shoulders, collar and hanging sleeves follow the width of this shell.
export function hangingJacket(){
  const pos=[],uv=[],index=[]
  const rings=[[-.5,.443,.357],[-.447,.484,.462],[-.26,.474,.47],[-.055,.467,.483],[.163,.488,.5],[.286,.5,.489],[.361,.481,.367],[.465,.182,.281],[.5,.164,.237]]
  const count=28
  for(let row=0;row<rings.length;row++){
    const [y,w,d]=rings[row]
    for(let j=0;j<count;j++){
      const a=j*2*Math.PI/count
      const i=row*count+j,n=row*count+(j+1)%count
      const v=Math.sin(a)
      const flute=Math.sin(a*10+1.13*y)*(.087-y*.099)+.036*Math.sin(a*7-y*4.4)
      pos.push(Math.cos(a)*w,y+.013*Math.sin(8*a)*(.5-y),v*d*(1+flute))
      uv.push(j/count,y+.5)
      if(row)index.push(i-count,i,n,n,n-count,i-count)
    }
  }
  const last=(rings.length-1)*count
  for(let j=1;j<count-1;j++)index.push(0,j,j+1,last,last+j+1,last+j)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

const ink=0x10172e,white=0xd4ddd7,steel=0x7e8da1,red=0xae1538
const tints=[
  [0x242a42,0xb81e44,white],[red,0xd6dbe3,0x251d2a],[0x253956,0x14798a,0x86ebde],[0xddd4b1,ink,0xe25422],
  [0x172132,0xb4bbd3,red],[0x451f43,0x15172b,0xff3378],[0x175575,0x213663,white],[0x952f28,0xcf7945,ink]
]

function garment(s,x,z,i,yaw){
  const [fabric,arm,tag]=tints[i]
  const dx=Math.cos(yaw),dz=Math.sin(yaw)
  const y=1.025-.052*(i%3)
  const pt=(u,h,v)=>[x+dx*u-dz*v,y+h,z+dz*u+dx*v]
  const strip=(u,h,v,w,a,d,c,mat='fabric')=>s.slab(...pt(u,h,v),w,a,d,c,mat,yaw)
  const armBand=(a,b,r,t,c)=>s.beam(a,b,r,t,c,12,'fabric')
  s.post(x,y+1.057,z,.017,2.344-y-1.057,steel,.017,8,'polish')
  s.box(x,y,z,.598,1.076,.235,fabric,yaw,'fabric','jacket')
  s.box(x,y-.032,z,.514,.064,.209,ink,yaw,'fabric','round')
  s.box(x,y+1.001,z,.223,.107,.161,arm,yaw,'fabric','round')
  strip(0,.041,.126,.013,.918,.018,steel,'metal')
  strip(.141,.688,.107,.095,.083,.026,tag)
  strip(.141,.727,.123,.047,.011,.008,arm)
  for(const side of [-1,1]){
    const a=pt(side*.272,.8,0),b=pt(side*.346,.548,.012),c=pt(side*.351,.438,.023)
    const d=pt(side*.326,.108,.044),e=pt(side*.323,.043,.049)
    armBand(a,b,.097,.081,arm)
    armBand(b,c,.082,.079,tag)
    armBand(c,d,.08,.065,arm)
    armBand(d,e,.062,.057,ink)
    armBand(pt(side*.076,1.003,0),a,.045,.097,arm)
    strip(side*.143,.319,.112,.129,.015,.027,arm)
    strip(side*.143,.303,.114,.115,.009,.019,ink)
  }
}

export function collection(s,{x,z,w,d,type,variant:side}){
  const tint=side<0?0x23eeff:0xfb2869
  const offset=side>0?4:0
  if(type==='rack'){
    s.box(x,.063,z,w,.172,d*.77,ink,0,'plate')
    for(const dir of [-1,1]){
      const u=x+dir*(w*.5-.091)
      s.post(u,.222,z,.049,2.158,steel,.049,10,'polish')
      s.slab(u,.321,z+.047,.013,1.946,.014,tint,'lamp')
    }
    s.slab(x,2.315,z,w,.089,.192,steel,'metal')
    s.slab(x,2.372,z+.104,w,.022,.019,tint,'led')
    for(let j=0;j<4;j++)garment(s,x+(j-1.5)*.819,z,j+offset,side*.238)
    return
  }
  s.box(x,.041,z,w-.097,.723,d-.09,ink,0,'plate')
  s.slab(x,.746,z,w,.038,d,tint,'led')
  s.box(x,.784,z,w,.095,d,steel,0,'metal')
  for(const k of [-1,1]){
    const u=x+k*(w*.5-.094)
    s.slab(u,.152,z,.031,.531,d-.029,steel,'metal')
    s.slab(u,.273,z,.048,.037,d-.025,tint,'lamp')
  }
  for(let j=0;j<4;j++){
    const v=z+(j-1.5)*.527
    const [fabric,arm,tag]=tints[j+offset]
    const levels=3+j%2
    for(let k=0;k<levels;k++){
      s.box(x,.882+k*.099,v,.883,.098,.477,k%2?arm:fabric,.035*Math.sin(j+k),'fabric','round')
    }
    const y=.877+levels*.099
    s.box(x,y-.014,v-.119,.283,.023,.132,arm,0,'fabric','round')
    s.slab(x+.162,y,v+.053,.076,.012,.058,tag,'satin')
    s.slab(x-.21,y-.01,v,.058,.019,.453,arm,'fabric')
  }
}
