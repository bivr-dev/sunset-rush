uniform sampler2D depthMap,shopGlow;
uniform vec2 dx,lens;
uniform vec2 nearFar;
uniform vec3 eye;
uniform mat3 axes;
uniform vec4 cars[10],cues[10];
uniform vec4 sources[6];
uniform vec3 colors[6];
uniform vec3 period;
varying vec2 vUv;
#include <airwatch>

float depthAt(vec2 uv){
  float z=texture2D(depthMap,uv).r;
  return nearFar.x/(1.-z*nearFar.y);
}
vec3 viewAt(vec2 uv,float z){
  return vec3((uv*2.-1.)*lens,-1.)*z;
}
float noise(vec2 coord){
  return fract(52.982*fract(dot(coord,vec2(.06711056,.00583715))));
}
float aoAt(vec3 P,vec3 N,vec2 offset,float r){
  vec2 uv=vUv+offset;
  vec3 d=viewAt(uv,depthAt(uv))-P;
  float d2=dot(d,d);
  float horizon=max(0.,dot(N,d)-.0024-.0014*abs(P.z))*inversesqrt(.00008+d2);
  return horizon*max(0.,1.-d2/(r*r));
}
float cavity(vec3 P,vec3 N){
  if(P.z< -73.)return 1.;
  float R=.86-.018*max(0.,17.+P.z);
  float px=clamp(R/(-2.*P.z*lens.y*dx.y),7.,64.);
  float seed=noise(gl_FragCoord.xy);
  float a=6.28318*seed;
  vec2 v=vec2(cos(a),sin(a));
  float result=0.;
  for(int i=0;i<9;i++){
    v=mat2(-.737368,.67549,-.67549,-.737368)*v;
    float radius=(float(i)+seed)*.109;
    result+=aoAt(P,N,(2.1+radius*radius*px)*dx*v,R);
  }
  return 1.-clamp(result*.336,0.,.73)*(1.-smoothstep(25.,73.,-P.z));
}
float pool(vec2 diff,float r2){
  float t=clamp(1.-dot(diff,diff)/r2,0.,1.);
  return t*t;
}
vec3 lamp(vec3 rel,vec3 N){
  float len2=dot(rel,rel);
  float facing=max(.09,dot(rel,N)*inversesqrt(max(.001,len2)));
  float reach=max(0.,1.-len2/216.);
  return vec3(1.26,.927,.63)*reach*reach*facing*31./(len2+9.);
}
vec3 bank(vec3 delta,vec3 tint,vec3 N,float span){
  float d2=dot(delta,delta);
  if(d2>=span*span)return vec3(0.);
  float power=1.-d2/(span*span);
  float angle=.142+.858*max(.0,dot(N,delta)*inversesqrt(max(d2,.002)));
  return tint*angle*power*power/(.88+d2*.126);
}
vec3 lightField(vec3 P,vec3 N){
  float time=period.x,night=period.y,wet=period.z;
  vec3 value=vec3(0.);
  if(night>.015&&P.x<31.&&P.y<13.){
    vec2 local=mod(P.xz+vec2(48.,0.),96.)-vec2(48.,0.);
    vec3 bulb=vec3(-9.08,7.285,28.);
    vec3 f=vec3(local.x,P.y,local.y);
    value+=lamp(bulb-f,N);
    if(P.x<2.)value+=lamp(vec3(9.08,7.285,69.)-f,N);
    if(P.y<5.4&&P.x<0.){
      vec3 spill=texture2D(shopGlow,(P.xz+vec2(608.,416.))/vec2(640.,832.)).rgb;
      value+=spill*(1.-smoothstep(1.1,5.4,P.y))*.84;
    }
    if(P.x>-38.){
      // Real positions of the arcade fascia and the two light boxes at REEF.
      // Integrate along the nearest point on the sign instead of a point light.
      if(P.z>65.&&P.z<134.){
        vec3 fascia=vec3(clamp(P.x,-35.,-17.5),3.18,80.5);
        value+=bank(fascia-P,vec3(3.83,.067,2.32),N,11.67);
        value+=bank(vec3(-16.57,1.871,116.994)-P,vec3(.027,2.56,4.201),N,10.4);
        value+=bank(vec3(-16.536,1.927,115.495)-P,vec3(2.23,.035,2.372),N,9.4);
        value+=bank(vec3(-16.097,4.27,113.07)-P,vec3(3.32,.47,.068),N,12.36);
        value+=bank(vec3(-17.8,6.64,79.)-P,vec3(.071,1.948,2.887),N,11.);
      }
      if(P.x>-3.){
        float lateral=7.+3.67*sin(.023*P.z-.21);
        float train=abs(mod(P.z-21.*time+187.,240.)-120.);
        float rush=1.-smoothstep(14.,28.,train);
        float lead=pool(vec2(P.x-lateral,train-14.),54.);
        float iron=pool(vec2(P.x-lateral,0.),83.);
        float band=pool(vec2(P.x-13.85,mod(P.z,48.)-24.),14.);
        float floorBlend=1.-smoothstep(1.4,5.3,P.y);
        value+=(vec3(.032,.37,.606)*iron*(.183+.659*rush)+vec3(.098,.372,.499)*lead+
          vec3(.017,.925,1.186)*band)*floorBlend*(.2+.8*max(0.,N.y));
      }
    }
    value*=night;
  }
  for(int i=0;i<6;i++){
    vec4 light=sources[i];
    if(light.w<=0.)break;
    vec3 dir=light.xyz-P;
    float r=dot(dir,dir);
    float reach=1.-r/(light.w*light.w);
    if(reach<0.)continue;
    float facing=.12+.88*max(0.,dot(N,dir)*inversesqrt(r+.0003));
    value+=colors[i]*reach*reach*facing/(1.+r*.21);
  }
  if(P.y<6.){
    for(int i=0;i<10;i++){
      vec4 data=cues[i];
      if(data.x<0.)break;
      vec4 head=cars[i];
      vec2 rel=P.xz-head.xy;
      if(dot(rel,rel)>1072.)continue;
      float f=dot(rel,head.zw);
      float s=dot(rel,vec2(-head.w,head.z));
      float gap=abs(abs(s)-.681*(1.-data.w));
      float opening=1.98-data.w*1.1;
      if(f>opening&&night+wet>.03){
        float reach=1.-smoothstep(9.,31.,f);
        float cutoff=1.-smoothstep(.6,1.36+.023*f,P.y);
        float cone=1.-smoothstep(.07,.46+.284*f,gap);
        float edge=smoothstep(opening,opening+1.38,f);
        float hot=cone*cone+cone*.13;
        value+=vec3(1.74,1.65,1.39)*hot*reach*cutoff*edge*max(night,wet*.54);
      }
      if(f< -opening+.24){
        float red=pool(vec2(gap*1.6,(f+opening+.51)*.78),3.52)*(1.-smoothstep(.14,.93,P.y))*smoothstep(opening-.24,opening+.45,-f);
        value+=vec3(1.66,.024,.009)*red*(.042+.58*night+.94*data.y+.37*wet);
      }
      if(data.z>.5){
        float flash=step(0.,sin(time*17.4+float(i)*1.1));
        vec3 hue=mix(vec3(.039,.21,1.76),vec3(1.92,.008,.024),flash);
        float glow=pool(vec2(s+(flash-.5)*4.,f),108.)*(1.-smoothstep(1.1,5.,P.y));
        value+=glow*hue*(.94+.28*cos(time*29.5))*(.46+night*.81);
      }
    }
  }
  return value;
}

void main(){
  float z=depthAt(vUv);
  vec3 V=viewAt(vUv,z);
  vec3 tx=dFdx(V),ty=dFdy(V);
  vec3 N=normalize(cross(tx,ty)+vec3(.0,.0,.0000001));
  if(z>156.&&searchHead.w<=0.){
    gl_FragColor=vec4(0.,0.,0.,1.);
    return;
  }
  float ao=cavity(V,N);
  vec3 world=eye+axes*V;
  vec3 light=z>156.?vec3(0.):lightField(world,axes*N);
  gl_FragColor=vec4(light*(1.-smoothstep(77.,155.,z))+watchVolume(world,axes*N),ao);
}
