precision highp sampler3D;
uniform sampler3D turbulence;
uniform vec3 conditions;
varying vec4 cloud;
varying vec3 start,ray;
varying float range;
varying float level,height;

// Each instance encloses a true ellipsoid of gas. Integrate extinction and
// emission along the camera ray between the two intersections with its surface.
void main(){
  vec3 dir=normalize(ray);
  float mid=-dot(start,dir);
  float span=sqrt(max(.0,mid*mid+1.-dot(start,start)));
  float samples=range<26.?conditions.z:4.;
  float dl=2.*span/samples;
  vec3 p=start+dir*(mid-span+dl*.5);
  float kind=cloud.x;
  bool hot=kind>3.5&&kind<5.5;
  bool flame=kind>3.5&&kind<4.5;
  float burn=cloud.z;
  float t=conditions.x;
  float night=conditions.y;
  float phase=cloud.y;
  vec3 offset=vec3(phase*.425+t*.039,phase-.19*t,phase*.217);
  if(hot)offset.y-=t*(flame?.54:.94);
  vec3 soot=mix(vec3(.024,.021,.019),vec3(.004,.005,.007),night);
  vec3 rim=mix(vec3(.19,.144,.108),vec3(.055,.078,.13),night);
  if(kind>.5&&kind<3.5){
    soot=mix(vec3(.37,.33,.32),vec3(.13,.15,.21),night);
    rim=mix(vec3(.53,.47,.41),vec3(.14,.15,.21),night);
    if(kind>1.5&&kind<2.5){
      soot*=vec3(1.,.64,.39);
      rim*=vec3(1.,.71,.44);
    }
  }
  vec3 em=vec3(.0);
  float trans=1.;
  for(int i=0;i<9;i++){
    if(float(i)>=samples||trans<.018)break;
    vec3 q=p;
    if(flame){
      q.xz*=1.+q.y*.41;
      q.x+=.134*sin(t*17.+phase+q.y*4.);
      q.z+=.106*sin(t*11.-phase*3.+q.y*5.);
    }
    vec3 tc=q*(flame?vec3(.527,.29,.54):vec3(.427))+offset;
    vec3 n=texture(turbulence,tc).rgb;
    float fill=1.-dot(q,q);
    float curl=1.48*(n.r-.5)+.54*(n.g-.5);
    if(hot&&samples>5.){
      vec3 turbulence2=texture(turbulence,tc*2.718+n.gbr*.202).rgb;
      curl+=.92*(turbulence2.r-.5)+.302*(turbulence2.g-.5);
    }
    float field=fill+curl;
    float body=smoothstep(.04,.49,fill)*smoothstep(-.021,.286,level+p.y*height);
    float scatter;
    vec3 color;
    if(hot){
      scatter=smoothstep(.29,.81,field)*body*(flame?1.73:3.57);
      float heat=clamp((field*.62+burn*.72-.449)-q.y*(flame?.36:.06),.0,1.);
      float red=smoothstep(.0,.61,heat);
      float gold=heat*heat;
      color=vec3(.043+red*3.72+gold*2.2,.016+gold*1.13+gold*gold*.948,.009+gold*gold*.334);
      color*=mix(.34,1.26,n.b);
    }else{
      scatter=smoothstep(.126,.985,field)*body;
      float facing=smoothstep(-.76,.97,dot(q,vec3(.24,.74,-.64))-.27+1.16*(n.b-.5));
      color=soot*(.69+n.g*.42)+rim*facing*facing;
      color+=vec3(1.53,.328,.043)*burn*max(.0,.73-q.y)*(.54+n.r);
    }
    float a=1.-exp(-scatter*cloud.w*dl);
    em+=trans*a*color;
    trans*=1.-a;
    p+=dir*dl;
  }
  gl_FragColor=vec4(em,1.-trans)*(1.-.54*smoothstep(47.,99.,range));
  #include <colorspace_fragment>
}
