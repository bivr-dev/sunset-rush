import {releaseOnLoss} from './graphics-recovery.js'
import * as T from 'three'
import {createShower,wetColor} from './rain.js'

// Bake the footprints of real shop windows once at two metres per texel.
// Sampling the field in the existing depth pass also lights passing residents.
export function shopLighting(scene){
  const stores=scene.children.find(x=>x.userData.shops)?.userData.shops||[]
  const width=320,height=416
  const map=new Uint8Array(width*height*4)
  const tints=[[233,63,64],[26,174,255],[240,114,56],[226,32,140],[255,107,64],[31,218,146]]
  for(const {x,z,span,side,display} of stores){
    const sx=[0,1,0,-1][side],sz=[1,0,-1,0][side]
    const i0=Math.floor((x+608)/2),j0=Math.floor((z+416)/2)
    const tint=tints[display]
    for(let j=j0-5;j<=j0+5;j++)for(let i=i0-5;i<=i0+5;i++){
      if(i<0||j<0||i>=width||j>=height)continue
      const dx=i*2+1-608-x,dz=j*2+1-416-z
      const outward=dx*sx+dz*sz
      if(outward< -2.1)continue
      const across=dx*sz-dz*sx
      const curve=1-(across/(span*.71))**2-((outward-.53)/6.68)**2
      if(curve<=0)continue
      const k=(j*width+i)*4
      for(let c=0;c<3;c++)map[k+c]=Math.min(255,map[k+c]+tint[c]*curve*curve)
    }
  }
  const texture=new T.DataTexture(map,width,height)
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
  return texture
}

