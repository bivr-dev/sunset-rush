import * as T from 'three'
import {Surface} from '../shore/mesh.js'
import {along,edges} from './sites.js'
import {elevation} from './land.js'
import {laminate,led,amber,cyan,scarlet,nickel,marine,basalt} from './coating.js'

// Chainages are outside the three playable road boundaries. No body,
// trigger or interaction is added to the simulation for these works.
const units=[
  [2,119,14,.81],[2,252,11,1],[2,391,14,.849],[2,498,12,.661],
  [1,103,32,1.071],[1,224,31,.741],[1,366,37,.875],[1,556,29,.748],[1,704,35,1],
  [0,79,29,.874],[0,286,31,1.046],[0,431,33,.776]
]
export const plants=units.map(([i,u,v,s])=>{
  const site=along(edges[i],u,v)
  return {...site,s,y:elevation(site.x,site.z)-.282}
})
export function outsidePlant({x,z}){
  return plants.every(p=>{
    const c=Math.cos(p.a),t=Math.sin(p.a),u=x-p.x,v=z-p.z
    return Math.abs(c*u-t*v)>15*p.s||Math.abs(t*u+c*v)>8*p.s
  })
}

const fanY=5.61,fanZ=-3.786
function plant(){
  const b=new Surface()
  b.box(0,.472,0,26.62,3.45,9.793,0x30384e)
  b.box(0,1.978,0,26.98,.411,9.99,basalt)
  b.box(0,2.177,0,24.857,.08,10.044,led(amber,.841))
  b.box(0,5.311,0,8.971,6.62,6.883,marine)
  b.box(0,8.624,0,9.646,.316,7.67,nickel)
  b.box(0,8.843,0,9.113,.094,7.287,led(cyan,.791))
  b.box(0,9.048,0,9.268,.296,7.41,basalt)
  b.box(1.445,10.103,.41,4.657,1.944,3.302,marine)
  for(let j=0;j<5;j++)b.box(1.446,9.471+j*.305,-1.315,3.91,.15,.167,nickel)
  b.tube([0,fanY,-3.434],[0,fanY,fanZ],3.102,2.993,basalt,24,true)
  b.tube([0,fanY,fanZ],[0,fanY,fanZ-.131],2.914,2.753,led(cyan,.714),24,true)
  b.tube([0,fanY,fanZ-.137],[0,fanY,fanZ-.208],2.603,2.651,basalt,24,true)
  b.tube([0,fanY,fanZ-.207],[0,fanY,fanZ-.447],.672,.597,nickel,10,true)
  b.tube([0,fanY,fanZ-.461],[0,fanY,fanZ-.497],.352,.315,led(amber,1.2),10,true)
  // Bolt-on maintenance grating and a crossed load-bearing hub.
  for(let j=-5;j<=5;j++){
    const y=j*.496,d=2*Math.sqrt(2.605**2-y*y)
    b.box(0,y+fanY,-4.251,d,.059,.056,0x394052)
  }
  for(let j=0;j<4;j++){
    const a=(j+.5)*Math.PI*.5
    b.tube([.421*Math.cos(a),fanY+.421*Math.sin(a),-4.213],[2.877*Math.cos(a),fanY+2.877*Math.sin(a),-4.341],.143,.081,basalt,4)
    b.box(2.047*Math.cos(a)*1.397,fanY+2.047*Math.sin(a)*1.397,-4.341,.212,.221,.119,nickel)
  }
  b.box(0,8.296,-4.114,6.511,.469,.644,basalt)
  b.box(0,8.103,-4.451,4.697,.047,.114,led(cyan,.861))
  for(const dir of [-1,1]){
    const x=dir*8.771,height=dir<0?16.137:12.451
    const tint=dir<0?amber:cyan
    b.box(dir*4.066,5.492,-3.652,.435,6.432,.914,basalt)
    b.box(dir*4.066,5.654,-4.138,.146,4.848,.061,led(amber,1.111))
    b.box(x,4.366,-.153,7.081,4.664,7.663,0x475571)
    b.box(x,6.793,-.145,7.638,.304,7.964,basalt)
    for(let j=0;j<6;j++){
      b.box(x,3.235+.451*j,-4.047,5.154,.326,.176,basalt)
      b.box(x,3.174+.451*j,-4.161,4.991,.045,.051,led(tint,j%3?.194:1))
    }
    b.tube([x,6.816,0],[x,height-4.163,0],3.126,2.58,nickel,12)
    b.tube([x,height-4.163,0],[x,height-2.91,0],2.58,1.881,marine,12)
    b.tube([x,height-2.91,0],[x,height,0],1.881,2.149,0x565a76,12,true)
    b.tube([x,height-.591,0],[x,height-.356,0],2.237,2.237,led(tint,1.471),12)
    b.tube([x,height-.317,0],[x,height+.11,0],2.295,2.311,basalt,12,true)
    for(const [h,r] of [[height-4.146,2.681],[height-1.289,2.139],[7.483,3.177]]){
      b.tube([x,h-.086,0],[x,h+.103,0],r,r,basalt,12)
    }
    b.box(x,6.173,-4.102,5.331,1.295,.171,basalt)
    b.box(x,6.842,-4.257,5.654,.077,.238,nickel)
    b.box(x,6.783,-4.363,4.214,.046,.056,led(amber,.728))
    for(const j of [-1,1]){
      const p=x+j*2.732
      b.tube([p,2.147,-4.166],[p,7.467,-4.166],.171,.171,marine,6)
      b.tube([p,7.467,-4.166],[x+j*1.313,8.213,-2.232],.171,.171,nickel,6)
      b.box(x+1.419*j,height+.222,-1.644,.159,.27,.159,led(scarlet,1.243))
      b.tube([x+j*1.041,7.132,-2.993],[x+j*1.041,height-4.136,-2.443],.227,.182,marine,5)
      b.tube([x+j*1.041,height-4.102,-2.489],[x+j*1.041,height-2.671,-1.691],.192,.176,nickel,5)
      b.box(x+j*1.443,3.991,-4.255,.062,2.489,.144,nickel)
    }
    b.tube([x,height-1.674,0],[dir*3.393,height-1.674,0],.317,.317,nickel,8)
    b.tube([dir*3.393,height-1.674,0],[dir*2.415,height-2.539,0],.318,.318,nickel,8)
    b.tube([dir*2.415,height-2.539,0],[dir*2.415,8.716,0],.322,.322,nickel,8)
  }
  return b
}

