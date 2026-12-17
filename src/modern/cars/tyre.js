import * as T from 'three'

// A single die for all four wheels. The lettering rotates with the hub
// and the casting ribs follow the shoulder, even on the mirrored left rim.
export function rubberDie(){
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const ctx=c.getContext('2d')
  ctx.fillStyle='#101010'
  ctx.fillRect(0,0,1024,1024)
  ctx.translate(512,512)
  function circle(radius,width,color){
    ctx.beginPath()
    ctx.arc(0,0,radius,0,2*Math.PI)
    ctx.lineWidth=width
    ctx.strokeStyle=color
    ctx.stroke()
  }
  circle(374,6,'#393939')
  circle(380,2,'#858585')
  circle(387,6,'#313131')
  circle(467,4,'#555')
  circle(473,2,'#878787')
  ctx.save()
  for(let i=0;i<324;i++){
    ctx.rotate(Math.PI/162)
    ctx.fillStyle=i%3?'#494949':'#303030'
    ctx.fillRect(1,477,3,14)
  }
  ctx.restore()
  function curve(text,theta,step,s,color){
    ctx.save()
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.font='900 '+s+'px Arial,system-ui'
    ctx.rotate(theta-(text.length-1)*step/2)
    for(const ch of text){
      ctx.save()
      ctx.transform(1,0,-.16,1,-66,-425)
      ctx.fillStyle='#030303'
      ctx.fillText(ch,2,2,s*.83)
      ctx.fillStyle=color
      ctx.fillText(ch,0,0,s*.83)
      ctx.restore()
      ctx.rotate(step)
    }
    ctx.restore()
  }
  for(const angle of [0,Math.PI]){
    curve('A Z U R E',angle,.0802,58,'#dcdcdc')
    curve('RS / 96',angle+.985,.067,35,'#878787')
    curve('PORT AZURE  /  ALL SEASON',angle+1.976,.043,19,'#767676')
    ctx.save()
    ctx.rotate(angle-.49)
    for(let i=0;i<4;i++){
      ctx.fillStyle=i?'#939393':'#eaeaea'
      ctx.save()
      ctx.transform(1,.1,-.38,1,0,-425)
      ctx.fillRect(-6,-20,13,40)
      ctx.restore()
      ctx.rotate(-.049)
    }
    ctx.restore()
  }
  ctx.fillStyle='#01e800'
  ctx.beginPath();ctx.arc(8,397,6,0,Math.PI*2);ctx.fill()
  const map=new T.CanvasTexture(c)
  map.anisotropy=4
  return map
}
export const shoulder=`
  vec2 die=posCar.zy*vec2(-sidewallSign,1.)/.7+.5;
  vec2 dieDx=dFdx(die),dieDy=dFdy(die);
  float wall=(code==18.?1.:0.)*smoothstep(.118,.151,posCar.x);
  float lensScale=max(length(dieDx),length(dieDy));
  float rubberMask=(1.-smoothstep(.005,.027,lensScale))*wall;
  vec2 badge=textureGrad(tyreDie,die,dieDx,dieDy).rg;
  float ribHeight=badge.r*rubberMask;
  if(code==18.){
    diffuseColor.rgb*=.79+ribHeight*1.14;
    diffuseColor.rgb+=vec3(.121,.057,.005)*max(0.,badge.g-badge.r)*rubberMask;
    float arc=atan(posCar.z,posCar.y)*10.1859;
    float slash=abs(fract(arc+abs(posCar.x)*8.)-.5);
    float cut=(1.-smoothstep(.014,.113,slash))*(1.-wall);
    diffuseColor.rgb*=1.-cut*.62*(1.-smoothstep(.003,.013,lensScale));
  }
`
export const rubber=`
  vec2 casting=vec2(dFdx(ribHeight),dFdy(ribHeight));
  normal=normalize(normal-vec3(casting*.27,0.));
  roughnessFactor=clamp(roughnessFactor-ribHeight*.112,.04,1.);
`
