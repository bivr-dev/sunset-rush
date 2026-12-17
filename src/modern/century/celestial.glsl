// The moon is a distant sphere evaluated in view directions. Relief and
// basalt come from independent frequency bands of the tileable noise field.
// Project the disc in a tangent basis so it stays round in mirrors and probes.
vec3 lunarSurface(vec3 ray,float sep){
  if(sep>.042)return vec3(0.);
  vec3 east=normalize(cross(sunDir,vec3(0.,1.,0.)));
  vec3 north=cross(east,sunDir);
  vec2 discUV=vec2(dot(ray,east),dot(ray,north))/.0381;
  float radius=length(discUV);
  float mask=1.-smoothstep(.974,1.015,radius);
  vec3 loc=vec3(discUV,sqrt(max(0.,1.-dot(discUV,discUV))));
  vec2 uv=loc.xy*(.17-.044*loc.z)+vec2(.781,.127);
  vec3 soil=textureLod(vapor,uv,.031).rgb;
  vec3 rock=textureLod(vapor,uv*2.391+soil.bg*.062,.072).rgb;
  float speck=textureLod(vapor,uv*5.28+rock.rg*.057,.687).g;
  float basin=smoothstep(.409,.633,.43*soil.x+.18*soil.g+.277*rock.x+.113*speck);
  float relief=clamp(.671+.524*basin+.341*(rock.y-.5)+.22*(speck-.5),.4,1.3);
  vec3 direction=normalize(vec3(.519,.43,.639));
  float phase=smoothstep(-.084,.18,dot(loc,direction)+.091*(relief-1.));
  float through=clamp(dot(loc,direction),.0,1.);
  float light=phase*(.32+.68*sqrt(through));
  vec3 maria=mix(vec3(.094,.213,.352),vec3(.814,1.117,1.19),basin);
  return mask*(maria*relief*(.052+1.862*light)+vec3(.007,.021,.071));
}

float starsAbove(vec3 ray){
  // Two independently scattered fields, anti-aliased at cruise speed.
  if(ray.y<=.037)return 0.;
  vec2 p=ray.xz*224./(.74+ray.y);
  vec2 id=floor(p);
  float k=hash(id+23.608);
  vec2 cp=fract(p)-.24-.52*vec2(hash(id+22.871),hash(id-3.072));
  float r=dot(cp,cp);
  float star=smoothstep(.981,.9997,k)*exp(-151.*r);
  return star*smoothstep(.037,.191,ray.y)*(.349+.107*cos(uTime*1.27+134.*k));
}
vec3 midnightSky(vec3 ray,float haze,float sep){
  float west=pow(max(0.,dot(ray,normalize(vec3(-.72,.021,-.71)))),4.);
  float horizon=exp(-max(0.,ray.y)*8.6);
  float port=pow(max(0.,dot(ray,normalize(vec3(.121,.029,-1.)))),30.);
  vec3 ozone=mix(vec3(.0021,.0036,.017),vec3(.005,.023,.068),haze);
  vec3 rose=vec3(.163,.011,.14)*(.75+.52*west);
  ozone+=horizon*(rose+vec3(.041,.025,.097)*port);
  vec3 corona=vec3(.084,.246,.552)*exp(-sep*11.73)+vec3(.137,.433,.808)*exp(-sep*51.);
  return ozone+corona+starsAbove(ray)*(1.-smoothstep(.02,.63,uRain));
}