// Rotate the blades in their local ducts. Both the reflection and the main
// render receive the same simulation time, including a zero-duration switch.
function coolingRotor({add,grid}){
  const b=new Surface()
  const point=(a,r,z)=>[r*Math.cos(a),r*Math.sin(a),z]
  for(let k=0;k<11;k++){
    const t=k*Math.PI*2/11
    b.quad(point(t,.611,0),point(t+.166,1.811,.04),point(t+.41,1.714,-.028),point(t+.473,.591,.011),0x35455a)
    b.quad(point(t+.166,1.811,.04),point(t+.41,2.561,-.031),point(t+.638,2.343,-.066),point(t+.41,1.714,-.028),0x4d697f)
    b.tri(point(t+.41,2.561,-.041),point(t+.638,2.343,-.076),point(t+.327,2.241,-.049),0x7dbebe)
  }
  const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  m.customProgramCacheKey=()=>'Indigo / rotor'
  m.onBeforeCompile=s=>{
    s.uniforms.indigo=grid
    s.vertexShader='uniform vec4 indigo;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float a=1.233*indigo.x+.059*instanceMatrix[3].x;
      transformed.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*transformed.xy;
      transformed+=vec3(0.,5.61,-4.138);
    `)
  }
  add('Heat exchanger impellers',b,m,plants,133,{lowMax:73,cast:false,receive:false})
}

// A pair of expanding vapor columns per site. Build the plume from radial
// sections, advecting the uneven outer skin and moisture separately.
function condensate({add,grid,maps}){
  const b=new Surface()
  for(const dir of [-1,1]){
    const y=dir<0?16.21:12.535
    b.grid(10,10,(u,v)=>{
      const a=u*Math.PI*2,r=1.642+v*3.237
      return [dir*8.771+r*Math.sin(a),y+v*10.714,r*Math.cos(a)]
    })
  }
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.FrontSide,
    uniforms:{indigo:grid,grain:{value:maps.concrete}},
    vertexShader:`
      uniform vec4 indigo;
      varying vec3 mist;
      varying vec2 grainUV;
      void main(){
        vec3 q=position;
        float phase=dot(instanceMatrix[3].xz,vec2(.19,.29));
        float t=indigo.x+phase;
        float h=uv.y;
        float wave=sin(t*1.136-9.*h+.7*position.z);
        float flow=cos(t-13.*h+1.953+.97*position.x);
        q.x+=(wave*1.331+flow*.251)*h;
        q.z+=flow*h*1.284;
        vec4 at=modelMatrix*instanceMatrix*vec4(q,1.);
        at.x+=(2.517+indigo.z*5.49)*h*h;
        vec3 toEye=normalize(cameraPosition-at.xyz);
        float a=uv.x*6.2831853;
        float side=max(0.,dot(mat3(instanceMatrix)*vec3(sin(a),0.,cos(a)),toEye));
        mist=vec3(h,side,phase);
        grainUV=vec2(uv.x+flow*.104*h+phase,uv.y*.753-indigo.x*.109);
        gl_Position=projectionMatrix*viewMatrix*at;
      }`,
    fragmentShader:`
      uniform vec4 indigo;
      uniform sampler2D grain;
      varying vec3 mist;
      varying vec2 grainUV;
      void main(){
        float h=mist.x;
        float a=texture2D(grain,grainUV).g;
        float b=texture2D(grain,grainUV*vec2(2.,.52)+vec2(indigo.x*.053,0.)).r;
        float alpha=clamp((a*.74+b)*1.769-.171,.052,.719)*(1.-smoothstep(.16,.963,h));
        alpha*=pow(clamp(mist.y,0.,1.),1.7)*(.621-.267*indigo.y);
        vec3 tint=mix(vec3(.83,.93,1.),vec3(.221,.373,.672),indigo.y);
        tint+=vec3(.103,.211,.236)*(1.-smoothstep(.01,.528,h));
        gl_FragColor=vec4(tint,alpha);
        #include <colorspace_fragment>
      }`
  })
  add('Heat exchanger vapor',b,material,plants,129,{lowMax:0,cast:false,receive:false})
}

export function cooling(ctx){
  ctx.add('District cooling plants',plant(),laminate(ctx),plants,181,{lowMax:109,cast:false})
  const plate=new Surface()
  for(const sign of [-1,1]){
    const x=sign*8.771
    plate.quad([x+2.51,5.625,-4.201],[x-2.51,5.625,-4.201],[x-2.51,6.694,-4.201],[x+2.51,6.694,-4.201],undefined,
      ctx.feed.screen(sign>0?'tag0':'tag1'))
  }
  ctx.add('Cooling maintenance plates',plate,new T.MeshBasicMaterial({map:ctx.feed.map}),plants,119,{lowMax:61,cast:false,receive:false})
  coolingRotor(ctx)
  condensate(ctx)
}