// The 3D assets have baked vertex shading. Reconstruct a world position from the
// depth buffer for each visible pixel so moving light falls on the street, cars
// and walls without re-drawing the entire city for each source.
const count=10
const fragment=`
  uniform sampler2D image,depth,shopLight;
  uniform vec2 pixel;
  uniform mat4 inverseViewProjection;
  uniform float dusk, time;
  uniform vec3 eye;
  uniform vec4 headlights[10], signal[10];
  varying vec2 uv0;

  float hash(vec2 p){
    vec3 t=fract(p.xyx*vec3(.1031,.1030,.0973));
    t+=dot(t,t.yzx+33.33);
    return fract((t.x+t.y)*t.z);
  }
  ${wetColor}
  float square(float n){return n*n;}
  float pool(vec2 q,float s){return square(max(0.,1.-dot(q,q)/s));}
  vec3 bright(vec2 p){
    vec3 col=texture2D(image,p).rgb;
    float lum=max(max(col.r,col.g),col.b);
    return col*smoothstep(.62,.99,lum);
  }
  void main(){
    float z=texture2D(depth,uv0).r;
    vec4 clip=vec4(2.*vec3(uv0,z)-1.,1.);
    vec4 raw=inverseViewProjection*clip;
    vec3 P=raw.xyz/raw.w;
    vec3 col=sRGBTransferOETF(texture2D(image,uv0)).rgb;
    if(z>.9999998 || (P.x>54. && P.y<.09)){
      gl_FragColor=vec4(overcast(col),1.);
      return;
    }
    vec3 rel=P-eye;
    float dist=length(rel);
    float haze=smoothstep(42.,310.,dist);
    float ground=1.-smoothstep(.16,.27,P.y);
    float building=smoothstep(1.7,2.4,P.y);
    float high=max(max(col.r,col.g),col.b);
    float low=min(min(col.r,col.g),col.b);
    float sat=high-low;
    float sun=dot(col,vec3(.26,.57,.17));
    vec3 cool=vec3(.021,.006,.063)+col*vec3(.37,.365,.64);
    cool+=vec3(.075,.008,.107)*sat;
    cool*=.96+.04*clamp(P.y/7.,0.,1.);
    float electric=smoothstep(.62,.94,high)*smoothstep(.29,.58,sat);
    float white=smoothstep(.73,.954,sun);
    float shine=max(white,electric);
    float dim=mix(.49,1.,building);
    vec3 night=mix(cool,col*(1.08+high*.08),dim*shine);
    night+=vec3(.04,.008,.076)*building*sun;
    // The two lamps on each block are offset along opposite curbs.
    vec2 local=mod(P.xz+vec2(48.,0.),96.)-vec2(48.,0.);
    float l1=pool(local-vec2(-9.14,28.),122.);
    float l2=P.x<-16.?pool(local-vec2(9.14,69.),122.):0.;
    float lamp=(l1+l2)*(1.-smoothstep(6.2,10.,P.y));
    night+=lamp*(col*.40+vec3(.17,.082,.022));
    if(P.y<4.7&&P.x<1.){
      vec3 windows=texture2D(shopLight,(P.xz+vec2(608.,416.))/vec2(640.,832.)).rgb;
      float spill=(1.-smoothstep(2.1,4.7,P.y))*(1.-smoothstep(.53,.96,shine));
      night+=windows*(.187+.43*col)*spill;
    }
    float kerb=min(abs(local.x),min(local.y,96.-local.y));
    float road=(1.-smoothstep(9.65,10.1,kerb))*ground*step(P.x,10.1);
    float wet=hash(floor(P.xz*vec2(5.,14.)));
    if(road>0.){
      vec2 ray=normalize(rel.xz);
      float glint=pow(max(0.,dot(ray,normalize(vec2(.235,-1.)))),22.);
      night+=vec3(.12,.14,.25)*glint*(.18+.29*wet);
      float strip=pow(clamp(kerb*.11,0.,1.),2.)*smoothstep(.3,.94,wet);
      vec3 sign=local.x<0.?vec3(.23,.022,.12):vec3(.013,.11,.16);
      night+=strip*sign*(.4+.4*sin(P.z*.15)+.12*cos(P.x));
      night+=col*col*vec3(.025,.07,.07);
    }
    for(int i=0;i<10;i++){
      vec4 s=signal[i];
      if(s.x<=0.)break;
      vec4 light=headlights[i];
      vec2 r=P.xz-light.xy;
      if(dot(r,r)>760.)continue;
      float side=dot(r,vec2(-light.w,light.z));
      float ahead=dot(r,light.zw);
      float distSide=abs(side);
      float bike=step(s.w,-.5);
      float car=smoothstep(.07,.23,P.y)*(1.-smoothstep(1.2,1.65,distSide*(1.+bike*1.6)))*
        (1.-smoothstep(2.1,2.65,abs(ahead)*(1.+bike)))*(1.-smoothstep(1.72,2.6,P.y));
      if(car>0.){
        vec3 finish=col*vec3(.89,.68,.85)+vec3(.021,.012,.075);
        night=mix(night,finish,car*mix(.51,.92,abs(s.w)-bike));
        float head=step(1.83-bike,ahead)*smoothstep(.44,.8,sun);
        float tail=step(ahead,-1.92+bike)*smoothstep(.38,.72,col.r-col.g);
        night+=car*(vec3(.4,.43,.42)*head+vec3(.72,.075,.11)*tail);
      }
      if(P.y<2.55 && ahead>=1.84-bike){
        float w=.62+.21*ahead-bike*.22;
        float beam=square(1.-smoothstep(.25,w*2.,abs(distSide-.68*(1.-bike))));
        beam*=smoothstep(1.8,3.35,ahead+bike)*(1.-smoothstep(8.,26.,ahead));
        beam*=1.-smoothstep(.42,1.85+.019*ahead,P.y);
        night+=s.x*beam*(vec3(.14,.124,.074)+col*vec3(.66,.69,.61));
      }
      if(ahead<-1.9+bike&&ahead>-9.&&P.y<1.45){
        float brake=pool(vec2((distSide-.62*(1.-bike))*1.7,(ahead+2.65-bike)*.7),5.);
        night+=vec3(.59,.019,.075)*brake*(.43+.57*s.y)*(.77+.23*wet);
      }
      if(s.z>0.){
        float pulse=step(0.,sin(time*17.4+float(i)*1.1));
        vec3 hue=mix(vec3(.22,.36,1.),vec3(1.,.04,.09),pulse);
        float glow=pool(vec2(side+(pulse-.5)*4.,ahead),97.)*(1.-smoothstep(1.,5.,P.y));
        night+=hue*(.25+.5*col)*glow*(.8+.2*cos(time*29.5));
      }
    }
    vec2 a=pixel*2., b=pixel*5.;
    vec3 bloom=(bright(uv0+vec2(a.x,0.))+bright(uv0-vec2(a.x,0.))+
      bright(uv0+vec2(0.,a.y))+bright(uv0-vec2(0.,a.y)))*.067;
    bloom+=(bright(uv0+b)+bright(uv0-b)+bright(uv0+vec2(-b.x,b.y))+bright(uv0+vec2(b.x,-b.y)))*.031;
    night+=bloom*(.55+.55*building);
    night=mix(night,vec3(.267,.216,.458),haze*(.91-.63*shine));
    vec3 color=mix(col,night,dusk);
    if(rain>0.){
      float walk=step(.082,P.y)*(1.-smoothstep(.138,.155,P.y))*step(P.x,17.99);
      walk*=1.-smoothstep(15.7,17.1,kerb);
      color=showerColor(color,P,road,walk,dist);
    }
    gl_FragColor=vec4(color,1.);
  }
`
export function createNight(renderer,sky) {
  const rt=new T.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  rt.texture.colorSpace=T.SRGBColorSpace
  rt.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
  releaseOnLoss(renderer,()=>rt.dispose())
  const matrices=new T.Matrix4()
  const headlights=Array.from({length:count},()=>new T.Vector4())
  const signal=Array.from({length:count},()=>new T.Vector4())
  const u={
    image:{value:rt.texture},depth:{value:rt.depthTexture},pixel:{value:new T.Vector2()},shopLight:{value:null},
    inverseViewProjection:{value:matrices},eye:{value:new T.Vector3()},time:{value:0},dusk:{value:0},
    headlights:{value:headlights},signal:{value:signal},mirrorTexture:{value:null},rain:{value:0}
  }
  const pass=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const shader=new T.ShaderMaterial({
    uniforms:u,vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:fragment,depthWrite:false,depthTest:false
  })
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),shader)
  quad.frustumCulled=false
  pass.add(quad)
  const size=new T.Vector2()
  const active=[]
  let weather
  return function draw(scene,camera,time,blend,p,cars,rain,viewport){
    u.shopLight.value??=shopLighting(scene)
    if(viewport)size.set(viewport.width,viewport.height)
    else renderer.getDrawingBufferSize(size)
    if(rt.width!==size.x||rt.height!==size.y){
      rt.setSize(size.x,size.y)
      u.pixel.value.set(1/size.x,1/size.y)
    }
    matrices.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
    u.eye.value.copy(camera.position)
    u.time.value=time
    u.dusk.value=blend
    u.rain.value=rain
    if(rain>0){
      weather??=createShower(renderer,rt.depthTexture,size,sky)
      u.mirrorTexture.value=weather.reflect(scene,camera,blend)
    }
    active.length=0
    for(const car of cars){
      if(!car.active||car.wreck||car.kind==='boat'||car.id.startsWith('park-')&&car!==p)continue
      const d2=(car.x-p.x)**2+(car.z-p.z)**2
      if(d2<110*110)active.push({d2,car})
    }
    active.sort((a,b)=>a.d2-b.d2)
    for(let i=0;i<count;i++){
      const car=active[i]?.car
      if(!car){signal[i].set(0,0,0,0);break}
      headlights[i].set(car.x,car.z,Math.sin(car.yaw),-Math.cos(car.yaw))
      const own=car===p?1:0
      signal[i].set(own?1.09:.68,car.brake?1:0,car.lights?1:0,car.kind==='bike'?-1-own:own)
    }
    renderer.setRenderTarget(rt)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.render(pass,screen)
    if(rain>0)weather.shower(camera,time,rain,p)
  }
}
