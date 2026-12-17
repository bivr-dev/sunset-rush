// A single draw call per block carries the clear coat, exposed fasteners,
// mechanical louvers, light guides and animated LED panels.
if(kind==34){
  vec2 q=buildUV.xy;
  float a=phase>.5?1469.:1401.;
  float route=fract(q.x*.821+.121*weather.x+phase*.157);
  vec2 origin=vec2(a+3.+q.y*54.,1162.-route*893.)/2048.;
  vec2 factor=vec2(-54.,-733.)/2048.;
  vec3 characters=textureGrad(videoAlbedo,origin,ax.yx*factor,ay.yx*factor).rgb;
  totalEmissiveRadiance=characters*diffuseColor.rgb*1.51;
  diffuseColor.rgb*=.046;
  metalnessFactor=.281;
  roughnessFactor=.347;
}else if(kind==29||kind==30||kind==31){
  vec3 print=textureGrad(videoAlbedo,buildUV.xy,ax,ay).rgb;
  vec3 view=normalize(buildP-cameraPosition);
  float fresnel=pow(1.-clamp(abs(dot(N,view)),0.,1.),4.);
  float pitch=kind==30?.041:.009;
  vec2 pixels=meter/pitch;
  vec2 texel=fract(pixels)-.5;
  float mask=1.-smoothstep(.18,.67,max(length(ux),length(uy))/pitch);
  float cell=smoothstep(.2,.37,dot(texel,texel));
  float luma=dot(print,vec3(.29,.58,.13));
  float refresh=fract(.174*weather.x+buildP.y*.093+phase*.3);
  float rolling=smoothstep(.8,.975,refresh)*(1.-smoothstep(.98,1.,refresh));
  float pulse=.96+.038*sin(weather.x*1.79+phase*6.4)+.11*rolling;
  vec3 bloomTint=vec3(.032,.014,.073)*luma;
  // A matte vinyl maintenance label sits on top of the clear coat.
  if(kind==31){
    diffuseColor.rgb*=print;
    roughnessFactor=.435;
    totalEmissiveRadiance=print*(.22+.36*night);
  }else{
    vec3 shine=windowGlass(view,N,.44,.73);
    vec3 lit=pow(max(print,vec3(0.)),vec3(1.115,.99,1.02));
    lit+=bloomTint;
    lit*=diffuseColor.rgb*phase*(.89+.095*night+.145*weather.z)*pulse;
    if(kind==29)lit*=1.-.22*night;
    lit*=1.+(.14-.59*cell)*mask;
    totalEmissiveRadiance=lit+shine*(.013+.079*fresnel);
    diffuseColor.rgb*=.015;
    metalnessFactor=.28;
    roughnessFactor=.19-.064*rain;
  }
}else if(kind==28){
  float travel=fract(meter.x*.072-meter.y*.118+weather.x*.39+phase);
  float surge=pow(smoothstep(.12,.6,travel)*(1.-smoothstep(.61,.89,travel)),3.);
  float strip=fract((meter.x+meter.y)*7.1);
  float cells=1.-smoothstep(.014,.053,max(length(ux),length(uy)));
  float seam=1.-.49*cells*(1.-smoothstep(.0,.084,strip));
  totalEmissiveRadiance=mix(diffuseColor.rgb,vec3(1.),surge*.116)*phase*(.79+.45*surge+.125*night)*seam;
  diffuseColor.rgb*=.055;
}else{
  vec3 view=normalize(buildP-cameraPosition);
  vec3 env=windowGlass(view,N,phase*.251+.347,.872);
  vec2 grainUV=meter*vec2(.294,1.04)+phase;
  float metal=textureGrad(plasterAlbedo,grainUV,ux*vec2(.294,1.04),uy*vec2(.294,1.04)).g;
  vec2 brushed=meter*vec2(.83,8.2);
  vec2 scuff=textureGrad(plasterNormal,brushed,ux*vec2(.83,8.2),uy*vec2(.83,8.2)).xy-.5;
  vec2 rainUV=meter*vec2(2.6,.14)+vec2(.0,weather.x*.036);
  float water=textureGrad(plasterAlbedo,rainUV,ux*vec2(2.6,.14),uy*vec2(2.6,.14)).r;
  float streak=smoothstep(.32,.51,water)*(rain*.82+.123);
  float film=smoothstep(.21,.34,metal);
  relief=scuff*1.13+vec2(.12,-.016)*streak;
  float polish=kind==26?.79:.46;
  float rough=.315+(film-.5)*.129-.183*streak-.074*rain;
  float soft=max(length(ux),length(uy));
  float grit=clamp(.652+metal*1.07+.34*water,.63,1.37);
  float mount=1.;
  if(kind==25){
    vec2 scale=vec2(.3125,.3125);
    vec2 at=meter*scale+vec2(.631,.472)+phase;
    vec3 plate=textureGrad(casing,at,ux*scale,uy*scale).rgb;
    float scratch=smoothstep(.648,.91,plate.b);
    float dull=1.-smoothstep(.193,.437,plate.b);
    mount=clamp(plate.b*1.73,.081,1.18);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.411,.457),scratch*.67);
    polish+=.423*scratch;
    rough+=.263*dull-.128*scratch;
    relief+=clamp((plate.xy-.5)*2.41,-.923,.923);
  }else if(kind==27||kind==32){
    float pitch=kind==27?.081:.038;
    float sharpness=1.-smoothstep(.25,.788,soft/pitch);
    vec2 tile=fract(meter/pitch);
    float groove=smoothstep(.05,.15,tile.y)*(1.-smoothstep(.31,.955,tile.y));
    float holes=step(.41,distance(tile,vec2(.5)));
    float line=kind==27?groove:holes;
    mount=mix(.55,.08+.94*line,sharpness);
    relief.y+=sharpness*(.5-line)*.478;
    rough+=.081;
    polish=.67;
  }
  diffuseColor.rgb*=mount*grit*(1.-.17*streak-.14*rain);
  roughnessFactor=clamp(rough,.089,.819);
  metalnessFactor=polish;
  float fresnel=pow(1.-clamp(abs(dot(N,view)),0.,1.),3.);
  totalEmissiveRadiance+=env*(.225+.51*fresnel+.115*rain)*diffuseColor.rgb;
}
