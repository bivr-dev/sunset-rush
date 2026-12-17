// Glass behind the outer mullions sees the current street cube. Surface rain
// moves in world space, so it stays on each face while the player orbits it.
export const storefront=/* glsl */`
  vec3 N=normalize(buildN);
  vec3 V=normalize(buildP-cameraPosition);
  float rim=pow(1.-clamp(abs(dot(V,N)),0.,1.),3.);
  vec2 pos=vec2(buildP.x+buildP.z,buildP.y);
  vec2 rainUV=pos*vec2(2.65,.32)+vec2(.74,weather.x*.159);
  float speckle=texture2D(plasterAlbedo,pos*.9375).g;
  float drip=smoothstep(.329,.542,texture2D(plasterAlbedo,rainUV).g);
  vec2 bead=(texture2D(plasterNormal,pos*1.16).xy-.5);
  N=normalize(N+vec3(bead.x,bead.y,bead.x)*weather.w*(drip*2.6+.413));
  vec3 env=windowGlass(V,N,buildUV.w*.11+.46,.28);
  outgoingLight=outgoingLight*.051+env*vec3(.70,.81,.91);
  outgoingLight*=.816+.659*speckle+weather.w*drip;
  diffuseColor.a+=rim*.39+.069*weather.w+.042*speckle;
  if(buildUV.z>18.5){
    vec2 point=buildUV.xy;
    float edge=min(min(point.x,1.-point.x),min(point.y,1.-point.y));
    float seal=exp2(-47.*abs(edge));
    float bottom=exp2(-13.*point.y);
    vec3 key=mix(vec3(.089,.581,.84),vec3(.874,.028,.192),buildUV.w);
    outgoingLight+=key*(seal*.8+bottom*.53);
    diffuseColor.a*=.48;
  }else if(buildUV.z>16.5){
    float shadow=pow(clamp(buildUV.y,0.,1.),2.);
    outgoingLight=vec3(.009,.006,.019);
    diffuseColor.a=shadow*.54*buildUV.w;
  }
`

export const pane=/* glsl */`
  vec3 V=normalize(buildP-cameraPosition);
  float facing=clamp(abs(dot(N,V)),0.,1.);
  float fresnel=pow(1.-facing,3.);
  vec3 env=windowGlass(V,N,phase,.123+.266*phase);
  float strip=0.;
  if(kind==13||kind==23){
    // Intersect a shallow room behind the pane. The shade, reveal and
    // ceiling use the same local ray while the metal mullions stay in 3D.
    vec2 cell=roomPitch;
    vec2 extent=roomAnchor.zw-roomAnchor.xy;
    vec2 start=roomAnchor.xy+floor((buildUV.xy-roomAnchor.xy+.0002)/cell)*cell;
    vec2 local=clamp((buildUV.xy-start)/extent,.001,.999);
    vec2 ray=vec2(dot(V,T)*.418,dot(V,B)*.761)/max(.086,facing);
    vec2 length2D=(.5-sign(ray)*(local-.5))/max(abs(ray),vec2(.0001));
    float depth=min(1.,min(length2D.x,length2D.y));
    vec2 hit=local+ray*depth;
    vec2 wall=clamp(hit,.016,.984);
    float shadow=1.;
    if(depth<.999){
      if(length2D.x<length2D.y){
        wall.x=.5+.46*sign(ray.x)*(.328+depth*.663);
        shadow=.44+.285*depth;
      }else{
        wall.y=.5+.445*sign(ray.y)*(.494+depth*.481);
        shadow=ray.y>0.?.357:.614;
        float lamp=1.-smoothstep(.021,.071,abs(depth-.591));
        strip=lamp*smoothstep(.09,.251,min(wall.x,1.-wall.x))*step(0.,ray.y);
      }
    }
    vec3 room=textureGrad(displayAlbedo,start+wall*extent,ax,ay).rgb;
    art=mix(art,room*shadow,.88);
    float blind=1.-smoothstep(.654,.794,phase);
    float edge=min(min(local.x,1.-local.x),min(local.y,1.-local.y));
    art*=smoothstep(-.041,.086,edge);
    float slat=1.-smoothstep(.034,.124,abs(fract(local.y*14.)-.5));
    art*=1.-blind*slat*smoothstep(.247,.931,local.y)*.459;
  }
  vec3 cool=vec3(.258,.631,1.);
  vec3 bulb=phase<.46?vec3(.977,.314,.115):phase<.64?vec3(.72,.129,.46):cool;
  float lamp=(.127+.77*night)*step(.278,phase)*(.39+.76*phase);
  float ambient=.053*(1.-night)+.024;
  float silver=kind==8?.327:.445;
  produced=(silver+fresnel*.51)*env*diffuseColor.rgb+art*bulb*(lamp+ambient);
  if(kind==23)produced+=art*bulb*(.668+.275*night);
  produced+=strip*bulb*lamp*1.325;
  produced*=mix(.79,1.15,phase);
  diffuseColor.rgb=vec3(.0);
  roughnessFactor=.162;
  metalnessFactor=.82;
`
