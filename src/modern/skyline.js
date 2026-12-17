import * as T from 'three'
import {random} from '../world.js'
import {breakwaters} from './breakwater.js'
import {Assembly} from './street-kit.js'

const towerVertex=`
  varying vec3 vN,vP,vC;
  void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    vN=normalize(mat3(modelMatrix)*normal);
    vC=color;
    vP=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
    gl_Position.z=min(gl_Position.z,gl_Position.w*.999995);
  }
`
const towerFragment=`
  uniform vec3 haze,sunDir;
  uniform vec3 climate;
  varying vec3 vN,vP,vC;
  float noise(vec2 p){
    vec3 q=fract(p.xyx*vec3(.103,.109,.144));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  void main(){
    float night=climate.y;
    vec3 eye=cameraPosition-vP;
    float dist=length(eye);
    vec3 V=eye/dist;
    vec3 N=normalize(vN);
    vec2 h=abs(N.x)>.6?vP.zy:vP.xy;
    vec2 tile=h*vec2(.51,.36);
    vec2 uv=fract(tile),cell=floor(tile);
    float o=noise(cell);
    float spread=dot(abs(N),vec3(.5,.08,.71));
    vec2 px=max(vec2(.003),fwidth(tile));
    float glazing=(1.-smoothstep(.462-px.x*.53,.462+px.x*.53,abs(uv.x-.5)))*
      (1.-smoothstep(.386-px.y*.53,.386+px.y*.53,abs(uv.y-.431)));
    float upright=1.-abs(N.y);
    float feather=smoothstep(.18,.54,max(px.y,px.x));
    float pane=mix(glazing,.708,feather)*step(4.04,vP.y)*upright;
    float weave=smoothstep(.04,.16,uv.y)*(1.-smoothstep(.75,.81,uv.y));
    float floorSide=smoothstep(.81,.91,uv.y)*(1.-smoothstep(.934,.99,uv.y));
    float side=clamp(.94-.62*abs(N.z)+.11*N.x,.27,1.);
    float sparkle=pow(max(0.,dot(reflect(-V,N),sunDir)),21.);
    float density=noise(floor(tile*vec2(.31,.072)));
    vec3 ambient=vC*mix(vec3(.7,.54,.63),vec3(.8,.87,.95),climate.x);
    vec3 face=ambient*(.49+1.43*max(0.,dot(N,sunDir)))+vec3(.011,.015,.034);
    // Blinds, glazing and shadowed floor edges drift in parallax behind the mullions.
    vec3 ray=reflect(-V,N);
    float viewSide=dot(ray,vec3(N.z,0.,-N.x));
    vec2 room=uv+(.095+.21*o)*vec2(viewSide,ray.y);
    float open=smoothstep(.32,.54,noise(vec2(floor(cell.x*.5),cell.y)));
    float row=noise(vec2(cell.y,spread));
    float blind=(1.-smoothstep(.32,.45,abs(room.x-.5)))*smoothstep(.16+.61*row,.215+.61*row,room.y);
    float corners=smoothstep(.045,.23,room.x)*(1.-smoothstep(.83,1.01,room.y));
    float reflectance=pow(1.-abs(dot(V,N)),3.);
    vec3 glass=vec3(.029,.045,.083)*(.63+o)*(.53+.47*corners);
    float high=smoothstep(-.115,.25,ray.y+(o-.5)*.064);
    float skyLight=pow(max(0.,dot(ray,sunDir)),5.);
    vec3 reflection=mix(vec3(.074,.055,.084),vec3(.23,.166,.16),high);
    reflection+=vec3(.64,.24,.043)*skyLight;
    reflection=mix(reflection,vec3(.131,.27,.388)*(.49+.63*high),climate.x);
    glass+=reflection*(.095+.345*open+.51*reflectance+.12*o);
    glass+=vec3(.16,.13,.097)*(blind*.81+.04)*(.12+o)+vec3(1.,.453,.17)*(.19*step(.844,o)*density+.051*row);
    glass*=mix(.72+.28*weave,.94,feather);
    face*=mix(1.,.39+.36*floorSide+.23*weave,(1.-feather)*upright);
    face=mix(face,glass,pane*.96)*(.67+side*.39);
    face+=vec3(1.,.61,.27)*sparkle*pane*(.47+.72*o);
    float rim=smoothstep(.17,.91,1.-abs(dot(V,N)));
    face+=vec3(1.,.437,.143)*rim*max(0.,N.x)*(.097+.35*o+skyLight*.68);
    face*=mix(.385,1.,smoothstep(.2,16.,vP.y));
    face=mix(face,face*.078+vec3(.9,.46,.212)*pane*step(.71,o)*(.13+.65*density),night);
    float fog=1.-exp(-max(0.,dist-42.)*(.000786+.0026*climate.z-.00009*night));
    fog=mix(fog,1.,smoothstep(588.,872.,dist));
    fog+=smoothstep(574.,637.,dist)*.34*(1.-fog);
    fog=mix(fog,1.,smoothstep(150.,240.,vP.x)*.65);
    vec3 mist=mix(haze*vec3(.64,.74,1.17),haze,1.-smoothstep(0.,45.,vP.y));
    float dusk=(1.-night)*(1.-climate.x)*(1.-climate.z);
    mist+=dusk*vec3(.118,.052,.013)*(1.-smoothstep(0.,38.,vP.y));
    gl_FragColor=vec4(mix(face,mist,fog),1.);
    #include <colorspace_fragment>
  }
`
const palettes=[0x7394a7,0x6891aa,0x376180,0x405d75,0xae8778,0xd0b79f,0x63738b,0x4e5772]
function towers(c,r){
  const b=new Assembly()
  function building(x,z,h,w,d,type,a=0){
    const glass=palettes[type%palettes.length],steel=0x8d979e
    const add=(x2,y,z2,width,height,depth,col=glass)=>{
      const cs=Math.cos(a),sn=Math.sin(a)
      b.box(x+x2*cs+z2*sn,y,z+z2*cs-x2*sn,width,height,depth,col,a)
    }
    add(0,h*.5,0,w,h,d)
    add(0,h+.43,0,w+.39,.9,d+.39,steel)
    add(0,h+1.2,0,w*.62,1.55,d*.71,0x4c4952)
    if(h<18)return
    if(h>30){
      const trim=type%3===0?0xb79d84:0x636770
      for(let k=-2;k<=2;k++){
        add(k*w*.186,h*.51,0,.093,h*.983,d+.235,trim)
      }
      add(0,h*.33,0,w+.17,.62,d+.25,0x393b49)
      add(0,h*.69,0,w+.17,.32,d+.25,0xafa6a4)
    }
    if(type%3===0){
      const roof=h*.08
      add(.0,h+roof*.48,0,w*.77,roof,d*.78)
      add(.0,h+roof*.96,0,w*.64,roof*.64,d*.57,steel)
      if(h>50)b.bar([x,h+roof,z],[x,h+roof+8.2,z],.221,0x4d444b,.072,7)
    }
    if(type%3===1){
      for(let y=2;y<h;y+=4.28)add(0,y,0,w+.37,.27,d+.31,0xafada8)
    }
    for(const sign of [-1,1]){
      add(sign*w*.444,h*.5,0,w*.068,h+2,d+.43,steel)
      if(h>38)add(0,h*.495,sign*d*.482,w+.152,h*.986,.21,0xb7a78c)
      if(h>38)add(sign*w*.33,h*.5,0,.21,h+2.8,d+.25,0x66727b)
    }
    for(let i=0;i<2;i++){
      add((r()-.5)*w*.43,h+1.67,(r()-.5)*d*.42,2.1,1.84,3.17,0x807a7b)
    }
  }
  for(const row of c)building(...row)
  return b
}
export function createSkyline({scene},sky){
  const r=random(889)
  const climate=new T.Vector3()
  const mat=new T.ShaderMaterial({
    uniforms:{climate:{value:climate},haze:{value:scene.fog.color},sunDir:{value:sky.dir}},
    vertexShader:towerVertex,fragmentShader:towerFragment,vertexColors:true
  })
  // The northern headland is across the bay, beyond the controllable area.
  const port=[
    [77.8,-437,71.6,15.5,17.3,3,-.21],
    [63,-443,53.8,11.5,17.7,1,.11],
    [94.5,-435,60.4,10.9,16,2,.3],
    [125.7,-441,46.3,6.1,11,4,-.12],
    [138.4,-455,48.8,6.7,14,0,.26],
    [109.5,-433,36,5.4,8.9,0,-.14],
    [105,-455,29,7.8,13,5],
    [39,-441,39,9.8,12.4,7,.45],
    [52,-440,45,8.7,11.3,4],
    [30,-443,27,6.6,12.9,6],
    [150,-442,35,9,12,4,-.35],
    [134,-437,41,13,14,1,.09],
    [185,-449,25,15,20,2,.14],
    [119,-427,21,11,13,5,.3]
  ]
  for(let i=0;i<34;i++)port.push([6+6*i,-416-r()*8,4+r()*16,4+r()*2,6+r()*5,i%8,(r()-.5)*.24])
  for(let i=0;i<28;i++)port.push([12+11*i,-493-r()*27,(i>12?.6:1)*(12+r()*27),6+r()*5,9+r()*6,i%8,(r()-.5)*.51])
  const west=[],south=[],north=[]
  for(let i=0;i<58;i++){
    const x=i*12-602
    if(x<-18)north.push([x,-432-r()*68,9+r()**2*48,10+r()*9,11+r()*14,i%8,(r()-.5)*.5])
    south.push([x,448+r()*43,8+r()**2*50,9+r()*7,11+r()*10,i%8,(r()-.5)*.41])
    west.push([-638-r()*68,-401+14*i,11+r()**2*69,11+r()*12,11+r()*14,(i+3)%8,(r()-.5)*.7])
  }
  for(const city of [port,west,south,north]){
    const b=towers(city,r)
    if(city===port){
      b.box(100,-.9,-449,235,5.9,84,0x64686a)
      b.box(110,2.4,-407.4,265,1.43,2.02,0xd9a777)
      for(let j=0;j<90;j++)b.box(j*3-20,1,-406.95,2.1,2.81,3.14,0x605664)
    }
    // Foundations and stepped harbour walls stay visible from the playable
    // islands, including the east end of the southern breakwater.
    if(city===south||city===port){
      const sign=city===south?1:-1
      const start=city===south?-30:-10
      const blocks=city===south?6:15
      const edge=city===south?411:409
      for(let i=0;i<blocks;i++){
        const x=start+i*23
        const z=sign*(edge+(i>blocks-4?(4-blocks+i)*9:0))
        b.box(x,-.2,z+sign*67,23.3,3.45,134,0x5d5749)
        b.box(x,1.53,z,23.3,.5,1.48,0xac9178)
        b.box(x,1.86,z+.37*sign,23.3,.33,.28,0xd2cac3)
        for(let j=0;j<5;j++){
          b.box(x-10+4.6*j,.78,z-sign*.84,.49,2.28,.72,0x3e3330)
          b.box(x-10+4.6*j,1.94,z-sign*.84,.49,.17,.72,0xb8b4a6)
        }
        if(i%3===2){
          b.bar([x,1.5,z+sign*2],[x,7,z+sign*2],.109,0x4c4949,.073,6)
          b.box(x,7,z+sign*2,.23,.2,1.42,0xd4af6f)
        }
      }
    }
    const mesh=new T.Mesh(b.geometry(),mat)
    mesh.name='Adjacent coastal district'
    mesh.frustumCulled=false
    scene.add(mesh)
  }
  const coast=breakwaters(scene)
  return frame=>{
    coast(frame)
    climate.set(frame.sunny,frame.dusk,frame.rain)
  }
}
