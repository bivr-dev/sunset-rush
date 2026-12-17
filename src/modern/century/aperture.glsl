// Thin lens in millimetres. Calculate a circle of confusion in output pixels
// from actual perspective depth. The in-focus interval covers the whole car.
// This optional still-camera pass is off during regular driving.
uniform vec4 optics;
uniform vec2 inverseClip;
uniform sampler2D focalDepth;
float distanceAt(vec2 uv){
  return 1./max(.00001,inverseClip.x+inverseClip.y*texture2D(focalDepth,uv).x);
}
vec3 aperture(vec3 center){
  if(optics.x<=0.)return center;
  float d=distanceAt(vUv);
  float fall=max(0.,abs(d-optics.x)-optics.y);
  float coc=min(optics.w,optics.z*fall/d);
  if(coc<.49)return center;
  float turn=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec2 arm=vec2(cos(turn),sin(turn));
  float weights=1.;
  vec3 sum=center;
  float farSide=step(optics.x,d);
  // Rotate a low-discrepancy disk per pixel. Discard foreground fragments
  // in distant bokeh so a car edge doesn't smear across the skyline.
  for(int i=0;i<36;i++){
    arm=mat2(-.7373689,.6754903,-.6754903,-.7373689)*arm;
    vec2 uv=clamp(vUv+dx*arm*coc*sqrt((float(i)+.5)/36.),vec2(0.),vec2(1.));
    float delta=distanceAt(uv)-optics.x;
    float overlap=smoothstep(.12*fall+.09,.67*fall+.38,delta*(2.*farSide-1.));
    if(overlap>.005){
      vec3 c=safeFetch(uv);
      float peak=max(c.r,max(c.g,c.b));
      float w=overlap*(1.+.36*smoothstep(.72,4.2,peak));
      sum+=min(c,vec3(9.))*w;
      weights+=w;
    }
  }
  return mix(center,sum/weights,smoothstep(.49,1.54,coc));
}
