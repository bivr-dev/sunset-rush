import {releaseOnLoss} from '../../graphics-recovery.js'
import * as T from 'three'

// Single scattering in the same directional shadow field as the buildings.
// Store the length of the camera ray beside the light for depth-aware upsampling.
export function createAerosol({renderer,capabilities,camera},screen,hdr,sky){
  const air=new T.WebGLRenderTarget(1,1,{type:capabilities.type,depthBuffer:false,
    minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  releaseOnLoss(renderer,()=>air.dispose())
  const rays=new T.Matrix3(),slope=new T.Vector2(),extinction=new T.Vector2()
  const occlusion={value:null}
  const illumination=new T.Vector3()
  const uniforms={
    depths:{value:hdr.depthTexture},blocker:occlusion,
    scan:{value:sky.direct.shadow.matrix},eye:{value:camera.position},solar:{value:sky.dir},
    absorption:{value:extinction},lightEnergy:{value:illumination},
    angle:{value:slope},axes:{value:rays},clip:{value:new T.Vector2(camera.near,1-camera.near/camera.far)}
  }
  const draw=screen(`
    #include <packing>
    uniform sampler2D depths,blocker;
    uniform mat4 scan;
    uniform mat3 axes;
    uniform vec2 angle,clip;
    uniform vec2 absorption;
    uniform vec3 eye,solar,lightEnergy;
    varying vec2 vUv;
    void main(){
      vec3 direction=axes*vec3((vUv*2.-1.)*angle,-1.);
      float z=clip.x/(1.-texture2D(depths,vUv).r*clip.y);
      float reach=min(z*length(direction),41.);
      vec3 ray=normalize(direction);
      float facing=max(.0,dot(ray,solar));
      float phase=.073+.27*pow(facing,6.)+1.74*pow(facing,25.)+2.86*pow(facing,118.);
      float px=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      vec3 start=(scan*vec4(eye,1.)).xyz;
      vec3 stepDir=(scan*vec4(ray,0.)).xyz;
      float accum=0.;
      float stride=reach*.05;
      for(int j=0;j<20;j++){
        float s=(float(j)+px)*stride;
        vec3 t=start+stepDir*s;
        float edge=max(abs(t.x-.5),abs(t.y-.5));
        float smoothBorder=1.-smoothstep(.415,.496,edge);
        float depth=unpackRGBAToDepth(texture2D(blocker,t.xy));
        float through=step(t.z-.00032,depth)*smoothBorder;
        float height=max(0.,eye.y+ray.y*s);
        float density=exp2(-height*.082-absorption.y*s);
        accum+=density*through;
      }
      vec3 light=lightEnergy*phase*accum*stride*absorption.x;
      gl_FragColor=vec4(light,reach/41.);
    }`,uniforms)
  const pitch={value:new T.Vector2()}
  const active={value:0}
  return {
    uniforms:{shaftField:{value:air.texture},shaftPitch:pitch,shaftPower:active,sceneZ:{value:hdr.depthTexture},clipZ:uniforms.clip},
    update({sunny,midnight,rain,low}){
      active.value=0
      if(low||!sky.direct.shadow.map)return
      const scale=capabilities.quality===2?.365:.267
      air.setSize(Math.max(1,Math.ceil(hdr.width*scale)),Math.max(1,Math.ceil(hdr.height*scale)))
      pitch.value.set(1/air.width,1/air.height)
      occlusion.value=sky.direct.shadow.map.texture
      rays.setFromMatrix4(camera.matrixWorld)
      slope.set(camera.projectionMatrixInverse.elements[0],camera.projectionMatrixInverse.elements[5])
      illumination.set(1.-.76*midnight,.39+.38*sunny+.11*midnight,.167+.52*sunny+.833*midnight)
      extinction.set((.00158-.000848*midnight)*(1.-.82*rain),.022+.016*rain)
      renderer.setRenderTarget(air)
      draw.render(renderer)
      active.value=1
    }
  }
}

export const scatter=`
  uniform sampler2D sceneZ,shaftField;
  uniform vec2 shaftPitch,clipZ;
  uniform float shaftPower;
  vec3 sunbeams(vec2 uv){
    if(shaftPower<.5)return vec3(0.);
    float depth=clipZ.x/(1.-texture2D(sceneZ,uv).r*clipZ.y);
    float dz=min(depth/41.,1.);
    vec2 p=uv/shaftPitch-.5;
    vec2 base=(floor(p)+.5)*shaftPitch;
    vec2 fracPart=fract(p);
    vec3 color=vec3(0.);
    float weights=0.;
    for(int i=0;i<4;i++){
      vec2 d=vec2(i%2,i/2);
      vec4 a=texture2D(shaftField,base+d*shaftPitch);
      vec2 bilinear=mix(1.-fracPart,fracPart,d);
      float weight=bilinear.x*bilinear.y/(.012+abs(a.w-dz));
      color+=a.rgb*weight;
      weights+=weight;
    }
    return color/max(weights,.21);
  }
`

