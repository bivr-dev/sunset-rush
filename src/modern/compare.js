import {releaseOnLoss} from '../graphics-recovery.js'
import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// One world tick, one camera, two live draws. The older pipelines (including
// lightning and wet streets) finish in display space. Keep their exact pixels
// in a small viewport and copy them on the GPU before drawing the modern pass.
export function createComparison(renderer,size){
  const view=new T.Vector4()
  const image={value:null},line={value:0}
  releaseOnLoss(renderer,()=>image.value?.dispose())
  const quad=new FullScreenQuad(new T.ShaderMaterial({
    uniforms:{image,line},depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec2 point;
      void main(){point=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader:`
      varying vec2 point;
      uniform sampler2D image;
      uniform float line;
      void main(){
        float d=gl_FragCoord.x-line;
        if(d>1.)discard;
        gl_FragColor=abs(d)<1.?vec4(1.,.954,.85,1.):texture2D(image,point);
      }
    `
  }))
  function capture(render){
    const extent=size(false)
    const {width,height}=extent
    if(width!==image.value?.image.width||height!==image.value?.image.height){
      image.value?.dispose()
      image.value=new T.FramebufferTexture(width,height)
    }
    renderer.getViewport(view)
    try{
      renderer.setViewport(0,0,width,height)
      render(extent)
      renderer.copyFramebufferToTexture(image.value)
    }finally{
      renderer.setViewport(view)
    }
  }
  function overlay(fraction){
    line.value=Math.round(renderer.domElement.width*fraction)
    const before=renderer.autoClear
    renderer.autoClear=false
    try{quad.render(renderer)}
    finally{renderer.autoClear=before}
  }
  return {capture,overlay}
}
