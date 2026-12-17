import * as T from 'three'

// One unlit data map for the entire cast. Draw in centimetres on the
// undeformed face so texture, beard and eyelids stay together through a blink.
// Red = tapered stubble. Green = pores and pigment. Blue = creases.
export function complexion(){
  const sheet=document.createElement('canvas')
  sheet.width=512
  sheet.height=640
  const ctx=sheet.getContext('2d',{alpha:false})
  ctx.setTransform(512/24,0,0,-640/28,256,640/28*176)
  ctx.globalCompositeOperation='lighter'
  ctx.lineCap='round'
  let seed=5168
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  const range=(a,b)=>a+random()*(b-a)
  function line(x,y,a,b,c,d,w,color){
    ctx.strokeStyle=color
    ctx.lineWidth=w
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.quadraticCurveTo(a,b,c,d)
    ctx.stroke()
  }
  // Taper rim and fold gently without a large blur pass.
  function fold(x,y,a,b,c,d,w,k){
    line(x,y,a,b,c,d,w*3.3,'rgba(0,0,255,'+k*.207+')')
    line(x,y,a,b,c,d,w,'rgba(0,0,255,'+k*.711+')')
  }
  // Ink the follicles in strength bands for a single batched path each.
  for(let j=0;j<5;j++){
    ctx.strokeStyle='rgb('+(74+38*j)+',0,0)'
    ctx.lineWidth=.024+j*.0053
    ctx.beginPath()
    for(let i=0;i<2236;i++){
      const x=range(-11.26,11.26),y=range(150.1,164.8)
      const len=range(.069,.166)
      const angle=Math.sin(x*.241)+range(-.437,.437)
      ctx.moveTo(x,y)
      ctx.lineTo(x+len*angle*.79,y-len)
    }
    ctx.stroke()
  }
  for(let j=0;j<4;j++){
    ctx.fillStyle='rgb(0,'+(62+35*j)+',0)'
    ctx.beginPath()
    for(let i=0;i<487;i++){
      const x=range(-8.96,8.96)
      const y=i<286?range(160.819,163.482):range(153.71,174.09)
      const r=.018+.077*random()**4
      ctx.moveTo(x+r,y)
      ctx.arc(x,y,r,0,Math.PI*2)
    }
    ctx.fill()
  }
  for(let i=0;i<3;i++){
    const h=168.913+i*.724
    fold(-3.51,h,-.541,h+.41,3.831,h-.174,.072,.421)
    fold(-1.45,h+.14,-.212,h+.248,1.731,h+.107,.035,.462)
  }
  for(const s of [-1,1]){
    fold(.931*s,166.83,.61*s,167.54,1.332*s,168.694,.073,.528)
    fold(1.96*s,165.071,3.231*s,166.721,5.413*s,165.327,.077,.887)
    fold(1.889*s,164.192,3.637*s,162.53,5.674*s,164.651,.081,.905)
    fold(1.947*s,163.624,3.45*s,162.179,5.358*s,163.498,.064,.604)
    fold(5.616*s,164.716,6.127*s,164.621,6.857*s,164.867,.061,.933)
    fold(5.643*s,164.479,6.533*s,164.257,6.821*s,163.975,.055,.937)
    fold(5.36*s,164.117,5.611*s,163.418,6.157*s,163.231,.041,.712)
    fold(1.717*s,160.274,3.122*s,158.541,3.372*s,156.465,.117,.716)
    fold(2.331*s,159.428,3.516*s,158.021,3.831*s,155.716,.069,.392)
    fold(2.699*s,157.217,2.971*s,156.52,3.07*s,155.411,.083,.673)
    for(let k=0;k<32;k++){
      const x=range(.039,2.261)
      const y=range(156.609,157.311)
      line(x*s,y,(x+.028)*s,y+.067,(x+.092)*s,y+.247,.047,'rgb(0,0,88)')
    }
  }
  const map=new T.CanvasTexture(sheet)
  map.anisotropy=2
  return map
}

