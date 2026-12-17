vec3 cloudsAt(vec3 sky,vec3 ray,float sep){
  // Thin high cloud deck projected onto a distant tangent plane.
  vec2 flow=vec2(dot(ray.xz,normalize(vec2(-sunDir.z,sunDir.x))),dot(ray.xz,normalize(sunDir.xz)))/(max(0.,ray.y)+.132);
  float clock=uTime*.000242;
  vec2 drift=vec2(clock*1.38,-clock*.49)+cameraPosition.xz*.000052;
  vec2 coord=flow*vec2(.18,.51)+drift+vec2(.368,.545);
  vec2 curl=texture2D(vapor,coord*.56).xz-.45;
  coord+=curl*.037;
  vec3 air=texture2D(vapor,coord).rgb;
  vec3 detail=texture2D(vapor,coord*2.82+curl*.084).rgb;
  float mass=dot(air,vec3(.51,.23,.11))+dot(detail,vec3(.1,.05,.059));
  vec3 trace=textureLod(vapor,coord*7.1+curl*.158-drift*.29,1.3).rgb;
  mass+=dot(trace-.5,vec3(.139,.083,.039));
  float thick=smoothstep(.456,.587,mass);
  vec2 towards=vec2(0.,.012);
  vec3 a1=texture2D(vapor,coord+towards).rgb;
  vec3 a2=texture2D(vapor,coord+towards*2.29).rgb;
  float rho=dot(a1,vec3(.55,.23,.22))*.79+dot(a2,vec3(.61,.27,.12))*.21;
  float through=smoothstep(.049,.172,mass-rho);
  through*=1.-smoothstep(.63,.78,mass);
  float mask=smoothstep(.007,.117,ray.y)*(1.-smoothstep(.34,.73,ray.y));
  float energy=exp(-sep*4.9);
  vec3 base=mix(vec3(.176,.092,.16),vec3(.57,.135,.117),exp(-sep*2.74));
  vec3 direct=mix(vec3(1.12,.288,.156),vec3(9.43,3.9,.88),energy);
  vec3 rim=mix(base,direct,through);
  sky.rg*=vec2(1.09,1.014);
  sky=mix(sky,rim,thick*mask*.6);
  sky+=vec3(.472,.082,.012)*energy;
  return sky;
}
