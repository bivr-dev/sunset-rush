// Centimetres, before skinning. Patterns follow the moving cloth.
export const plateDetails=`
  vec3 weather=tailorTime;
  float pulse=.5+.5*sin(weather.x*3.2+textile.x*1.73);
  float wet=weather.z;
  float night=weather.y;
  vec2 direction=vec2(seam.x+.477*seam.z,seam.y-.347*seam.z);
  vec2 pixel=fwidth(direction);
  float close=1.-smoothstep(.21,.872,max(pixel.x,pixel.y));
  vec2 grain=direction*vec2(.177,.379);
  vec3 brushed=texture2D(fibres,grain).rgb-.5;
  float relief=0.;
  float bead=(skin||garment||style==2.||style>=11.&&style<=14.)?wet*close*smoothstep(.414,.869,fibre.a):0.;
  float stitchLight=0.;
  if(style==11.||garment){
    float ax=abs(seam.x);
    vec2 raglan=vec2(ax-.221*(138.-seam.y)-18.381,seam.y);
    float shoulder=smoothstep(125.3,126.7,seam.y)*(1.-smoothstep(137.27,139.94,seam.y));
    if(style==11.){
      // A close rib weave over the larger reinforced cross threads. Fade
      // the ribs independently as the camera pulls back from the collar.
      vec2 rib=direction*1.477;
      vec2 grid=abs(fract(rib)-.5);
      float thread=1.-smoothstep(.041,.131,min(grid.x,grid.y));
      float limit=1.-smoothstep(.119,.521,max(pixel.x,pixel.y));
      relief=limit*(thread*.132+brushed.y*.159)+.051*close*(weave.g-.5);
      diffuseColor.rgb*=.951+.132*weave.g+relief;
    }
    // Lockstitch at harness and sleeves. The thread picks up a grazing
    // reflection, leaving a subtle groove on either side of the seam.
    float arm=abs(raglan.x)-.203;
    float sleeve=abs(abs(seam.y-126.774)-.298);
    float cuff=abs(abs(seam.y-82.636)-.221);
    float plank=abs(abs(ax-8.121-.168*(seam.y-127.))-.241);
    float strap=step(110.9,seam.y)*step(seam.y,135.337)*step(seam.z,-7.74);
    float lateral=min(sleeve,cuff)+25.*(1.-step(19.614,ax));
    float upright=min(plank+25.*(1.-strap),abs(arm)+25.*(1.-shoulder));
    float along=upright<lateral?seam.y:direction.x;
    float distance=min(upright,lateral);
    float macro=1.-smoothstep(.086,.294,max(pixel.x,pixel.y));
    float dash=smoothstep(.144,.343,abs(fract(along*1.763)-.5));
    float stitch=(1.-smoothstep(.032,.104,distance))*macro;
    stitchLight=stitch*dash;
    relief+=(stitchLight*.287-stitch*.148);
    diffuseColor.rgb*=1.+.529*stitchLight-.291*stitch;
  }
  if(style==12.){
    float lathe=cos(direction.y*38.+brushed.x*.38)*(1.-smoothstep(.038,.135,pixel.y));
    relief=(.063*lathe+.257*brushed.x)*close;
    diffuseColor.rgb*=1.+relief;
  }
  if(style==14.){
    vec2 mat=vec2(direction.x+direction.y,direction.x-direction.y)*1.314;
    float weaveDir=step(1.,mod(floor(mat.x)+floor(mat.y),2.));
    float twill=sin(3.14159*fract(mix(mat.x,mat.y,weaveDir)));
    relief=(1.-smoothstep(.116,.54,max(pixel.x,pixel.y)))*((twill-.484)*.275+.197*(weaveDir-.5));
    diffuseColor.rgb*=.901+relief+.342*weave.g;
  }
  if(skin)relief=skinRelief*.637*close;
  if(garment||style==11.||style==14.){
    diffuseColor.rgb*=1.-wet*(.078+.122*weave.g);
  }
`

export const plateFinish=`
  float gloss=style==14.?.577:style==13.?.642:style==12.?.832:
    style==3.?.814:style==11.?.109:style==19.?.188:.017;
  metalnessFactor=gloss;
  float sheen=skin?.634:style==2.?(.559+.113*groom+.087*(1.-close)):textile.z;
  float dampen=wet*(garment||style==11.?.184:skin?.081:.123);
  roughnessFactor=clamp(sheen+.119*(weave.r-.5)-lips*.197-relief*.318-dampen-bead*.284,.107,.921);
`

