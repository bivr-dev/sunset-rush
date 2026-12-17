import * as T from 'three'

// Centimetre-space seam atlas. Tapered curved creases are baked once, then
// the artist-space coordinates remain attached to the moving skinned surface.
export function tailoring(){
  const w=256,h=512,u=w/76
  const height=new Float32Array(w*h)
  const data=new Uint8ClampedArray(w*h*4)
  function pinch(x0,y0,x1,y1,bend,rise,width){
    const a=(x1-x0)*u,b=(y1-y0)*u
    const ox=w*.5+x0*u,oy=y0*u
    const length=Math.hypot(a,b)
    const margin=Math.ceil((Math.abs(bend)+width*3)*u)
    const west=Math.max(0,Math.floor(Math.min(ox,ox+a)-margin)),east=Math.min(w,Math.ceil(Math.max(ox,ox+a)+margin))
    const south=Math.max(0,Math.floor(Math.min(oy,oy+b)-margin)),north=Math.min(h,Math.ceil(Math.max(oy,oy+b)+margin))
    for(let j=south;j<north;j++)for(let i=west;i<east;i++){
      const dx=i-ox,dy=j-oy
      const t=(dx*a+dy*b)/(length*length)
      if(t<=0||t>=1)continue
      const bell=Math.sin(Math.PI*t)
      const d=((dy*a-dx*b)/(u*length)-bend*bell)/(width*(.4+.6*bell))
      const valley=Math.exp(-d*d)-.54*Math.exp(-.67*(d-1.54)**2)
      height[j*w+i]+=rise*bell*valley
    }
  }
  for(const s of [-1,1]){
    const crease=(x,y,a,b,c,d,e)=>pinch(s*x,y,s*a,b,s*c,d,e)
    // Collar, shoulder seams and tension under the arm.
    crease(7.7,141.8,15.2,130,.46,.74,.85)
    crease(9.1,139.9,12.6,133.9,.12,-.43,.76)
    crease(14.5,138.3,11.2,119,-.81,.42,1.06)
    crease(11.5,136.3,17.4,132.1,-.38,-.21,.47)
    crease(21.1,131,12.5,116.6,.92,.48,.92)
    crease(22,125.3,11.1,119.7,.76,-.59,.85)
    crease(21.7,122.9,15.1,120.2,-.22,.48,.68)
    // Sleeves, elbow and the gathers at the cuff.
    crease(25.3,139.2,21.5,131.2,-.62,.51,.85)
    crease(29.3,125.1,23.2,127.4,-.38,-.59,.72)
    crease(18.7,122.1,26.4,112.4,.12,.66,.93)
    crease(29,120,22,115.4,.41,.64,.61)
    crease(26.7,114.3,21.3,112.9,-.76,-.45,.75)
    crease(19.7,111.6,28.7,106.1,.96,-.63,1.12)
    crease(30.1,109.7,20.6,104.7,-1.04,.74,.96)
    crease(29.3,104.1,21.5,103.4,.88,-.58,.74)
    crease(19.9,99.3,30.3,102.9,.86,.71,.95)
    crease(28.1,98.9,20.5,97.5,-.54,-.57,.61)
    crease(29.3,96.1,23.6,91.8,-.56,.66,.84)
    crease(24.6,94.8,21.1,85.3,-.58,-.4,.94)
    crease(21,88.1,29.3,83.2,-.54,.79,1.04)
    crease(19.5,85.9,26.9,81.6,.32,-.47,.75)
    crease(27.7,85.9,24.3,80.2,.15,.55,.64)
    // Diagonal folds at the waistband and gathers around the hips.
    crease(16.9,116,13.6,98.5,.88,.67,1.04)
    crease(19.9,109,-6.9,112.7,1.25+.31*s,-.421,1.14)
    crease(19.9,111.7,7.7,108.3,-.45,.64,1.07)
    crease(18.4,104.1,9.1,108.1,-.37,-.62,.72)
    crease(11.8,98,5.3,106.6,1.13,.57,1.11)
    crease(17.7,99.1,-1,103.9,.91,.75,1.29)
    crease(14,91.7,2.1,82,-.49,-.44,.89)
    crease(17.6,87.4,1.1,78.3,-.92,.79,1.14)
    crease(4.3,79.6,13.4,73.8,.62,-.35,.76)
    // Knee bend and creases above the shoe.
    crease(4.1,68.1,11.7,52.1,-.8,.56,1.31)
    crease(16.8,58.5,11.8,47.8,-.66,-.6,1.07)
    crease(1.7,55.2,15.6,50.1,-.82,.51,.94)
    crease(16.4,47.6,5.3,51.4,.66,-.47,.75)
    crease(1.6,46.6,19.7,43.4,.81,-.75,1.44)
    crease(16.4,45.1,1.2,40,-.83,.87,1.06)
    crease(15.6,41,5.6,36.5,.021,-.55,.91)
    crease(12.6,37.9,5.6,24.6,-.96,.39,1.52)
    crease(17.4,25.2,5.7,20.3,.79,-.64,1.11)
    crease(6.8,26.7,1.1,14.2,-1.03,.71,.94)
    crease(4.1,20.2,16.8,16.7,1.01,.61,.73)
    crease(18.1,18.1,6.2,15.3,-.73,-.76,1.09)
  }
  pinch(-13,113,11,114,1.98,.51,1.22)
  pinch(1,137,-4,125,-.43,-.48,.86)
  pinch(-19,108,13,112,-1.114,-.47,1.47)
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=x+y*w
    data[i*4]=128+(.5*u*116)*(height[i+1]-height[i-1])
    data[i*4+1]=128+(.5*u*116)*(height[i+w]-height[i-w])
    data[i*4+2]=128+116*height[i]
    data[i*4+3]=255
  }
  const map=new T.DataTexture(new Uint8Array(data.buffer),w,h)
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}
