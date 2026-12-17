import * as T from 'three'
import {Surface} from '../shore/mesh.js'
import {lerp} from '../../world.js'
import {distanceOut,smooth} from './sites.js'

function hash(x,z){
  let n=Math.imul(x,374761393)+Math.imul(z,668265263)|0
  n=Math.imul(n^(n>>>13),1274126177)
  return ((n^(n>>>16))>>>0)/4294967296
}
function noise(x,z,step){
  const u=x/step,v=z/step,i=Math.floor(u),j=Math.floor(v)
  const a=smooth(0,1,u-i),b=smooth(0,1,v-j)
  return lerp(lerp(hash(i,j),hash(i+1,j),a),lerp(hash(i,j+1),hash(i+1,j+1),a),b)
}
function spine(x,z,k){
  const f=1-Math.abs(2*noise(x,z,k)-1)
  return f*f
}
const profile=(x,z)=>Math.max(0,1-Math.sqrt(x*x+z*z))
export function elevation(x,z){
  const d=distanceOut(x,z)
  // Keep the expressway deck clear. Two outcrops arch behind the tunnel mouths.
  const apron=profile((x+646)/25,(z+422)/24)
  const delta=profile((x+59)/22,(z-454)/24)
  const crown=18*smooth(.04,.41,Math.max(apron,delta))
  const rough=noise(x+411,z,12)+.45*noise(x,z,3)+.13*noise(x,z,1.2)
  const bank=.088+smooth(0,6,d)*rough*1.08
  const bluff=(z<-399&&x>=-590?1.5:0)*smooth(3,24,d)*rough
  const escarpment=smooth(22,108,d)*(6+8.3*noise(x,z,30)+2*rough)
  const phase=43*noise(x,z,150)
  const crest=spine(x+phase,z,176)+.53*spine(z,x-phase,68)+.26*spine(x-z,x+z,62)
  const far=smooth(95,219,d)*(8+48*crest+6*rough)
  const second=smooth(249,410,d)*(5+61*spine(z,x,202))
  const erosion=smooth(-18,-165,x+.12*Math.max(0,d-145))
  const ridges=(far+second)*(1-.24*smooth(250,447,z))
  const shore=smooth(-44,-20,x)
  return bank+bluff+crown*(.98+rough*.07)+(escarpment+ridges)*erosion-5.4*shore
}

// Three welded strips around the existing pavement cover the north, south
// and west. Finer samples near the kerb prevent rocks from floating.
function hills(section,start,end,columns,rows){
  const mesh=new Surface()
  for(let j=0;j<=rows.length-1;j++){
    const dist=rows[j]
    const left=-591-dist,right=-32+smooth(80,275,dist)*(7+24*Math.sin(dist*.043))
    const top=399+dist
    for(let i=0;i<=columns;i++){
      const t=lerp(start,end,i/columns)
      const x=section===1?left:lerp(left,right,t)
      const z=section===1?lerp(-top,top,t):top*(section===2?-1:1)
      const height=elevation(x,z)
      const band=noise(x,z,15)+.52*noise(x,z,3)
      const shade=.77+noise(x+734,z,4)*.32
      const u=section===1?-591:lerp(-591,-32,t)
      const v=section===1?lerp(-399,399,t):399*(section===2?-1:1)
      const k=mesh.vert([x,height,z],[band,shade,smooth(.1,.92,height)],u,v)
      if(i&&j){
        const a=k-columns-2
        if(section!==2)mesh.ix.push(a,k,a+1,a,k-1,k)
        else mesh.ix.push(a,a+1,k,a,k,k-1)
      }
    }
  }
  return mesh.geo()
}
const vertex=String.raw`
  #include <common>
  #include <shadowmap_pars_vertex>
  uniform float visibility;
  varying vec3 geoNormal,worldP,weather;
  void main(){
    vec4 worldPosition=vec4(position,1.);
    float recession=smoothstep(visibility*.67,visibility,length(cameraPosition.xz-uv));
    worldPosition.y=mix(worldPosition.y,-3.,recession);
    vec3 transformedNormal=normalMatrix*normal;
    #include <shadowmap_vertex>
    worldP=worldPosition.xyz;
    geoNormal=normal;
    weather=color;
    gl_Position=projectionMatrix*viewMatrix*worldPosition;
    gl_Position.z=min(gl_Position.z,gl_Position.w*.999999);
  }`
