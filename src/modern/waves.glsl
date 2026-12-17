uniform float mirrorWeight;
uniform sampler2D waterMirror,windMap;
uniform mat4 mirrorProjection;
uniform vec4 waterClock;
uniform vec3 seaFog,sunAxis;
varying vec3 vWorld,vSlope;

void main(){
  float time=waterClock.x;
  float solar=waterClock.y;
  float night=waterClock.z;
  float rain=waterClock.w;
  vec3 toEye=cameraPosition-vWorld;
  float d=length(toEye);
  vec3 V=toEye/d;
  vec2 p=vWorld.xz;
  vec3 a=texture2D(windMap,p*.046+vec2(time*.029,time*.002)).rgb-.5;
  vec3 b=texture2D(windMap,p.yx*.152+vec2(-time*.013,time*.048)).grb-.5;
  vec3 c=texture2D(windMap,p*.39+vec2(time*.059,-time*.032)).rgb-.5;
  float bank=p.x-52.44+.639*sin(time*1.27+.113*p.y)+.32*sin(.84*p.y+.92*time)+a.z*.35;
  if(bank<0.)discard;
  vec3 ripple=a+b*.47+c*.341;
  vec3 N=normalize(vSlope+vec3(ripple.x,0.,ripple.y)*(.29+.215*rain));
  vec3 bounce=reflect(-V,N);
  float grazing=pow(1.-clamp(dot(N,V),.01,1.),3.25);
  float gleam=max(0.,dot(bounce,sunAxis));
  float shallows=1.-smoothstep(1.,53.,bank);
  vec3 water=mix(vec3(.009,.08,.118),vec3(.021,.284,.28),shallows);
  water*=.88+.29*solar+.32*ripple.z;
  vec3 surface=mix(vec3(.165,.163,.224),vec3(1.,.526,.282),pow(gleam,3.2));
  surface=mix(surface,vec3(.32,.54,.85),solar);
  surface=mix(surface,vec3(.009,.018,.042),night);
  vec4 clip=mirrorProjection*vec4(p.x,.058,p.y,1.);
  vec2 uv=.5+.5*clip.xy/max(.02,clip.w);
  uv+=N.xz*vec2(.107,.134)/(1.+d*.013);
  float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
  vec3 reflected=texture2D(waterMirror,clamp(uv,.001,.999),.243).rgb;
  surface=mix(surface,min(reflected,vec3(6.)),mirrorWeight*smoothstep(.0,.11,edge)*.88);
  float pulse=sin(bank*2.39+time*2.27+sin(p.y*.52)+a.z*5.);
  float foam=clamp(1.15-smoothstep(.1,.58,bank+b.z*.3)+smoothstep(.853,1.,pulse)*.75,0.,1.)*exp(-.28*bank);
  foam*=smoothstep(-.45,.07,c.z);
  vec3 color=mix(water*(1.-.912*night),surface,.125+.645*grazing);
  color+=vec3(1.,.72,.36)*(pow(gleam,255.)*.7+pow(gleam,1820.)*6.)*(1.-rain)*(1.-.98*night);
  color=mix(color,vec3(.89,.845,.75)*(1.-.9*night),foam);
  float depth=1.-exp(-.00185*d);
  color=mix(color,seaFog,.44*depth+.51*smoothstep(355.,950.,d));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}
