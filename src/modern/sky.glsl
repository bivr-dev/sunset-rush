uniform vec3 sunDir;
uniform sampler2D skyA, skyB, dayMap, vapor;
uniform float uTime,uNight,uDay,uRain;
varying vec3 vRay;
const float PI=3.14159265359;
vec3 hdr(sampler2D tex,vec2 uv){
  return (exp2(texture2D(tex,vec2(uv.x,clamp(uv.y,.0002,.9995))).rgb*8.)-1.)/6.;
}
float lum(vec3 rgb){return dot(rgb,vec3(.29,.6,.11));}
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}

#include <vapor_chunks>
void main(){
  vec3 ray=normalize(vRay);
  float elev=max(0.,asin(ray.y));
  float altitude=asin(sunDir.y);
  float u=.60+(atan(ray.x,-ray.z)-atan(sunDir.x,-sunDir.z))/(PI*2.);
  float sep=length(ray-sunDir);
  float v=elev*.63662;
  float rad=exp(-sep*2.25);
  float away=1.-smoothstep(.1,1.25,elev);
  vec3 dusk=hdr(skyA,vec2(u+uTime*.00003,elev*.37));
  float a=fract(0.623+(u-.6)*.922+uTime*.000023);
  float openSky=smoothstep(.482,.54,a)*(1.-smoothstep(.771,.84,a));
  float h=.036+v*.764+v*v*.56;
  vec3 sunCloud=hdr(skyB,vec2(a,h));
  float clouds=max(openSky,smoothstep(.438,.58,v))*(1.-smoothstep(.53,.74,v));
  vec3 cirrus=hdr(dayMap,vec2(u-.26+uTime*.000049,v*1.3+.23));
  float contrast=log2(1.+10.*lum(dusk))*0.20;
  float cloud=log2(1.+9.*lum(sunCloud))*0.31;
  float cuts=clamp((cirrus.r-.38*cirrus.b)*2.,0.,1.);
  vec3 top=mix(vec3(.118,.193,.396),vec3(.33,.16,.25),rad);
  vec3 horizon=mix(vec3(.58,.246,.201),vec3(1.16,.421,.139),rad);
  vec3 sky=mix(top,horizon,exp(-2.9*elev));
  sky+=vec3(.86,.24,.07)*max(-.04,contrast-.69)*(.22+rad);
  vec3 high=hdr(skyB,vec2(a,h+.0021));
  vec3 low=hdr(skyB,vec2(a,h-.0028));
  float contour=lum(sunCloud-.37*high-.63*low);
  float lining=clamp(contour,-.41,1.27);
  vec3 cloudColor=pow(max(vec3(.003),sunCloud),vec3(.862,.76,.776))*vec3(.195,.106,.165);
  cloudColor+=vec3(.34,.089,.048)*rad+vec3(.32,.075,.014)*exp(-v*4.);
  cloudColor+=vec3(.254,.149,.064)*lining;
  cloudColor=mix(cloudColor,vec3(1.13,.361,.135),exp(-elev*17.));
  sky=mix(sky,cloudColor,.95*clouds);
  sky+=vec3(.15,.047,.015)*smoothstep(.9,1.4,cloud)*clouds;
  sky+=vec3(.239,.069,.045)*cuts*away*(1.-clouds);
  sky+=vec3(.41,.084,.011)*exp(-sep*18.);
  sky=cloudsAt(sky,ray,sep);
  vec3 noon=hdr(dayMap,vec2(u+uTime*.00016,v));
  noon=mix(vec3(.31,.614,.943),noon*vec3(.37,.669,1.03),clamp(1.-exp(-elev*8.),0.,1.));
  float nearStorm=clamp(log2(1.+lum(cirrus)*4.)*.4,0.,1.);
  vec3 overcast=mix(vec3(.022,.039,.104),vec3(.216,.241,.368),nearStorm*.75+.25*exp(-elev*5.));
  vec4 banks=stratus(ray,sep,sky,rad,exp(-elev*3.),noon,overcast);
  sky=banks.rgb;
  float disk=1.-smoothstep(.030,.0325,sep);
  float aureole=exp(-sep*21.)+.18*exp(-sep*11.);
  vec3 sun=vec3(1.,.219,.059)*(1.451*aureole)*(.322+.678*banks.a)+vec3(10.64,3.34,.917)*disk*banks.a;
  sun=mix(sun,vec3(1.,.91,.58)*(6.*aureole+disk*15.),uDay);
  sun=mix(sun,lunarSurface(ray,sep)*(.11+.89*banks.a),uNight);
  sky+=sun*(1.-smoothstep(.2,.96,uRain));
  gl_FragColor=vec4(max(vec3(0.),sky),1.);
}