const fragment=String.raw`
  #include <common>
  #include <packing>
  #include <shadowmap_pars_fragment>
  uniform bool receiveShadow;
  #include <shadowmask_pars_fragment>
  uniform sampler2D grass,stone,bump;
  uniform vec3 haze,climate,sunDir;
  varying vec3 geoNormal,worldP,weather;
  void main(){
    float day=climate.x,night=climate.y,rain=climate.z;
    vec3 N=normalize(geoNormal);
    float dist=length(worldP-cameraPosition);
    float slope=1.-clamp(N.y,0.,1.);
    vec2 proj=worldP.xz+vec2(.49,.72)*worldP.y;
    vec2 uv=mix(proj,worldP.xz,.6)*.079;
    vec3 rock=texture2D(stone,uv).rgb;
    vec3 blades=texture2D(grass,worldP.xz*.184).rgb;
    vec3 grain=texture2D(bump,uv).rgb*2.-1.;
    float exposure=smoothstep(.17,.56,slope+weather.x*.28+.26*rock.g-.16);
    vec3 dirt=blades*mix(vec3(.229,.539,.656),vec3(.621,.836,.916),clamp(weather.x-.25,0.,1.));
    vec3 albedo=mix(dirt,rock*vec3(.673,.819,1.026),exposure)*weather.y;
    float deep=smoothstep(28.,125.,worldP.y);
    vec3 highlands=mix(vec3(.036,.061,.049),vec3(.152,.129,.139),exposure)+vec3(.051,.047,.057)*deep;
    albedo=mix(albedo,highlands,smoothstep(53.,172.,dist)*.7);
    vec3 normal=normalize(N+grain.xzy*mix(.28,.77,exposure));
    float sun=max(0.,dot(normal,sunDir))*getShadowMask();
    float beneath=max((1.-smoothstep(4.7,10.5,abs(worldP.x+605.)))*smoothstep(-433.,-390.,worldP.z),
      (1.-smoothstep(4.7,10.,abs(worldP.z-413.)))*(1.-smoothstep(-90.,-60.,worldP.x)));
    albedo*=1.-.48*beneath;
    vec3 light=mix(vec3(.33,.225,.275),vec3(.49,.56,.61),day)
       +mix(vec3(1.6,.84,.34),vec3(1.37,1.2,1.),day)*sun*(1.-.85*rain);
    light*=mix(.41,1.,weather.z);
    vec3 lit=albedo*light*(1.-.35*rain);
    lit=mix(lit,albedo*vec3(.043,.072,.153),night);
    float apron=max(-591.-worldP.x,abs(worldP.z)-399.);
    float spill=(1.-smoothstep(.4,5.6,apron))*(1.-smoothstep(.341,2.21,worldP.y));
    lit+=albedo*vec3(.015,.586,1.131)*spill*(.268+night);
    lit+=albedo*vec3(.246,.097,.041)*beneath*(.27+night)*(.5+.5*cos(dot(worldP.xz,vec2(.233))));
    float air=1.-exp(-max(0.,dist-48.)*(.00138+.0043*rain+.00085*night));
    air=mix(air,1.,smoothstep(350.,705.,dist));
    vec3 mist=mix(haze,haze*mix(vec3(.38,.65,1.43),vec3(.83,.91,1.),day),smoothstep(3.,70.,worldP.y));
    gl_FragColor=vec4(mix(lit,mist,air),1.);
    #include <colorspace_fragment>
  }`

export function terrain({parent,scene,maps}){
  const sunDir=new T.Vector3(),climate=new T.Vector3()
  const material=new T.ShaderMaterial({
    vertexShader:vertex,fragmentShader:fragment,vertexColors:true,
    lights:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),haze:{value:new T.Color()},sunDir:{value:sunDir},climate:{value:climate},
      visibility:{value:214},grass:{value:maps.turf},stone:{value:maps.rock},bump:{value:maps.normal}}
  })
  const sections=[]
  for(let i=0;i<3;i++){
    const zones=i===1?8:6
    for(let j=0;j<zones;j++){
      const rows=[.06,1.2,2.8,4,5.4,7,9,12,15,17,19,21,23,25,27,29,31,33,36,39,43,48,54,62,73,85,98,113,130,150,173,200,236,275,318,365,421,490,560]
      const cols=28
      const m=new T.Mesh(hills(i,j/zones,(j+1)/zones,cols,rows),material)
      m.receiveShadow=true
      m.name='Boundary / Escarpment '+i+'-'+j
      const center=i===1?[-591,lerp(-399,399,(j+.5)/zones)]:[lerp(-591,-32,(j+.5)/zones),399*(i===0?1:-1)]
      parent.add(m)
      sections.push({m,center})
    }
  }
  return ({sunny,dusk,rain,p,low})=>{
    material.uniforms.haze.value.copy(scene.fog.color)
    material.uniforms.visibility.value=low?157:214
    sunDir.set(.256+sunny*.21-.65*dusk,.233+sunny*1.55+dusk*.54,-1).normalize()
    climate.set(sunny,dusk,rain)
    for(const {m,center:[x,z]} of sections)m.visible=(p.x-x)**2+(p.z-z)**2<(low?224:280)**2
  }
}
