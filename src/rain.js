import * as T from 'three'
import {random} from './world.js'

// Render the city from below the boulevard. The near plane follows the asphalt,
// so the road mesh itself never hides the skyline, tyres and neon in the mirror.
export function createShower(renderer,depth,size,sky) {
  const reflection=new T.WebGLRenderTarget(1,1,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  reflection.texture.colorSpace=T.SRGBColorSpace
  const reverse=new T.Matrix4().makeScale(1,-1,1)
  const transform=new T.Matrix4()
  const mirror=new T.PerspectiveCamera()
  const plane=new T.Vector4(),corner=new T.Vector4()
  function reflect(scene,camera,dusk){
    reflection.setSize(Math.ceil(size.x*.5),Math.ceil(size.y*.5))
    transform.copy(camera.matrixWorld).premultiply(reverse).multiply(reverse)
    transform.decompose(mirror.position,mirror.quaternion,mirror.scale)
    mirror.aspect=camera.aspect
    mirror.fov=camera.fov
    mirror.near=camera.near
    mirror.far=camera.far
    mirror.updateMatrixWorld()
    mirror.projectionMatrix.copy(camera.projectionMatrix)
    plane.set(0,1,0,-.075).applyMatrix4(transform.transpose())
    corner.set(Math.sign(plane.x),Math.sign(plane.y),1,1).applyMatrix4(camera.projectionMatrixInverse)
    plane.multiplyScalar(2/plane.dot(corner))
    const m=mirror.projectionMatrix.elements
    m[2]=plane.x;m[6]=plane.y;m[10]=plane.z+1;m[14]=plane.w
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    sky(mirror,dusk)
    renderer.setRenderTarget(reflection)
    renderer.render(scene,mirror)
    sky(camera,dusk)
    return reflection.texture
  }
  const randomValue=random(131)
  const vertices=[]
  for(let i=0;i<8400;i++){
    const x=randomValue()*34,y=randomValue()*24,z=randomValue()*34
    vertices.push(x,y,z,x,y,z)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  const uniforms={
    clock:{value:0},strength:{value:0},speed:{value:new T.Vector2()},
    depthMap:{value:depth},resolution:{value:size}
  }
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`
      uniform float clock,strength;
      uniform vec2 speed;
      varying float alpha;
      void main(){
        float seed=fract(position.x*.84+position.z*.22);
        vec3 wind=vec3(2.4+seed,-10.-seed*7.,-.5);
        vec3 box=vec3(34.,24.,34.);
        vec3 p=mod(position+wind*clock-cameraPosition+box*.5,box)-box*.5;
        float fade=smoothstep(.8,2.8,length(p))*(1.-smoothstep(10.,16.,length(p)));
        vec3 tail=wind-vec3(speed.x,0.,speed.y)*.32;
        p+=cameraPosition-tail*.012*mod(float(gl_VertexID),2.);
        alpha=fade*strength*(.11+seed*.36)*smoothstep(.02,.3,p.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform sampler2D depthMap;
      uniform vec2 resolution;
      varying float alpha;
      void main(){
        if(alpha<.025||gl_FragCoord.z>=texture2D(depthMap,gl_FragCoord.xy/resolution).r)discard;
        gl_FragColor=vec4(.76,.89,1.,alpha);
      }`
  })
  const drops=new T.LineSegments(geometry,material)
  drops.frustumCulled=false
  const layer=new T.Scene()
  layer.add(drops)
  function shower(camera,time,rain,p){
    uniforms.clock.value=time
    uniforms.strength.value=rain
    uniforms.speed.value.set(Math.sin(p.yaw)*p.speed,-Math.cos(p.yaw)*p.speed)
    const before=renderer.autoClear
    renderer.autoClear=false
    renderer.render(layer,camera)
    renderer.autoClear=before
  }
  return {shower,reflect}
}

export const wetColor=`
  uniform sampler2D mirrorTexture;
  uniform float rain;
  vec3 overcast(vec3 color){
    float l=dot(color,vec3(.29,.52,.19));
    vec3 grey=vec3(.068,.048,.14)+color*vec3(.69,.77,.866)+.08*l;
    vec3 c=mix(grey, color, smoothstep(.44,.72,dusk)*.53);
    return mix(color,c,rain);
  }
  vec3 showerColor(vec3 color, vec3 point, float road, float dist){
    vec3 c=overcast(color);
    if(road>0.&&point.y<.08){
      vec2 cell=floor(point.xz*vec2(7.,26.));
      float grain=hash(cell);
      float pooling=hash(floor(point.xz*vec2(.73,1.3)))+.42*grain;
      float puddle=smoothstep(.4,1.03,pooling);
      vec2 spot=point.xz*1.5;
      vec2 delta=fract(spot)-.5;
      float splash=fract(time*2.4+hash(floor(spot)));
      float ripple=(1.-smoothstep(.007,.062,abs(length(delta)-splash*.42)))*(1.-splash);
      float wobble=hash(cell+floor(time*5.)*.73)-.5;
      vec2 uv=vec2(uv0.x,1.-uv0.y);
      vec2 stretch=vec2(grain-.5,hash(cell.yx)-.5);
      float distanceBlur=1.-.82*smoothstep(9.,65.,dist);
      uv+=(stretch+vec2(wobble,.65*ripple))*(1.18-puddle*.75)*vec2(.011,.042)*distanceBlur;
      vec3 reflected=sRGBTransferOETF(texture2D(mirrorTexture,uv)).rgb;
      float l=max(max(reflected.r,reflected.g),reflected.b);
      float light=smoothstep(.57,.92,l);
      reflected*=mix(vec3(.9,.865,1.),vec3(.28,.22,.52)+light*vec3(.9,.72,.77),dusk);
      float shine=(.20+.21*puddle+.19*light+.10*smoothstep(0.,40.,dist))*
        (1.-.8*smoothstep(26.,100.,dist));
      vec3 asphalt=c*.74+reflected*shine;
      asphalt+=ripple*vec3(.11,.12,.165)*(1.-smoothstep(11.,34.,dist));
      c=mix(c,asphalt,rain*road);
    }
    return mix(c,vec3(.462,.384,.663)-vec3(.23,.17,.22)*dusk,
       rain*smoothstep(18.,200.,dist)*.5);
  }
`
