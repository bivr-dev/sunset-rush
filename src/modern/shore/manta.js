import * as T from 'three'
import mesh from './manta.bin'
import lite from './manta-low.bin'
import {attach} from './mesh.js'

// The Blender exporter stores the 32 m wingspan directly in millimetres.
function mantaGeometry(model){
  const block=new DataView(model.buffer,model.byteOffset,model.byteLength)
  if(block.getUint32(0)!==0x4d414e54)throw Error('Starlight projection asset')
  const n=block.getUint16(4,true),triangles=block.getUint16(6,true)
  const xyz=new Float32Array(3*n),pigment=new Uint8Array(n)
  for(let i=0;i<n;i++){
    for(let c=0;c<3;c++)xyz[3*i+c]=block.getInt16(8+i*8+c*2,true)*.001
    pigment[i]=block.getUint8(14+i*8)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(xyz,3))
  g.setAttribute('pigment',new T.BufferAttribute(pigment,1))
  g.setIndex(new T.BufferAttribute(new Uint16Array(model.buffer,model.byteOffset+8+n*8,triangles*3),1))
  g.computeVertexNormals()
  g.boundingSphere=new T.Sphere(new T.Vector3(),18.6)
  return g
}

const varyings=`
  varying vec3 vBody,vFacing,vLook;
  varying float vMark;
  uniform vec2 cycle;
`
const vertex=varyings+`
  attribute float pigment;
  void main(){
    vec3 p=position;
    vec3 N=normal;
    vMark=pigment;
    vBody=position;
    float span=max(0.0,abs(p.x)-2.51);
    float weight=span*.0733;
    float phase=cycle.x*1.51-weight*1.74+.085*p.y;
    float tilt=sign(p.x)*(.293*sin(phase)+.157*sin(phase+.89))*(.356+.741*weight);
    float curl=tilt+sign(p.x)*weight*.246*cos(phase-.274);
    p.x=sign(p.x)*min(abs(p.x),2.51)+sign(p.x)*span*cos(tilt);
    p.z+=sign(p.x)*span*sin(tilt);
    p.y+=weight*weight*(1.231+.917*sin(phase+1.56));
    N.xz=mat2(cos(curl),sin(curl),-sin(curl),cos(curl))*N.xz;
    float tail=smoothstep(5.79,16.14,-p.y);
    p.x+=tail*2.59*sin(.921*cycle.x+.4*p.y);
    p.z+=tail*2.24*cos(.921*cycle.x+.4*p.y);
    float tendril=smoothstep(6.25,9.52,p.y);
    p.x+=sign(p.x)*sin(cycle.x*1.43)*.161*tendril;
    p.z+=cos(cycle.x*1.43)*.461*tendril;
    vec4 look=modelViewMatrix*vec4(p,1.);
    vFacing=normalMatrix*N;
    vLook=-look.xyz;
    gl_Position=projectionMatrix*look;
  }`
