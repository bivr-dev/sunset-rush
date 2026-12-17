uniform sampler2D waterMirror,wearMap;
uniform mat4 mirrorProjection;
uniform float mirrorWeight,wet,precip,clock;
uniform vec3 weatherGrade;
// Capillary stains are fixed in world space. Water collects in the same
// depressions every time rain returns, with separate dry mineral islands.
float inundation(vec2 st, float dent, float pore){
  vec2 level=texture2D(wearMap,st*.0158-.117).br;
  float bath=texture2D(wearMap,st*.0082+.1).b;
  float dip=1.42*(.51-level.r)+1.91*(.498-bath)+dent+.114*(1.-level.g)+.09*pore;
  float depth=wet*.78+dip;
  return smoothstep(.464,.825,depth);
}

// One expanding capillary wave. Epochs vary within each cell so the next
// impact is at a different point and doesn't repeat on a common beat.
vec3 impact(vec2 field,float time,float phase){
  vec2 id=floor(field);
  vec3 h=fract(vec3(id.xyx)*vec3(.1031,.0973,.1099)+phase);
  h+=dot(h,h.zyx+31.19);
  vec3 pick=fract((h.xzy+h.yxz)*h.zxy);
  float beat=time*(.91+1.72*pick.z)+pick.x;
  vec2 seed=fract(pick.xy+floor(beat)*vec2(.653,.383));
  vec2 r=fract(field)-.5-(seed-.5)*.564;
  float dist=length(r);
  float age=fract(beat);
  float ring=(dist-(.112+.131*pick.x)*sqrt(age))*(1.+.29*pick.y);
  float envelope=1.-smoothstep(.012,.071,abs(ring));
  float crest=sin(ring*143.)*envelope*(1.-age)*(.4+.6*pick.y);
  float splash=exp(-dist*dist*936.)*(1.-smoothstep(.061,.21,age));
  return vec3(r*crest/max(.042,dist),abs(crest)+splash*.72);
}

vec3 surfaceFilm(vec3 P,vec3 N,vec3 viewVector,float rough,float pool,float breakup,vec2 slope,float glaze){
  if(mirrorWeight<=.01||wet<=.04||glaze<.003)return vec3(0.);
  float d=length(viewVector);
  vec4 p=mirrorProjection*vec4(P.x,.022,P.z,1.);
  vec2 coord=p.xy*.5/p.w+.5;
  float roughWater=clamp(rough*.704+.29-pool*.383,.04,.83);
  float ndv=clamp(dot(N,viewVector)/max(.001,d),.02,1.);
  float rim=pow(1.-ndv,3.47);
  float cover=mix(.18,.83,pool)+.17*wet;
  vec2 offset=slope*vec2(.337,.465)*roughWater;
  coord+=offset;
  // Ripples are tied to precipitation rather than the residual sheen.
  float pulse=0.;
  if(precip>.003&&d<27.){
    float fade=(1.-smoothstep(9.,26.,d))*precip*mix(.19,1.,pool);
    vec3 ripple=impact(P.xz*2.63,clock,.213);
    ripple+=.61*impact(mat2(.8,.6,-.6,.8)*P.xz*4.11,clock,.641);
    pulse=fade*ripple.z;
    coord+=vec2(.012,.019)*fade*ripple.xy;
  }
  vec2 edgeDist=min(coord,1.-coord);
  float edge=smoothstep(.0,.058,min(edgeDist.x,edgeDist.y));
  float lod=clamp(.347+roughWater*6.6+smoothstep(16.,58.,d)*.404,.34,4.77);
  vec2 delta=vec2(.00051,roughWater*roughWater*.074+.00075);
  vec3 sampleA=textureLod(waterMirror,coord,lod).rgb;
  vec3 sampleB=textureLod(waterMirror,coord+delta,lod+.88).rgb;
  vec3 sampleC=textureLod(waterMirror,coord-delta,lod+.88).rgb;
  vec3 refl=sampleA*.53+(sampleB+sampleC)*.235;
  float amount=clamp(cover*glaze*1.48,0.,1.21);
  float reflectance=mix(.064+.358*rim,.085+.689*rim,pool);
  float weight=reflectance*amount*breakup*wet;
  // A drop breaks up the reflected colour. Dark areas catch very little
  // light, even in a hard shower.
  vec3 lit=vec3(.274,.425,.68)+min(refl,vec3(1.6))*1.1;
  return refl*weight*edge+(.041+.12*rim)*pulse*glaze*lit;
}
