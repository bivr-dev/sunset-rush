// Aerosol absorption and a shallow maritime cloud bank. The sampled density
// varies through the deck. A displaced sample towards the sun approximates
// the distance to a lit edge. The whole field is continuous across cube faces.
float massAt(vec2 uv,float y){
  vec3 body=textureLod(vapor,uv,0.).xyz;
  vec3 curls=textureLod(vapor,uv*2.774+body.yz*.037+vec2(.071,y*.036),.22).xyz;
  vec3 fine=textureLod(vapor,uv*6.41+curls.yz*.05+vec2(.076,-uTime*.000244),.64).xyz;
  float n=dot(body,vec3(.47,.152,.075))+dot(curls,vec3(.112,.07,.031))+dot(fine,vec3(.05,.027,.013));
  return n-.142*abs(y-.48)-.27*pow(abs(2.*y-1.),4.);
}

vec4 stratus(vec3 D,float sep,vec3 original,float rad,float haze,vec3 noon,vec3 overcast){
  vec3 dusk=mix(vec3(.002,.012,.058),vec3(.002,.112,.24),haze);
  float cone=exp(-sep*10.49);
  float fading=exp(-max(.0,D.y)*9.);
  float thin=smoothstep(.11,.7,lum(original));
  float coast=exp(-3.54*abs(D.y-.099));
  vec3 glow=vec3(.599,.066,.092)*cone*(.57+coast);
  dusk+=vec3(.057,.001,.059)*rad*coast;
  dusk+=vec3(.054,.176,.265)*(.68+.24*thin)*fading;
  dusk+=original*vec3(.036,.046,.091)*(.49+.86*thin)*(.37+.586*rad);
  dusk+=glow+vec3(.503,.113,.035)*thin*cone;
  float moon=uNight,day=uDay,storm=uRain;
  vec3 eveningGrade=vec3(.649+.542*cone,.729+.237*cone,.804);
  vec3 back=dusk*eveningGrade+vec3(.002,.008,.027)*rad;
  vec3 midnight=midnightSky(D,haze,sep);
  back=mix(back,noon,day);
  back=mix(back,midnight,moon);
  back=mix(back,overcast*mix(1.19,.16,moon),storm);
  if(D.y<.039)return vec4(back,1.);
  float deckFade=smoothstep(.039,.174,D.y)*(1.-smoothstep(.621,.99,D.y));
  vec2 wind=vec2(uTime*.000304,-uTime*.000158);
  vec2 aspect=vec2(.216,.391);
  vec2 drift=vec2(.736,.3914)+wind+cameraPosition.xz*.000019;
  vec2 ray=D.xz*aspect/(D.y+.076);
  vec2 uv=drift+ray;
  float disk=exp(-15.*sep);
  float tr=1.;
  float j=hash(gl_FragCoord.xy)*.831+.071;
  vec3 c=vec3(0.);
  for(int i=0;i<12;i++){
    float y=(float(i)+j)/12.;
    vec2 coord=uv+ray*(y-.5)*.091;
    float d=massAt(coord,y);
    float amount=.562*smoothstep(.419,.613,d+.042*storm-.033*moon*cone-.016*day)*deckFade;
    if(amount<.007)continue;
    vec2 l=coord+sunDir.xz*aspect*.023;
    vec3 shade=textureLod(vapor,l,.087).rgb;
    float light=dot(shade,vec3(.617,.246,.137));
    float travel=clamp(2.78*(light-.45)+1.93*(d-.514),0.,1.);
    float edge=smoothstep(.018,.121,d+.076-light);
    vec3 base=mix(vec3(.006,.011,.047),vec3(.022,.067,.137),1.-travel);
    base+=vec3(.013,.006,.041)*coast*rad;
    vec3 hot=mix(vec3(.019,.113,.253),vec3(1.308,.098,.058),rad*rad*rad);
    vec3 lining=mix(vec3(.014,.168,.376),vec3(3.01,.66,.084),cone);
    vec3 bounce=hot*(1.-travel)*(.058+.51*cone);
    vec3 lit=lining*(.164+1.238*cone)*edge*(1.-travel*.93);
    vec3 scattered=base+lit+bounce+vec3(.611,.176,.026)*disk;
    scattered*=eveningGrade;
    float lightEdge=(1.-travel)*(.23+.77*edge);
    vec3 silver=vec3(.027,.088,.173)*lightEdge+vec3(.057,.296,.872)*cone*(.174+1.55*lightEdge);
    vec3 ni=mix(vec3(.005,.007,.025),vec3(.056,.011,.081),haze*haze);
    ni+=vec3(.061,.006,.071)*coast*(.29+edge)*travel+silver;
    vec3 highNoon=mix(vec3(.219,.361,.581),vec3(.928,1.078,1.174),1.-travel);
    highNoon+=lightEdge*vec3(.71,.66,.54);
    vec3 wet=mix(vec3(.041,.057,.114),vec3(.306,.487,.665),lightEdge)*mix(1.,.124,moon);
    wet+=vec3(.092,.014,.061)*moon*fading;
    scattered=mix(scattered,highNoon,day);
    scattered=mix(scattered,ni,moon);
    scattered=mix(scattered,wet,storm);
    c+=amount*scattered*tr;
    tr*=1.-amount;
  }
  return vec4(back*tr+c,.17+.83*tr);
}
