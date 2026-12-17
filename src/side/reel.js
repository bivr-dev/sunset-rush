import {DataTexture,NearestFilter,SRGBColorSpace} from 'three'

// A 192×96 still, painted in the same coordinate system as a strip of 35 mm film.
export function negative(focused){
  const w=192,h=96,data=new Uint8Array(w*h*4)
  const navy=0x17162f,ink=0x100f22,smoke=0x465583,tan=0xfcb277,rose=0xe27366,plum=0x783966
  const gold=0xffce53,white=0xfff2c9,red=0xff3860,teal=0x2fc4bf
  function rect(x,y,b,d,col){
    x=Math.round(x);y=Math.round(y)
    for(let t=Math.max(0,y);t<Math.min(y+d,h);t++)for(let i=Math.max(0,x);i<Math.min(x+b,w);i++){
      const j=((h-1-t)*w+i)*4
      data[j]=col>>16;data[j+1]=(col>>8)&255;data[j+2]=col&255;data[j+3]=255
    }
  }
  function line(x,y,a,b,col,r=1){
    const n=Math.max(1,Math.abs(a-x),Math.abs(b-y))
    for(let i=0;i<=n;i++)rect(x+(a-x)*i/n,y+(b-y)*i/n,r,r,col)
  }
  function dot(x,y,r,col){
    for(let i=-r;i<=r;i++){
      const dx=Math.round(Math.sqrt(r*r-i*i))
      rect(x-dx,y+i,2*dx+1,1,col)
    }
  }
  function poly(pts,color){
    for(let y=0;y<h;y++){
      const cuts=[]
      for(let i=0;i<pts.length;i++){
        const [x,a]=pts[i],[u,b]=pts[(i+1)%pts.length]
        if((a<=y&&b>y)||(b<=y&&a>y))cuts.push(Math.round(x+(u-x)*(y-a)/(b-a)))
      }
      cuts.sort((a,b)=>a-b)
      for(let k=0;k<cuts.length-1;k+=2)rect(cuts[k],y,cuts[k+1]-cuts[k],1,color)
    }
  }

  const sky=[0x273165,0x3e4480,0x654088,0x8e4a92,0xc35c8b,0xed727f,0xff9b6d,0xffc684]
  for(let i=0;i<8;i++)rect(0,i*8,w,8,sky[i])
  for(let i=0;i<45;i++)rect(5+i*29%177,i*41%31,i%3?1:2,1,i%2?0x818beb:0xfdbd9d)
  dot(98,35,21,0xffe688)
  for(let y=27;y<53;y+=5)rect(75,y,50,1,sky[Math.floor(y/8)])
  rect(0,54,192,42,0x67487f)
  for(let i=0;i<28;i++){
    const x=i*7,y=49-i*11%14
    rect(x,y,6,57-y,0x604273)
    if(i%3)rect(x+1,y+1,2,2,0xfd986b)
  }
  for(const x of [12,71,134,182]){
    rect(x,28,4,30,navy)
    line(x-4,30,x+5,17,navy)
    line(x+5,17,x+21,30,navy)
    rect(x-6,29,29,3,navy)
    rect(x+1,23,2,11,navy)
    rect(x+18,31,1,8,navy)
    rect(x+17,39,3,2,navy)
  }
  rect(0,56,192,2,ink)
  for(let i=0;i<31;i++)rect(25+i*11%117,58+i*23%24,1+i*5%13,1,i%2?tan:plum)

  // Harbour inspector, his vest and badge picked out by the last light.
  poly([[29,39],[34,31],[56,30],[57,39],[62,44],[57,46],[55,55],[44,55],[40,63],[28,55]],tan)
  poly([[29,40],[42,32],[43,45],[54,52],[48,58],[44,65],[26,59]],rose)
  rect(22,25,22,21,navy);rect(39,34,12,5,navy);rect(47,39,10,4,ink);rect(40,39,5,7,rose)
  rect(53,39,3,1,teal);rect(52,48,5,1,plum)
  poly([[22,27],[25,20],[52,20],[56,27],[56,31],[18,31]],smoke)
  rect(23,28,34,6,navy);rect(16,32,49,4,ink);rect(22,30,35,2,gold)
  rect(45,25,6,5,gold);rect(47,30,2,1,tan)
  poly([[0,93],[5,64],[27,51],[44,56],[57,68],[70,92]],navy)
  poly([[2,94],[6,65],[25,53],[34,65],[37,94]],0x137579)
  poly([[26,51],[30,48],[56,62],[48,67]],white)
  line(9,65,29,56,gold,4);line(25,59,36,87,gold,5)
  rect(39,69,12,4,smoke);rect(41,70,6,2,tan)
  poly([[16,79],[25,70],[57,77],[75,70],[81,83],[55,92],[29,91]],ink)
  poly([[58,77],[71,72],[73,77],[55,85]],smoke)
  poly([[69,73],[81,66],[94,65],[89,76],[74,82]],tan)
  line(76,73,85,70,rose,2)

  // Bennett in a broad-brimmed hat, passing the marked envelope.
  poly([[131,28],[154,25],[161,44],[168,53],[149,67],[135,55],[124,50],[126,45],[121,42],[128,36]],tan)
  poly([[141,30],[160,30],[164,46],[153,56],[138,55],[132,50],[145,42]],rose)
  poly([[131,28],[161,31],[155,46],[142,52],[128,56],[125,49],[132,48],[145,40],[129,38]],plum)
  rect(136,39,6,7,rose);rect(127,37,7,4,ink);rect(126,38,3,1,white)
  rect(125,47,7,2,ink)
  poly([[119,32],[126,24],[128,15],[142,18],[154,15],[162,32]],navy)
  poly([[128,19],[142,21],[151,21],[149,28],[125,28]],smoke)
  rect(122,27,40,5,ink);rect(114,32,59,5,ink);rect(120,30,42,2,red)
  poly([[120,92],[132,60],[152,52],[162,46],[184,58],[192,74],[192,96]],ink)
  poly([[128,86],[134,60],[149,56],[140,75]],white)
  poly([[132,84],[133,61],[141,60],[141,66],[137,67]],red)
  poly([[153,48],[170,59],[155,63],[162,67],[136,92],[147,64]],smoke)
  poly([[113,61],[124,59],[149,75],[161,73],[175,78],[158,90],[137,87],[115,72]],navy)
  line(121,61,142,74,smoke,2);line(118,63,116,70,white,4)
  poly([[98,60],[109,57],[118,63],[115,71],[100,68]],rose)
  rect(100,62,13,5,tan)
  poly([[80,61],[107,56],[109,71],[83,76]],ink)
  poly([[81,62],[106,57],[108,70],[84,75]],gold)
  line(81,62,96,68,rose,1);line(96,68,106,57,rose,1);dot(96,68,3,red)
  rect(95,67,3,1,white)
  if(focused){
    for(let j=0;j<220;j++)rect(95+23*Math.cos(j*.03),66+17*Math.sin(j*.03),2,2,red)
    line(107,50,121,42,red,2)
  }else{
    for(let y=0;y<h;y+=3)for(let x=0;x<w;x+=3){
      const p=((h-1-y)*w+x)*4
      rect(x,y,3,3,(data[p]<<16)+(data[p+1]<<8)+data[p+2])
    }
  }
  for(const y of [0,h-6]){
    rect(0,y,w,6,ink)
    for(let i=3;i<w;i+=9)rect(i,y+1,5,3,0xfad0aa)
  }
  const map=new DataTexture(data,w,h)
  map.colorSpace=SRGBColorSpace
  map.magFilter=map.minFilter=NearestFilter
  map.needsUpdate=true
  return map
}
