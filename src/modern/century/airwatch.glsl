// Integrate light through the part of a helicopter beam between the eye
// and the nearest visible surface. The lower footprint matches the game
// search radius even when the pilot points the light at an oblique angle.
uniform vec4 searchHead,searchEnd;
vec3 watchVolume(vec3 P,vec3 N){
  if(searchHead.w<=0.)return vec3(0.);
  vec3 lamp=searchHead.xyz;
  vec3 target=searchEnd.xyz;
  float range=searchHead.w;
  float lock=searchEnd.w;
  vec3 span=target-lamp;
  float h=-span.y;
  vec3 pixel=P-eye;
  float farD=length(pixel);
  vec3 V=pixel/farD;
  float time=period.x;
  float drift=fract(.74*time);
  vec3 source=vec3(.473,.713,1.);
  vec3 scan=mix(vec3(.016,1.033,1.67),vec3(1.97,.086,.022),lock);
  float s=(lamp.y-P.y)/h;
  vec2 off=P.xz-(lamp.xz+s*span.xz);
  float dist=length(off)/max(.151,range*s);
  vec3 color=vec3(0.);
  // Smooth falloff across the vehicle, the pavement and the water's edge.
  if(dist<1.26&&s>.01&&s<1.08){
    float fade=1.-smoothstep(.455,1.103,dist);
    float spec=max(.1,dot(N,normalize(lamp-P)));
    float gain=1.17/((s+.124)*(s+.124));
    float line=(1.-smoothstep(.012,.051,abs(dist-.925)))*.56;
    float sweepPhase=1.-smoothstep(.01,.048,abs(dist-drift));
    float phase=(.5+.5*cos(atan(off.y,off.x)*6.-time*4.));
    float rays=step(.243,phase);
    color+=source*min(3.,gain)*fade*(.253+.96*spec);
    color+=scan*spec*(line*rays+sweepPhase*.23*(1.-drift))*smoothstep(.812,.99,s);
  }
  // Intersect with a bounding sphere, then use the cone equation at each
  // integration point. This handles shots taken from inside the light.
  vec3 rel=lamp+span*.57-eye;
  float t=dot(rel,V);
  float rr=.336*dot(span,span)+range*range;
  float chord=rr-dot(rel,rel)+t*t;
  if(chord<0.)return color;
  float halfD=sqrt(chord);
  float from=max(0.,t-halfD);
  float to=min(farD,t+halfD);
  if(from>=to)return color;
  float lengthPer=(to-from)/15.;
  float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float depth=0.;
  for(int i=0;i<15;i++){
    vec3 p=eye+V*(from+(float(i)+seed)*lengthPer)-lamp;
    float u=-p.y/h;
    if(u<.002||u>1.)continue;
    vec2 d=p.xz-u*span.xz;
    float aperture=.112+range*u;
    float r=dot(d,d)/(aperture*aperture);
    float feather=1.-smoothstep(.197,1.07,r);
    depth+=feather*max(.0,1.-.67*r)/(.134+u*u);
  }
  float mist=(.023+period.z*.015)*min(2.,lengthPer);
  return color+source*(1.-exp(-depth*mist))*.932;
}