export const activeTrim=`
  vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
  vec3 sideGlow=mix(vec3(1.,.164,.097),vec3(.031,.636,1.),smoothstep(-.586,.648,nWorld.x));
  float collarLight=smoothstep(138.,147.,seam.y)*(1.-smoothstep(149.,157.,seam.y));
  float direct=.23+.77*night;
  float sky=smoothstep(.014,.971,nWorld.y);
  if(style==11.||style==12.||style==14.){
    outgoingLight+=sideGlow*(.038+.117*rim+.042*max(.0,relief))*direct;
    outgoingLight+=diffuseColor.rgb*(.057+.073*sky);
  } else if(style==13.){
    // Curved polarizer, tiny scanlines and a contrasting upper rim.
    float shift=nWorld.y*.512+.461+normal.x*.261;
    vec3 tint=mix(vec3(.005,.032,.091),vec3(.643,.026,.209),smoothstep(.25,.917,shift));
    float line=cos(seam.y*21.3)*.5+.5;
    outgoingLight=outgoingLight*.334+tint*(.416+.412*sky)+vec3(.059,.433,.751)*rim;
    outgoingLight+=vec3(.021,.286,.414)*close*line*.193;
  } else if(style>14.5&&style<18.5){
    float led=style==17.?2.56:style==15.?1.62:style==16.?1.487:1.369;
    float chase=smoothstep(.769,.997,cos(seam.y*.513+seam.z*.369-weather.x*2.976));
    outgoingLight=.233*outgoingLight+diffuseColor.rgb*led*(.811+.156*pulse+.194*chase);
  } else if(style==19.){
    outgoingLight+=diffuseColor.rgb*(.23+.44*rim);
  }
  if(skin){
    outgoingLight+=diffuseColor.rgb*vec3(.213,.099,.07)*rim;
    outgoingLight+=diffuseColor.rgb*(.034+.117*night)*(.697+.517*sky);
    float faceLift=smoothstep(151.,158.,seam.y)*smoothstep(1.17,8.97,-seam.z);
    float noseDown=(1.-smoothstep(-.632,-.197,normal.y))*(1.-smoothstep(1.19,2.64,abs(seam.x)));
    outgoingLight*=1.-.193*faceLift*noseDown;
    outgoingLight+=diffuseColor.rgb*vec3(.026,.031,.051)*faceLift*(.571+.681*night);
    outgoingLight+=sideGlow*direct*rim*.077*faceLift;
    float underHair=smoothstep(167.78,171.76,textile.y)*faceLift;
    float jawShade=(1.-smoothstep(152.12,157.87,textile.y))*smoothstep(143.,151.,textile.y);
    float frontal=faceLift*(1.-smoothstep(159.,164.,textile.y));
    outgoingLight*=1.-underHair*.189-jawShade*.103;
    outgoingLight+=diffuseColor.rgb*vec3(.011,.045,.076)*jawShade*direct;
    outgoingLight+=sideGlow*(.076*rim+.012*frontal)*direct;
    float gear=floor((textile.z+.5)/256.);
    float monocle=mod(gear,2.);
    float headset=mod(floor(gear*.5),2.);
    float mantle=floor(gear*.25);
    float nearLens=flushSpot(textile.xy,vec2(4.671,162.231),vec2(3.523,1.516));
    float nearMic=flushSpot(textile.xy,vec2(-5.483,157.629),vec2(1.737,.972));
    float chinAO=flushSpot(textile.xy,vec2(0.,151.39),vec2(4.118,2.236));
    float glow=(.131+.869*night)*smoothstep(6.27,10.71,-seam.z);
    outgoingLight*=1.-chinAO*.312;
    outgoingLight+=vec3(.006,.131,.183)*monocle*glow*nearLens;
    outgoingLight+=vec3(.139,.051,.011)*headset*glow*nearMic;
    outgoingLight+=collarLight*direct*mantle*vec3(.003,.04,.058);
    float side=1.-smoothstep(.081,.928,abs(nWorld.y+.114));
    float contour=smoothstep(.246,.981,abs(nWorld.x));
    outgoingLight+=sideGlow*(.011+.061*rim)*direct*side*contour;
    outgoingLight+=sideGlow*direct*mantle*collarLight*(.041+.139*rim);
  } else if(style==2.){
    float tangent=1.-abs(dot(normal,normalize(vec3(-.47,.53,.14))));
    outgoingLight+=sideGlow*rim*(.083+.026*groom)*direct;
    float softBand=1.-smoothstep(.0,.34,abs(nWorld.y+.071*weave.z-.527));
    outgoingLight+=sideGlow*softBand*(.021+.026*groom)*direct;
    float strand=1.-smoothstep(.12,.692,abs(normal.y-.211+groom*.273));
    outgoingLight+=strand*sideGlow*(.008+.019*groom)*direct*close;
    outgoingLight+=pow(tangent,7.)*vec3(.024,.029,.04)*(.23+groom)*(.293+.707*close);
  } else if(style==6.){
    // A broad reflection of the sky keeps the sclera readable under violet street lamps.
    float sclera=smoothstep(.348,.409,textile.z);
    float iris=(1.-sclera)*smoothstep(.225,.268,textile.z);
    outgoingLight+=vec3(.047,.019,.011)*(.082+sky*.51);
    outgoingLight+=vec3(.089,.079,.073)*sclera*(.561+.117*night+.066*sky);
    outgoingLight+=irisLight+vec3(.031,.018,.014)*iris*(.296+.521*(1.-sky));
  } else if(garment){
    outgoingLight+=sideGlow*rim*.107*direct+diffuseColor.rgb*(.105+.137*night);
    if(style==4.&&seam.z>7.){
      float d=length(vec2(seam.x,seam.y-121.81));
      float halo=(1.-smoothstep(.037,.34,abs(d-11.773)))*close;
      float rio=step(3.9,textile.y)*(1.-step(.1,textile.x));
      outgoingLight+=vec3(.025,.696,.971)*halo*rio;
    }
  }
  outgoingLight+=stitchLight*mix(vec3(.059),sideGlow*.117,direct);
  outgoingLight+=bead*(skin?.159:.419)*(.231+.241*sky+.227*rim)*mix(vec3(.711,.87,.93),sideGlow,direct*.56);
`

