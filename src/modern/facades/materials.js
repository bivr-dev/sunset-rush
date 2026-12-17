import * as T from 'three'
import stucco from './plaster.webp'
import relief from './plaster-normal.webp'
import brick from './brick.webp'
import brickRelief from './brick-normal.webp'
import plating from './plating.webp'
import {storefront,pane} from './glazing.js'
import titanium from './titanium.glsl'
import {broadcast} from './video.js'

const varyings=/* glsl */`
varying vec4 buildUV;
varying vec3 buildP;
varying vec3 buildN;
uniform vec4 weather;
`
const flex=/* glsl */`
  buildUV=surface;
  buildN=normal;
  if(abs(surface.z-33.)<.1){
    bool lateral=surface.w>=1.;
    vec2 base=lateral?position.zy:position.xy;
    float a=weather.x*(2.671+fract(surface.w)*3.19);
    mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));
    vec2 rotated=spin*(base-surface.xy)+surface.xy;
    if(lateral){
      transformed.zy=rotated;
      buildN.zy=spin*normal.zy;
    }else{
      transformed.xy=rotated;
      buildN.xy=spin*normal.xy;
    }
  }
  buildP=transformed;
`
const shader=/* glsl */`
uniform sampler2D plasterAlbedo;
uniform sampler2D plasterNormal;
uniform sampler2D brickAlbedo;
uniform sampler2D brickNormal;
uniform sampler2D casing;
uniform sampler2D displayAlbedo;
uniform samplerCube facadeProbe;
uniform sampler2D videoAlbedo;
uniform vec4 roomAnchor;
uniform vec2 roomPitch;

vec3 windowGlass(vec3 V,vec3 N,float variation,float blur) {
#ifdef LOCAL_PROBE
  vec3 R=reflect(V,N);
  // A small offset per actual panel models the imperfect alignment of rebuilt windows.
  R.xz+=vec2(.051,-.046)*(variation-.5);
  vec3 env=textureLod(facadeProbe,R,blur).rgb;
#else
  vec3 env=mix(vec3(.89,.56,.36),vec3(.14,.22,.35),smoothstep(.0,.67,-V.y));
  env*=1.-weather.y*.94;
#endif
  return min(env,vec3(7.));
}
`
const apply=/* glsl */`
  int kind=int(buildUV.z+.5);
  float phase=buildUV.w;
  vec3 N=normalize(buildN);
  vec3 T=abs(N.y)<.9999?normalize(vec3(N.z,0.,-N.x)):vec3(1.,0.,0.);
  vec3 B=cross(N,T);
  vec2 meter=vec2(dot(buildP,T),dot(buildP,B));
  vec2 ux=dFdx(meter),uy=dFdy(meter),ax=dFdx(buildUV.xy),ay=dFdy(buildUV.xy);
  vec2 relief=vec2(0.);
  float night=weather.y, rain=weather.w;
  vec3 produced=vec3(0.);
  if(kind>=25){
    ${titanium}
  }else if(kind==1||kind==14){
    vec2 coord=meter*.246+phase;
    vec3 plaster=textureGrad(plasterAlbedo,coord,ux*.246,uy*.246).rgb;
    relief=(textureGrad(plasterNormal,coord,ux*.246,uy*.246).xy-.5)*5.7;
    vec3 dusty=clamp(plaster*vec3(4.2,4.95,6.),.24,1.8);
    float sand=dot(dusty,vec3(.33));
    float damp=1.-smoothstep(.1,.66+max(0.,1.03-sand)*1.85,buildP.y);
    float occlusion=1.-.17*(1.-smoothstep(.14,1.,buildP.y));
    diffuseColor.rgb*=mix(vec3(1.),dusty,.62+.35*damp)*occlusion;
    diffuseColor.rgb*=1.-damp*.31*(1.26-sand)-.14*rain;
    roughnessFactor=.89-.31*rain-.11*min(1.,sand);
  }else if(kind==2){
    vec2 coord=meter*.4;
    vec3 bricks=textureGrad(brickAlbedo,coord,ux*.4,uy*.4).rgb;
    relief=(textureGrad(brickNormal,coord,ux*.4,uy*.4).xy-.5)*1.32;
    diffuseColor.rgb*=clamp(bricks*vec3(4.2,7.8,17.),.13,1.65)*(1.-.16*rain);
    roughnessFactor=.82-.33*rain;
  }else if(kind==4||kind==12||kind==22){
    metalnessFactor=kind==4?.63:.91;
    roughnessFactor=kind==4?.4:.19;
    roughnessFactor-=.084*rain;
    if(kind==22){
      vec3 glare=windowGlass(normalize(buildP-cameraPosition),N,.519,.846);
      totalEmissiveRadiance+=glare*diffuseColor.rgb*.437;
    }
  }else if(kind==5){
    totalEmissiveRadiance=diffuseColor.rgb*phase*(.93+.11*night);
    diffuseColor.rgb*=.1;
  }else if(kind==16){
    vec2 block=vec2(meter.x/1.695,(meter.y-.561)/3.478);
    vec2 cell=floor(block),q=fract(block);
    vec3 hash3=fract(vec3(cell.xyx+phase*73.)*vec3(.1031,.11369,.13787));
    hash3+=dot(hash3,hash3.yzx+19.19);
    vec2 hash=fract((hash3.xx+hash3.yz)*hash3.zy);
    float dx=clamp(fwidth(block.x),.006,.233);
    float dy=clamp(fwidth(block.y),.002,.187);
    float frame=smoothstep(.017-dx,.027+dx,min(q.x,1.-q.x))*smoothstep(.014-dy,.021+dy,min(q.y,1.-q.y));
    float panel=smoothstep(.214-dy,.236+dy,q.y)*smoothstep(.022-dy,.052+dy,1.-q.y);
    float blind=1.-smoothstep(.66+hash.y*.3,.69+hash.y*.3,q.y);
    vec3 V=normalize(buildP-cameraPosition);
    vec3 city=windowGlass(V,N,hash.x,.26);
    float sky=1.-(1.-night)*clamp(.2+abs(V.y),.17,.9);
    vec3 glass=city*diffuseColor.rgb*(.115+.162*hash.y);
    float lamp=night*step(.616,hash.x)*panel;
    vec3 hue=hash.y>.71?vec3(.213,.593,1.):hash.y>.56?vec3(.832,.184,.434):vec3(.973,.564,.297);
    vec2 ray=vec2(dot(V,T),dot(V,B))/max(.142,abs(dot(V,N)));
    vec2 desk=q+ray*vec2(.385,.279);
    float behind=smoothstep(.008,.243,min(desk.x,1.-desk.x));
    float ceiling=1.-smoothstep(.015+dy,.044+dy,abs(desk.y-.882));
    float worktop=smoothstep(.317-dy,.342+dy,desk.y)*(1.-smoothstep(.367-dy,.399+dy,desk.y));
    float post=step(.119,abs(desk.x-hash.x*.583-.173));
    float shade=mix(.48,1.,behind)*(.415+.57*blind);
    shade*=1.-worktop*(.37+.427*(1.-post));
    vec3 office=hue*lamp*((.091+.781*hash.y)*shade+1.506*ceiling*behind);
    vec3 tint=diffuseColor.rgb*.082*(1.-sky)*(.64+.31*hash.x);
    totalEmissiveRadiance=frame*(office+glass*(.37+.63*panel)+tint);
    diffuseColor.rgb*=mix(.157,.069,frame)*(1.-.45*panel);
    metalnessFactor=.598;roughnessFactor=.19+.21*(1.-frame);
  }else if(kind==10||kind==15){
    float ripple=(kind==10?meter.y:meter.x)*7.;
    float amount=1.-smoothstep(.25,1.,fwidth(ripple));
    float h=fract(ripple);
    float rib=smoothstep(.0,.08,h)*(1.-smoothstep(.23,.34,h));
    relief=kind==10?vec2(0.,amount*(rib-.3)*.42):vec2(amount*(rib-.25)*.6,0.);
    diffuseColor.rgb*=1.-amount*mix(.38*step(h,.102),.29*step(h,.28),float(kind==15));
    metalnessFactor=.28;
    roughnessFactor=.62-.25*rain;
  }else if(kind!=0){
    vec3 art=textureGrad(displayAlbedo,buildUV.xy,ax,ay).rgb;
    if(kind==8||kind==13||kind==23){
      ${pane}
    }else if(kind==20){
      produced=art*.382;
      diffuseColor.rgb*=art*.04;
    }else if(kind==7||kind==24){
      float scan=fract(buildUV.y*9.+weather.x*1.12+phase);
      float cycle=.83+.16*sin(weather.x*2.3+phase*3.)+.34*smoothstep(.88,1.,scan);
      produced=art*cycle*(kind==24?3.191:1.557);
      diffuseColor.rgb*=.02;
    }else if(kind==6){
      produced=art*phase*(1.+.09*night);
      diffuseColor.rgb*=art*.09;
    }else if(kind==11){
      vec3 paneView=normalize(buildP-cameraPosition);
      float reflectivity=pow(1.-clamp(abs(dot(N,paneView)),0.,1.),3.);
      vec3 walk=windowGlass(paneView,N,phase*.537+.266,.362);
      produced=art*diffuseColor.rgb*(.515+.512*night)+walk*(.147+.381*reflectivity);
      roughnessFactor=.173;
      metalnessFactor=.618;
      diffuseColor.rgb*=.025;
    }else{
      diffuseColor.rgb*=art;
    }
    totalEmissiveRadiance+=produced;
  }
`
// Analytic light spill is local to the two high-output shopfronts. It is
// evaluated for the plate meshes as well as the recessed display furniture.
const reflectedSign=/* glsl */`
  if(kind==29||kind==30||kind==34){
    reflectedLight.directSpecular*=.064;
    reflectedLight.indirectSpecular*=.283;
  }
  if(buildP.y<8.5&&buildP.x>-43.&&buildP.x<-14.&&buildP.z>77.&&buildP.z<138.){
    vec3 spill=vec3(0.);
    if(buildP.z>111.){
      vec2 strip=vec2(buildP.x+16.,buildP.y-3.135);
      float zone=smoothstep(111.,113.,buildP.z)*(1.-smoothstep(119.,122.,buildP.z));
      spill+=vec3(1.857,.071,.431)*zone*exp2(-1.9*dot(strip,strip));
      vec3 off=buildP-vec3(-17.46,1.66,116.112);
      spill+=vec3(.039,.335,.717)*exp2(-1.21*dot(off,off));
      off.z+=1.944;
      spill+=vec3(.975,.023,.317)*exp2(-1.24*dot(off,off));
    }else if(buildP.z<83.){
      vec2 strip=vec2(buildP.z-80.,buildP.y-4.88);
      spill+=vec3(1.433,.035,.282)*exp2(-.746*dot(strip,strip));
    }
    reflectedLight.indirectDiffuse+=spill*diffuseColor.rgb*(.484+.391*night);
    reflectedLight.indirectSpecular+=spill*(.042+.013*rain)*metalnessFactor;
  }
`
export async function createMaterials(art,probe,renderer){
  const loader=new T.TextureLoader()
  const aniso=Math.min(6,renderer.capabilities.getMaxAnisotropy())
  async function texture(url,color){
    const t=await loader.loadAsync(url)
    t.wrapS=t.wrapT=T.RepeatWrapping
    if(color)t.colorSpace=T.SRGBColorSpace
    t.anisotropy=aniso
    return {value:t}
  }
  const [plasterAlbedo,plasterNormal,brickAlbedo,brickNormal,casing,videoAlbedo]=await Promise.all([
    texture(stucco,true),texture(relief),texture(brick,true),texture(brickRelief),texture(plating),broadcast(art,renderer)
  ])
  const weather={value:new T.Vector4()}
  const facadeProbe={get value(){return probe?.texture||null}}
  const first=art.uv('room0'),second=art.uv('room1'),next=art.uv('room9')
  const roomAnchor={value:new T.Vector4().fromArray(first)}
  const roomPitch={value:new T.Vector2(second[0]-first[0],first[1]-next[1])}
  const uniforms={roomPitch,roomAnchor,videoAlbedo,plasterAlbedo,plasterNormal,brickAlbedo,brickNormal,casing,
    displayAlbedo:{value:art.map},weather,facadeProbe}
  function build(glass){
    const m=new T.MeshStandardMaterial({
      vertexColors:true,
      roughness:glass?.145:.87,
      metalness:glass?.7:.03,
      transparent:glass,
      depthWrite:!glass,
      opacity:glass?.228:1
    })
    m.name=glass?'Atrium glass':'Port Azure masonry and luminous signs'
    if(facadeProbe.value)m.defines.LOCAL_PROBE=1
    m.customProgramCacheKey=()=>glass?'az-2096-glass':'az-2096-opaque'
    m.onBeforeCompile=program=>{
      Object.assign(program.uniforms,uniforms)
      program.vertexShader='attribute vec4 surface;\n'+varyings+program.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\n'+flex)
      let fs=varyings+shader+program.fragmentShader
      if(!glass)fs=fs.replace('#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\n'+apply+'\n normal=normalize(mat3(viewMatrix)*(N+T*relief.x+B*relief.y));')
        .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+reflectedSign)
      else fs=fs.replace('#include <opaque_fragment>',storefront+'\n#include <opaque_fragment>')
      program.fragmentShader=fs
    }
    return m
  }
  return {
    wall:build(false),glass:build(true),
    sync({time=0,dusk=0,sunny=1,rain=0}){
      weather.value.set(time,dusk,sunny,rain)
    }
  }
}
