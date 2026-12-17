import {releaseOnLoss} from '../graphics-recovery.js'
import * as T from 'three'

// Average the uncovered area of the solar disc in a one-pixel GPU pass.
// A passing frond, bridge or shop canopy thus attenuates the whole lens flare.
export function solarGlare(camera,renderer,screen,hdr,sky){
  const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  releaseOnLoss(renderer,()=>target.dispose())
  const disk=new T.Vector4(),pos=new T.Vector3()
  const uniforms={solarPosition:{value:disk},openSun:{value:target.texture},solarPower:{value:0}}
  const meter=screen(`
    uniform sampler2D depthMap;
    uniform vec4 disk;
    void main(){
      vec2 d=vec2(.707,-.707);
      float openArea=0.;
      for(int i=0;i<36;i++){
        vec2 uv=disk.xy+disk.zw*d*sqrt((float(i)+.37)/36.);
        vec2 border=min(uv,1.-uv);
        openArea+=step(.999997,texture2D(depthMap,uv).x)*step(0.,min(border.x,border.y));
        d=mat2(-.737369,.67549,-.67549,-.737369)*d;
      }
      gl_FragColor=vec4(vec3(openArea/36.),1.);
    }`,{depthMap:{value:hdr.depthTexture},disk:{value:disk}})
  function measure({sunny,dusk,rain}){
    pos.copy(sky.dir).transformDirection(camera.matrixWorldInverse)
    uniforms.solarPower.value=0
    if(pos.z>-.12||dusk>.991||rain>.992)return
    const scale=.5/-pos.z,m=camera.projectionMatrix.elements
    disk.set(.5+pos.x*scale*m[0],.5+pos.y*scale*m[5],m[0]*scale*.0318,m[5]*scale*.0318)
    if(Math.min(disk.x+disk.z,disk.y+disk.w,1.-disk.x+disk.z,1.-disk.y+disk.w)<=0)return
    uniforms.solarPower.value=(1.-rain)*(1.-dusk)*(.89-.29*sunny)
    renderer.setRenderTarget(target)
    meter.render(renderer)
  }
  return {measure,uniforms}
}
