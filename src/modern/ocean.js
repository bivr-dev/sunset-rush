import * as T from 'three'
import {random} from '../world.js'
import {seaLevel,islands,jetties,promenade,wheel} from '../marine/chart.js'
import waterShader from './waves.glsl'

// Periodic wave slopes. Fourier modes give a continuous tile with a dominant
// wind direction, then two counter-moving scales break the visible repetition.
function ripple(){
  const n=256,r=random(4711)
  const data=new Uint8Array(n*n*4),sum=new Float32Array(n*n*3)
  const sine=Array.from({length:n},(_,i)=>Math.sin(i*Math.PI*2/n))
  for(let i=0;i<61;i++){
    const f=1+Math.pow(r(),2.1)*38
    const a=(r()-.5)*1.7
    const x=Math.round(f*Math.cos(a)),y=Math.round(f*Math.sin(a))
    const phase=Math.floor(r()*n)
    for(let v=0,k=0;v<n;v++){
      for(let u=0;u<n;u++,k+=3){
        const t=(x*u+y*v+phase)&255
        sum[k]+=sine[t]*x/f
        sum[k+1]+=sine[t]*y/f
        sum[k+2]+=sine[(t+64)&255]
      }
    }
  }
  for(let i=0;i<n*n;i++){
    for(let k=0;k<3;k++)data[i*4+k]=Math.max(0,Math.min(255,128+sum[i*3+k]*10))
    data[i*4+3]=255
  }
  const map=new T.DataTexture(data,n,n)
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.generateMipmaps=true
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  map.needsUpdate=true
  return map
}

// Break the swell in the lee of each pier. Store the attenuation on
// vertices so boat and player movement never affects the waterline.
const decks=[promenade,wheel,...jetties]
function shelter(x,z){
  let d=24
  for(const b of decks)d=Math.min(d,Math.max(Math.abs(x-b.x)-b.w*.5,Math.abs(z-b.z)-b.d*.5))
  for(const i of islands)d=Math.min(d,Math.hypot(x-i.x,z-i.z)-i.r)
  return .16+.84*T.MathUtils.smoothstep(d,4,14)
}

export function createOcean({scene,planar},sky){
  const params=new T.Vector4()
  const mat=new T.ShaderMaterial({
    uniforms:{...planar.uniforms,waterClock:{value:params},windMap:{value:ripple()},
      sunAxis:{value:sky.dir},seaFog:{value:scene.fog.color}},
    vertexShader:`
      attribute float swell;
      varying vec3 vWorld,vSlope;
      uniform vec4 waterClock;
      void main(){
        vec4 at=modelMatrix*vec4(position,1.);
        float t=waterClock.x;
        float a=t*2.8+at.x*.3+at.z*.28;
        float b=at.x*.819-at.z*.32+t*2.03;
        float c=at.x*1.47+at.z*.127+t*3.3;
        float waves=swell*(.51+waterClock.w*.55)*smoothstep(54.5,63.,at.x)*(1.-smoothstep(160.,280.,length(at.xz-cameraPosition.xz)));
        at.y+=waves*(.14*sin(a)+.07*sin(b)+.024*sin(c));
        vSlope=vec3(waves*(-.042*cos(a)-.057*cos(b)-.035*cos(c)),1.,waves*(-.039*cos(a)+.022*cos(b)-.003*cos(c)));
        vWorld=at.xyz;
        gl_Position=projectionMatrix*viewMatrix*at;
        gl_Position.z=min(gl_Position.z,gl_Position.w*.999996);
      }`,
    fragmentShader:waterShader
  })
  const sea=new T.Group()
  sea.name='Azure Sound'
  const rect=(x,z,w,d,n,m)=>{
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d,n,m).rotateX(-Math.PI/2),mat)
    mesh.position.set(x+w/2,seaLevel,z+d/2)
    const g=mesh.geometry,pos=g.attributes.position
    const scale=new Float32Array(pos.count)
    for(let i=0;i<scale.length;i++)scale[i]=shelter(pos.getX(i)+mesh.position.x,pos.getZ(i)+mesh.position.z)
    g.setAttribute('swell',new T.BufferAttribute(scale,1))
    mesh.frustumCulled=false
    sea.add(mesh)
  }
  rect(50,-470,330,940,166,286)
  rect(380,-470,790,940,2,2)
  rect(50,470,1120,565,2,2)
  rect(50,-1035,1120,565,2,2)
  scene.add(sea)
  return {sea,update({time,dusk,sunny,rain,p}){
    params.set(time,sunny,dusk,rain)
    sea.visible=p.x>-253
  }}
}
