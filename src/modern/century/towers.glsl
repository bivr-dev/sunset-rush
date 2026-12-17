uniform vec4 season;
uniform sampler2D skyGlass;
uniform vec3 sun;
varying vec3 point,normalWS,finishID,pigment;
varying vec2 coords;
float randomCell(vec2 k){
  vec3 p=fract(k.xyy*vec3(.183,.161,.1413));
  p+=dot(p,p.zxy+51.17);
  return fract((p.x+p.y)*p.z);
}
void main(){
  vec3 eye=cameraPosition-point;
  float d=length(eye),alt=point.y;
  vec3 view=eye/d;
  vec3 normal=normalize(normalWS);
  vec3 ray=reflect(-view,normal);
  vec2 panel=vec2(abs(normal.x)>.51?point.z:point.x,alt);
  float twilight=1.-season.x,night=season.y,rain=season.z,clock=season.w;
  float incidence=max(0.,dot(sun,normal));
  float facing=abs(dot(normal,view));
  float fresnel=pow(1.-min(facing,1.),3.);
  float cloud=pow(max(0.,dot(ray,sun)),9.);
  float bevel=smoothstep(.15,.67,min(abs(normal.z),abs(normal.x)));
  vec3 deep=vec3(.008,.013,.034);
  vec3 tint=mix(vec3(.62,.95,1.26),vec3(.47,.62,1.21),twilight);
  vec3 edge=mix(vec3(1.,.24,.09),vec3(.053,.46,.96),night);
  vec3 hue=pigment*tint*(.96-.72*twilight);
  vec3 color=hue*(.18+1.21*incidence+.8*max(normal.y,0.));
  color+=deep+edge*(cloud*.15+fresnel*.058);
  color*=.68+.48*bevel;
  float code=finishID.x;
  if(code<1.5){
    vec2 tile=panel*vec2(.571,.315)+vec2(finishID.z,0.);
    vec2 cell=floor(tile),uv=fract(tile);
    vec2 px=clamp(fwidth(tile),.014,.78);
    float chance=randomCell(cell),office=randomCell(floor(cell*vec2(.21,.55)));
    vec2 frame=1.-smoothstep(vec2(.437,.314)-px*.49,vec2(.437,.314)+px*.49,abs(uv-vec2(.5,.483)));
    float row=frame.x*frame.y;
    float fins=1.-smoothstep(.035,.09,min(uv.x,1.-uv.x));
    float grate=1.-smoothstep(.082,.154,abs(uv.y-.154));
    float near=1.-smoothstep(.12,.64,max(px.x,px.y));
    vec3 warm=mix(vec3(.138,.652,1.),vec3(1.,.459,.213),smoothstep(.31,.58,office));
    warm=mix(warm,vec3(.88,.85,.79),step(.85,chance));
    float open=step(.755-.095*office,chance)*(.38+office);
    float lit=mix(.021,.806,twilight)*(.59+.64*night);
    vec3 smoke=tint*vec3(.035,.041,.057)*(.84+.76*fresnel)*(1.-.69*night);
    vec3 mirror=smoke+edge*(.073*cloud+.094*incidence)*(1.-.67*rain);
    float angle=dot(view,vec3(normal.z,0.,-normal.x));
    vec2 roomUV=fract(uv+vec2(angle*.241+chance*.18,-view.y*.313));
    float visor=smoothstep(.21,.45,roomUV.x)*(1.-smoothstep(.62,.884,roomUV.y));
    if(season.x>.006){
      // Curved glazing reflects the moving sky at each façade's true angle.
      // Individual panes are tilted slightly within their floor bay.
      float bearing=atan(ray.x,-ray.z)-atan(sun.x,-sun.z);
      vec2 uvSky=vec2(.60+bearing*.159155+clock*.00016,max(.0,ray.y)*.635);
      uvSky+=vec2(chance-.5,office-.5)*.032;
      vec3 vault=(exp2(textureLod(skyGlass,vec2(uvSky.x,clamp(uvSky.y,.001,.997)),1.25).rgb*8.)-1.)/6.;
      vec3 bronze=mix(vec3(.22,.452,.67),vec3(.668,.464,.264),step(.69,finishID.z));
      float silver=clamp(.052+.031*incidence+.083*fresnel+.037*bevel,.0,.27);
      vec3 glass=bronze*silver*(.75+1.23*min(vault,vec3(1.83)));
      glass+=vec3(1.26,.93,.57)*pow(max(.0,dot(ray,sun)),58.);
      mirror+=glass*season.x*(1.-.75*rain);
    }
    vec3 room=mirror*(.31+.72*chance+.14*visor)+warm*open*lit*(.57+.63*visor);
    float scale=step(.5,code)*(1.-abs(normal.y));
    color=mix(color,mix(room,color,grate*.41),scale*mix(.52,row,.79+.21*near));
    color+=tint*vec3(.046,.068,.087)*grate*(.3+.91*incidence)*scale;
    color*=1.-.54*fins*near;
    float panelLine=1.-smoothstep(.012,.043+px.y*.051,abs(fract(panel.y*.079)-.48));
    float ribbon=step(.86,randomCell(vec2(floor(tile.y*.378),finishID.z)));
    color+=scale*season.x*(.31+incidence)*(.127*panelLine+.032*ribbon)*vec3(.991,.885,.657);
    color*=.64+.43*randomCell(floor(tile*vec2(.43,.28)));
    color+=edge*vec3(.49,.32,.27)*bevel*incidence*(1.-.56*rain);
  }else{
    float lum=finishID.y*(.47+.68*twilight);
    float channel=finishID.z;
    if(code>2.5&&code<3.5){
      // Civil aviation obstruction lights.
      float flash=abs(fract(clock*.64+channel)-.5);
      lum*=.05+1.4*(1.-smoothstep(.046,.122,flash));
    }
    if(code>3.5&&code<4.5){
      float line=fract(coords.y+channel+clock*.185);
      float section=step(.34,fract(coords.y*19.));
      lum*=.142+.43*section+(1.-smoothstep(.036,.083,abs(line-.5)))*1.18;
    }
    if(code>4.5){
      float frame=step(.25,fract(coords.y*31.))*step(.64,fract(coords.x*6.));
      float bars=step(.44,randomCell(vec2(floor(coords.y*9.+floor(clock*.73)),channel)));
      lum*=.083+frame*bars;
    }
    color=pigment*lum+deep;
  }
  float haze0=1.-exp(-max(0.,d-45.)*(.00073+.00195*rain-.000283*season.x));
  float fall=1.-smoothstep(18.,208.,alt);
  float air=clamp(haze0*(.77+.34*fall)+smoothstep(670.,1270.,d)*.55,0.,.92);
  vec3 mist=mix(vec3(.016,.041,.115),vec3(.073,.109,.216),fall);
  mist=mix(mist,vec3(.147,.325,.537),season.x);
  mist=mix(mist,vec3(.017,.04,.115),night);
  mist+=vec3(.317,.071,.034)*pow(max(0.,dot(-view,sun)),47.)*(1.-night)*twilight*fall;
  float harbor=smoothstep(0.,.9,sin(point.x*.048+point.z*.022));
  mist+=vec3(.008,.116,.16)*fall*twilight*harbor;
  color=mix(color,mist,air);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}
