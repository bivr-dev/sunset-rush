// Only the lower bolsters can intrude on the chase camera. Clip in world
// space so the same cut is visible in the wet street and the paint reflections.
if(ionWorld.y<7.){
  vec2 off=ionWorld.xz-ionSubject.xy;
  float u=clamp(dot(off,ionRay.xy)*ionRay.w,0.,1.);
  float eye=smoothstep(.41,.81,length(off-ionRay.xy*u));
  vec2 local=abs(vec2(dot(off,ionSubject.zw),dot(off,vec2(-ionSubject.w,ionSubject.z))));
  float f=mix(smoothstep(.05,.46,max(local.x-2.32,local.y-1.11)),smoothstep(.29,.65,length(off)),ionRay.z);
  // Supports are decorative. Keep the player's actual aiming ray clear
  // ahead as well as behind the shoulder, including while scoped.
  float along=dot(off-ionRay.xy,ionAim.xz);
  if(along>0.&&along<73.){
    float clearance=abs(dot(off-ionRay.xy,vec2(ionAim.z,-ionAim.x)));
    float aperture=.72+.035*along;
    eye=min(eye,smoothstep(aperture,aperture+.48,clearance));
  }
  if(min(f,eye)<.995&&min(f,eye)<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;
}
vec3 pigment=diffuseColor.rgb;
float wear=clamp(oxide.g*20.,.22,2.66);
float night=ionClock.y;
float dampness=ionClock.w+ionClock.z*(1.-ionClock.w);
if(ionAlloy.x<.5){
  float coat=ionAlloy.y;
  float patina=smoothstep(1.43,2.57,wear);
  vec3 stock=pigment*mix(.62,1.29,clamp(wear*.63,0.,1.));
  diffuseColor.rgb=mix(stock,vec3(.28,.264,.239),patina*.57);
  metalnessFactor=clamp(ionAlloy.z+.14*patina,0.,.93);
  roughnessFactor=clamp(roughnessFactor*coat*(1.83-.71*dampness)+.16*patina,.123,.92);
}else if(ionAlloy.x<2.5){
  float pulse=1.;
  if(ionAlloy.x>1.5){
    float trip=fract((ionWorld.z+ionWorld.x*.23)*.026-ionClock.x*.77+ionAlloy.z);
    pulse=.24+1.77*smoothstep(.73,.98,trip);
  }
  totalEmissiveRadiance+=pigment*ionAlloy.y*pulse*(.74+night*.49);
  metalnessFactor=.07;
  roughnessFactor=.23;
  diffuseColor.rgb*=.22;
}else{
  // Backlit saloon. Blinds, struts and occluded seats live behind a thin
  // surface of polarized glass, with a small parallax shift around the sill.
  float band=stockPoint.y;
  float span=stockPoint.z;
  float pos=abs(fract(span*.851+.5)-.5);
  float windowWall=smoothstep(.025,.064,pos);
  float blind=smoothstep(.865,.91,band)*(1.-smoothstep(1.8,2.21,band));
  float gap=step(.08,fract(band*7.));
  vec3 pane=mix(vec3(.11,.29,.44),pigment,blind);
  float chair=mix(.22,1.,smoothstep(.9,1.42,band-.115*sin(span*6.)));
  float show=windowWall*chair*mix(.76,1.,gap);
  float edge=smoothstep(.01,.06,abs(pos-.29));
  totalEmissiveRadiance+=pane*show*mix(.48,1.,edge)*ionAlloy.y*(.56+night*.84);
  roughnessFactor=.122;
  metalnessFactor=.52;
  diffuseColor.rgb=vec3(.024,.11,.169)*(.5+.5*windowWall);
}