export const pigment=`
  vec3 dots=texture2D(fibres,weaveUV*.227).rgb-.5;
  float grain=(weave.r-.5)*.079+dots.r*.137;
  diffuseColor.rgb*=vec3(.982,1.021,1.068)*(1.+grain);
  if(textile.y>146.){
    // Reuse the print tile on faces for an undeformed XY position. The third
    // channel holds the cast member's maturity and beard coverage (4 bits each).
    float age=mod(floor(textile.z+.5),16.)/15.;
    float beard=mod(floor((textile.z+.5)/16.),16.)/15.;
    float woman=step(8.5,style);
    vec2 uv=textile.xy*vec2(1.+.067*woman,1.)+vec2(.0,.525*woman);
    vec2 p=vec2(abs(uv.x),uv.y);
    vec3 marks=texture2D(faceMap,(uv-vec2(-12.,148.))/vec2(24.,28.)).rgb;
    float front=smoothstep(4.51,9.99,-seam.z);
    float face=smoothstep(149.,154.,p.y);
    float cheeks=flushSpot(p,vec2(4.612,161.784),vec2(2.31,1.915))*front;
    float nose=flushSpot(p,vec2(.076,160.057),vec2(1.71,.917))*front;
    float bridge=flushSpot(p,vec2(.226,161.784),vec2(.651,1.666))*front;
    float ear=flushSpot(p,vec2(8.991,162.274),vec2(1.49,3.261));
    float chin=flushSpot(p,vec2(.471,155.943),vec2(1.521,.469))*front;
    float dimple=flushSpot(p,vec2(2.527,157.076),vec2(.534,.323))*front;
    float temple=flushSpot(p,vec2(6.112,167.32),vec2(2.063,3.811));
    float lowerLid=flushSpot(p,vec2(3.54,163.937),vec2(1.922,.713))*front;
    brow=flushSpot(p,vec2(3.513,165.691),vec2(2.731,1.365))*front;
    lips=flushSpot(p,vec2(.89,157.025),vec2(1.717,.641))*front;
    float mouthAO=flushSpot(p,vec2(.19,157.14),vec2(2.144,.116))*front;
    float septum=flushSpot(p,vec2(.974,160.176),vec2(.321,.267))*front;
    float alar=flushSpot(p,vec2(1.339,160.742),vec2(.741,.668))*front;
    float edgeLid=flushSpot(p,vec2(3.605,164.045),vec2(1.539,.231))*front;
    float side=flushSpot(p,vec2(5.32,159.647),vec2(1.719,1.347))*front;
    // Darken hollows and warm thinner areas. Keep nostril AO on the inside
    // of the nose instead of projecting a second pair of holes on the tip.
    diffuseColor.rgb*=1.-.318*brow-.154*temple-.177*chin-.247*dimple-.332*mouthAO;
    diffuseColor.rgb*=1.+.111*bridge-.141*alar-.328*septum-.086*edgeLid+cheeks*.092-side*(.07+.257*age)-lowerLid*(.029+.223*age);
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.17,.698,.719),nose*.331+lowerLid*.284+ear*.812+cheeks*.258);
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.137,.491,.663),lips*(.414+woman*.394));
    float tint=marks.g*front*face*(.139+.147*cheeks+.113*age);
    float wrinkles=marks.b*front*(.057+.286*age+.21*lips);
    diffuseColor.rgb*=1.-tint-wrinkles;
    skinRelief=grain-.288*wrinkles-.083*tint;
    if(beard>0.){
      // Reproject only the follicles around the jaw, keeping their density
      // uniform in profile and avoiding long streaks on the cheek.
      float a=atan(seam.x,-seam.z+.001);
      float follicles=texture2D(faceMap,vec2(.5+.863*(fract(a*.632+.5)-.5),.289+(p.y-156.52)*.043)).r;
      float wide=smoothstep(1.449,7.13,p.x);
      float line=156.16+wide*(2.517+1.803*beard)+.753*smoothstep(6.14,7.31,p.x);
      float jaw=(1.-smoothstep(line-1.16,line+1.273,p.y))*(1.-smoothstep(-3.96,-.883,seam.z));
      jaw*=smoothstep(150.41,153.681,p.y);
      float tash=flushSpot(vec2(p.x,p.y+.391*pow(p.x*.411,2.47)),vec2(1.32,158.282),vec2(1.977,.588))*front;
      float stitch=flushSpot(p,vec2(2.943,157.218),vec2(.714,1.096))*front;
      float soul=flushSpot(p,vec2(.037,156.166),vec2(1.173,.423))*front;
      float area=clamp(jaw+beard*(1.229*tash+.927*stitch)+.651*soul-lips*.827,0.,1.);
      float silver=smoothstep(.62,.991,age)*(.15+.647*wide);
      float strand=clamp(.353+follicles*.711+1.12*skinRelief,0.,1.);
      float cover=area*min(1.,beard*(.784+strand*.478)+follicles*.219);
      vec3 hairColor=vec3(.171,.227,.303)+silver*vec3(.381,.611,.766)*strand;
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*hairColor,cover);
      diffuseColor.rgb+=silver*cover*vec3(.057,.061,.076)*strand;
      skinRelief-=cover*(follicles-.121)*.217;
    }
  }
`

export const gaze=`
  float sclera=smoothstep(.348,.409,textile.z);
  float iris=(1.-sclera)*smoothstep(.225,.268,textile.z);
  vec2 q=textile.xy;
  float radius=length(q);
  float azimuth=atan(q.y,q.x+.00001);
  float resolvable=1.-smoothstep(.081,.327,fwidth(radius));
  float ray=sin(31.*azimuth+radius*2.153)*.214+cos(47.*azimuth+sin(31.*azimuth))*.149;
  float edgeInk=smoothstep(.738,.994,radius);
  float warm=1.-smoothstep(.541,.837,radius);
  float falloff=1.-smoothstep(-.731,.673,q.y);
  float wetline=smoothstep(1.713,2.551,abs(q.x));
  float lid=1.-.551*smoothstep(-.128,.464,q.y);
  float catchlight=flushSpot(q,vec2(.142,.247),vec2(.613,.122));
  diffuseColor.rgb*=mix(vec3(1.),vec3(.84,.576,.511),sclera*wetline)*lid;
  diffuseColor.rgb*=mix(vec3(.789),vec3(.69,.656,.581)*(.898+.143*warm+ray*resolvable-.631*edgeInk),iris);
  irisLight=diffuseColor.rgb*iris*(.077+.317*falloff)*(.564+.436*resolvable);
  irisLight+=vec3(.071,.107,.14)*catchlight*iris*resolvable;
`