const fragment=varyings+`
  float seed(vec2 p){
    vec3 p3=fract(p.xyx*vec3(.1031,.1124,.1137));
    p3+=dot(p3,p3.yzx+29.19);
    return fract((p3.x+p3.y)*p3.z);
  }
  float stroke(float axis,float width){
    float aa=clamp(fwidth(axis),.0001,.41);
    return 1.-smoothstep(width-aa,width+aa,abs(fract(axis+.5)-.5));
  }
  void main(){
    float t=cycle.x;
    float span=abs(vBody.x);
    float wing=smoothstep(1.85,10.5,span);
    float lane=vBody.y+.256*span;
    vec2 p=vec2(span,vBody.y);
    float edge=pow(max(0.,1.-abs(dot(normalize(vFacing),normalize(vLook)))),1.759);
    float filament=stroke(.481*lane+.719*sin(.223*span+.72)-.014*span*span+.043*t,.052);
    float fringe=smoothstep(.09,.74,cos(lane*.861+span*.109+t*.424));
    vec2 cells=vec2(p.x-.449*p.y,lane*.91)*1.773;
    vec2 unit=floor(cells);
    float sparkle=seed(unit);
    float dots=1.-smoothstep(.041,.191,length(fract(cells)-vec2(.52)));
    dots*=step(.46,sparkle)*(.56+.44*cos(4.9*t+sparkle*17.));
    float flash=pow(.5+.5*cos(.78*vBody.y+.57*span-1.37*t),13.);
    float line=stroke(4.5*vBody.y+.747*t,.139);
    vec3 blue=vec3(.088,.013,.394);
    vec3 wave=vec3(.004,.531,1.192);
    vec3 pearl=vec3(.12,1.49,1.84);
    vec3 core=mix(wave,blue,wing*(.952-.497*fringe));
    core=mix(core,pearl,.31*(1.-smoothstep(.51,4.72,abs(p.x)))*(.83+.14*cos(lane)));
    float faceLight=clamp(dot(normalize(vFacing),normalize(vec3(-.883,.427,.17)))*.54+.56,.149,1.);
    core*=.331+.94*faceLight;
    float spot=stroke(.456*p.x+.42*cos(lane*1.059+t*.4),.131)*stroke(.492*lane,.173);
    float ray=pow(.5+.5*sin(1.046*span+.982*lane-.861*t+cos(lane*.544-span*.32)),8.);
    core+=wing*(filament*vec3(.17,.582,.981)+dots*vec3(.41,1.46,2.21));
    core+=smoothstep(3.43,5.04,span)*(1.-smoothstep(7.69,9.82,span))*spot*vec3(.345,1.67,2.24);
    core+=ray*vec3(.042,.306,.761);
    core+=wing*ray*vec3(.449,.052,.523);
    core+=pow(wing,2.)*vec3(.073,-.028,.107);
    core+=edge*vec3(1.595,2.52,2.743);
    core+=flash*vec3(.204,.457,.784);
    core+=vec3(.019,.089,.161)*line;
    if(vMark>.5)core=vec3(.047,.123,1.49)+edge*vec3(.66,.42,1.55);
    if(vMark>1.5)core=vec3(.003,.066,.281);
    if(vMark>2.5)core=vec3(3.37,1.313,.234);
    if(vMark>3.5)core=vec3(.916,2.7,3.62);
    float b=.828+.13*cycle.y;
    float strength=min(1.,.846+edge*.63+flash*.135-wing*.063);
    if(vMark>1.5)strength=.976;
    gl_FragColor=vec4(core*b,strength*(1.-smoothstep(279.,417.,length(vLook))));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

function particles(parent,cycle){
  const n=381,points=new Float32Array(n*3)
  for(let j=0;j<n;j++){
    points[3*j]=((j*83)%389)/389
    points[3*j+1]=((j*197)%391)/391
    points[3*j+2]=((j*47)%397)/397
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(points,3))
  g.boundingSphere=new T.Sphere(new T.Vector3(),17.82)
  const m=new T.ShaderMaterial({uniforms:{cycle},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform vec2 cycle;
      varying float vSpark;
      void main(){
        vec3 p=position;
        float theta=6.283185*p.x+.047*cycle.x;
        float lift=fract(p.y+.076*cycle.x);
        float h=sin(lift*3.14159265);
        float r=(.62+.34*sqrt(p.z))*h*16.76;
        vec3 center=vec3(r*cos(theta),-16.3+33.2*lift,.45*r*sin(theta));
        vec4 look=modelViewMatrix*vec4(center,1.);
        gl_Position=projectionMatrix*look;
        gl_PointSize=clamp(318./-look.z,1.33,6.74);
        vSpark=h*(.675+.672*cos(theta*11.+3.3*cycle.x))*(1.-smoothstep(213.,359.,-look.z));
      }
    `,
    fragmentShader:`
      varying float vSpark;
      void main(){
        float d=length((gl_PointCoord-.5)*vec2(3.3,1.94));
        float alpha=1.-smoothstep(.17,1.,d);
        gl_FragColor=vec4(.263,1.24,2.27,alpha*vSpark);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `})
  return attach(parent,new T.Points(g,m),'projection droplets',false)
}

export function projection(parent){
  const cycle={value:new T.Vector2()}
  const mat=new T.ShaderMaterial({uniforms:{cycle},vertexShader:vertex,fragmentShader:fragment,transparent:true})
  const high=mantaGeometry(mesh),lowPoly=mantaGeometry(lite)
  const manta=attach(parent,new T.Mesh(high,mat),'Starlight / ray',false)
  const dust=particles(parent,cycle)
  manta.scale.setScalar(.928)
  manta.renderOrder=1
  dust.renderOrder=2
  return ({time,dusk,low},near)=>{
    manta.geometry=near?high:lowPoly
    cycle.value.set(time,dusk)
    dust.visible=!low
    manta.position.set(.62*Math.sin(.55*time),1.171+1.06*Math.cos(.98*time),.461*Math.cos(.76*time))
    manta.rotation.set(.283+.201*Math.sin(.486*time),-.184+.223*Math.cos(.473*time),-.071+.341*Math.cos(.574*time+1.893),'YXZ')
  }
}
