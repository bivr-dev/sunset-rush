uniform vec4 solarPosition;
uniform sampler2D openSun;
uniform float solarPower;
vec3 veiling(vec2 uv){
  if(solarPower<.001)return vec3(0.);
  vec2 v=(uv-solarPosition.xy)/solarPosition.zw;
  float k=texture2D(openSun,vec2(.5)).r;
  float radius=length(v);
  float scatter=.87*exp(-.77*radius)+.132*exp(-.18*radius);
  float line=.056*exp(-.26*abs(v.x)-6.*abs(v.y));
  return vec3(1.,.307,.055)*(scatter+line)*k*solarPower;
}

// Detect oblique edges in tone-mapped luminance. Only filter across one
// subpixel at a time, preserving the texture of masonry and asphalt.
float intensity(vec3 c){
  return dot(film(c),vec3(.25,.65,.1));
}
vec3 resolveEdges(vec3 center){
  vec2 stepUV=dx*.83;
  vec3 n=safeFetch(vUv+vec2(0.,stepUV.y));
  vec3 s=safeFetch(vUv-vec2(0.,stepUV.y));
  vec3 e=safeFetch(vUv+vec2(stepUV.x,0.));
  vec3 w=safeFetch(vUv-vec2(stepUV.x,0.));
  float c=intensity(center);
  vec4 l=vec4(intensity(n),intensity(s),intensity(e),intensity(w));
  float diff=max(c,max(max(l.x,l.y),max(l.z,l.w)))-min(c,min(min(l.x,l.y),min(l.z,l.w)));
  if(diff<.082)return center;
  vec2 slope=vec2(l.y-l.x,l.z-l.w);
  vec2 dir=slope/(length(slope)+.006)*dx;
  vec3 a=safeFetch(vUv+dir*.68);
  vec3 b=safeFetch(vUv-dir*.68);
  float edge=smoothstep(.082,.37,diff);
  float detail=abs(.25*dot(l,vec4(1.))-c)/(diff+.003);
  vec3 adjacent=.5*(a+b);
  float accept=1.-smoothstep(.12,.44,abs(intensity(adjacent)-c));
  vec3 mid=mix(center,adjacent,.436*accept*edge);
  return mix(mid,.25*(n+s+e+w),.16*smoothstep(.22,.72,detail)*edge);
}
