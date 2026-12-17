// Lengths are metres in the Blender coordinate system. Projection follows the
// vehicle, so a seam, woven thread or droplet stays put when the camera rotates.
export const chemistry=`
  vec3 cellHash(vec2 p) {
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yxz+33.33);
    return fract((q.xxy+q.yzz)*q.zyx);
  }
  // Jittered cells, a rounded contact edge and a highlight displaced by gravity.
  vec3 bead(vec2 uv,float amount) {
    vec3 pick=cellHash(floor(uv));
    vec2 p=fract(uv)-.5+(pick.xy-.5)*.37;
    p.y*=.76+pick.x*.19;
    float radius=.066+.151*pick.z;
    float r=dot(p,p)/(radius*radius);
    float cap=(1.-smoothstep(.36,1.1,r))*smoothstep(1.-amount,1.18,pick.x);
    return vec3(p*(cap*1.35/radius),cap);
  }
`

export const opticLayers=`
  float speedFactor=min(1.,motor.y*.034);
  float beat=.5+.5*sin(motor.x*13.83);
  float core=(.024+electric.w*(.64+beat*.14+.692*speedFactor+nitro*2.35));
  float sweep=fract(motor.x*.78);
  float xAbs=abs(posCar.x);
  float pulse=1.-smoothstep(.0,.162,abs(1.53*sweep-.32-xAbs));
  float brake=electric.x;
  if(code==24.)glow=vec3(6.3,.118,.29)*(1.+pulse*.61+brake*1.61);
  if(code==25.)glow=vec3(.124,2.58,4.86)*(.966+speedFactor*.38);
  if(code==26.)glow=vec3(3.39,.678,.019)*(.711+dark*.392);
  if(code==27.)glow=vec3(.004,.359,1.01)*(.622+speedFactor*.46);
  if(code==28.)glow=vec3(.018,.795,3.9)*core;
  if(code==29.){
    // Sequential amber turn signal, magenta matrix under braking.
    float turn=step(.31,-sign(posCar.x)*motor.z);
    float phase=fract(motor.x*1.52);
    float segments=step((xAbs-.392)*.99,phase)*(1.-step(.717,phase));
    glow=mix(vec3(1.81,.032,.038)*(.356+.828*pulse+3.17*brake),vec3(6.21,1.29,.013)*segments,turn);
  }
  if(code==30.)glow=vec3(.406,.002,.032)*rib*(.81+brake+pulse);
  if(code==31.)glow=vec3(.611,1.46,2.13)*(.52+electric.w*(1.44+dark*3.21));
  if(code==32.)glow=vec3(2.033,.019,.871)*(.626+pulse*.863);
  if(code==35.)glow=vec3(.62,1.14,1.57)*(.15+electric.w*1.81);
  if(code==36.)glow=vec3(.017,.477,2.38)*(.572+core*.62);
  if(code==37.)glow=vec3(8.0,.065,.109)*(.016+1.46*brake);
  if(code==38.)glow=vec3(.861,1.19,1.336)*(.55+dark*.53);
  if(code==43.)glow=vec3(.015,1.07,2.673)*(.192+core*.838);
`

export const substrate=`
  vec3 nCar=abs(normalCar);
  vec2 uv=nCar.x>max(nCar.y,nCar.z)?posCar.zy:nCar.y>nCar.z?posCar.xz:posCar.xy;
  vec2 dUVW=fwidth(uv);
  float size=max(dUVW.x,dUVW.y);
  vec2 uvDx=dFdx(uv);
  vec2 uvDy=dFdy(uv);
  vec3 wet=vec3(0.);
  vec2 micro=vec2(0.);
  float twill=0.;
  float microBlur=0.;
  float highlightBead=0.;
  float flake=0.;
  bool clear=body||code==4.||code==17.||code==39.;
  if(clear){
    float near=1.-smoothstep(.0043,.011,size);
    float wetness=mix(.054,.985,weather.y);
    if(near>.01){
      vec2 drops=uv*41.;
      drops.y+=motor.x*weather.y*(.096+.761*electric.w*min(1.,motor.y*.052));
      wet=bead(drops,wetness)*near;
      micro+=wet.xy;
      microBlur-=wet.z*.056;
      highlightBead=wet.z*(.151+max(.0,wet.y)*.956);
      if(body){
        vec3 fleck=cellHash(floor(uv*679.));
        float density=1.-smoothstep(.00057,.00252,size);
        // Most aluminium particles are below the clear outer layer.
        // Attenuate them as the footprint overtakes a flake.
        flake=pow(fleck.x,11.)*density;
        microBlur+=(fleck.y-.5)*.039*density;
        micro+=(fleck.zx-.5)*.011*density;
      }
    }
  } else if(code==21.){
    // Woven 2x2 twill, alternating tow directions at each crossing.
    vec2 meshUV=vec2(uv.x+uv.y,uv.x-uv.y)*117.;
    float fade=1.-smoothstep(.0019,.0056,size);
    float alternate=step(1.,mod(dot(floor(meshUV),vec2(1.)),2.));
    vec2 tow=mix(meshUV,meshUV.yx,alternate);
    float crest=sin(fract(tow.x)*3.141593);
    float ridge=cos(tow.y*3.141593);
    twill=(crest-.46+alternate*.19+ridge*.14)*fade;
    microBlur-=twill*.124;
    diffuseColor.rgb*=1.+twill*.832;
    micro+=mix(vec2(1.,1.),vec2(1.,-1.),alternate)*twill*.082;
  } else if(code==22.||code==33.||code==40.){
    float fade=1.-smoothstep(.00058,.0035,size);
    float grain=cellHash(floor(uv*vec2(15.,762.))).x-.5;
    grain+=.243*cos(uv.y*653.);
    microBlur+=grain*.16*fade;
    micro.y+=grain*.061*fade;
    diffuseColor.rgb*=1.+grain*.317*fade;
  } else if(code==34.){
    // Hexagonal stamped relief at a 29 mm pitch.
    vec2 cell=vec2(1.,1.73205);
    vec2 q=uv*33.3;
    vec2 a=mod(q,cell)-cell*.5;
    vec2 b=mod(q-cell*.5,cell)-cell*.5;
    vec2 d=abs(dot(a,a)<dot(b,b)?a:b);
    float f=max(d.x,dot(d,vec2(.5,.866025)));
    float lip=smoothstep(.31,.437,f);
    float opacity=1.-smoothstep(.005,.014,size);
    diffuseColor.rgb*=mix(.713,.131+lip*1.464,opacity);
    microBlur+=(.512-lip)*.311*opacity;
  }
`

export const droplets=`
  // Compute tangent directions from position and projection derivatives in
  // camera space, without allocating another packed tangent per vertex.
  vec3 dx=dFdx(-vViewPosition);
  vec3 dy=dFdy(-vViewPosition);
  vec3 dp1=cross(dy,normal);
  vec3 dp2=cross(normal,dx);
  vec3 T=dp1*uvDx.x+dp2*uvDy.x;
  vec3 B=dp1*uvDx.y+dp2*uvDy.y;
  float bound=inversesqrt(max(1e-19,max(dot(T,T),dot(B,B))));
  normal=normalize(normal+(T*micro.x+B*micro.y)*bound);
  nonPerturbedNormal=normal;
`

