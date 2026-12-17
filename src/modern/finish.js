import {createAerosol,scatter} from './century/aerosol.js'
import {createHalation} from './century/halation.js'
import {releaseOnLoss} from '../graphics-recovery.js'
import * as T from 'three'
import lens from './lens.glsl'
import aperture from './century/aperture.glsl'
import {solarGlare} from './glare.js'
import {createRainLayer} from '../rain.js'
import {createBounce} from './bounce.js'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

const vert=`
  varying vec2 vUv;
  void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`

function screen(frag,uniforms){
  return new FullScreenQuad(new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms,depthTest:false,depthWrite:false}))
}

export function createFinish(ctx,sky){
  const {renderer,scene,camera,capabilities}=ctx
  const color={type:capabilities.type}
  const hdr=new T.WebGLRenderTarget(1,1,{...color,samples:capabilities.quality?2:0})
  hdr.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
  releaseOnLoss(renderer,()=>hdr.dispose())
  const resolution=new T.Vector2()
  const shower=createRainLayer(renderer,hdr.depthTexture,resolution)
  const aerosol=createAerosol(ctx,screen,hdr,sky)
  const glare=solarGlare(camera,renderer,screen,hdr,sky)
  const bounce=createBounce(ctx,screen,hdr)
  const texel=new T.Vector2()
  const halation=createHalation(renderer,screen,hdr,capabilities)
  const anamorphic={value:1}
  const grade={value:0}
  const optics=new T.Vector4(0,0,0,0),inverseClip=new T.Vector2()
  const finish=screen(`
    uniform sampler2D image,halo,ambient,streak;
    uniform float squeeze;
    uniform vec2 dx;
    uniform float night;
    varying vec2 vUv;
    vec3 safeFetch(vec2 uv){
      vec3 pixel=texture2D(image,uv).rgb;
      if(any(isnan(pixel))||any(isinf(pixel))){
        pixel=texture2D(image,uv+vec2(dx.x*1.5,0.)).rgb;
        if(any(isnan(pixel))||any(isinf(pixel)))return vec3(.009,.012,.024);
      }
      return clamp(pixel,vec3(0.),vec3(97.));
    }
    vec3 film(vec3 x){
      x=max(vec3(0.),x-.004);
      return clamp((x*(2.19*x+.147))/(x*(2.1*x+.82)+.22),0.,1.);
    }
    ${lens}
    ${scatter}
    ${aperture}
    void main(){
      vec3 c=safeFetch(vUv);
      if(squeeze>.5)c=resolveEdges(c);
      c=aperture(c);
      vec3 glow=texture2D(halo,vUv).rgb;
      vec4 local=texture2D(ambient,vUv)*.44;
      vec2 tap=dx*1.17;
      local+=.14*(texture2D(ambient,vUv+vec2(tap.x,tap.y))+texture2D(ambient,vUv+vec2(-tap.x,tap.y))+
        texture2D(ambient,vUv+vec2(tap.x,-tap.y))+texture2D(ambient,vUv-vec2(tap.x,tap.y)));
      float emissive=smoothstep(.48,1.8,max(c.r,max(c.g,c.b)));
      c=(c+local.rgb*(vec3(.045)+min(vec3(.57),c*2.22)))*mix(local.a,1.,emissive*.78);
      vec3 line=texture2D(streak,vUv).rgb;
      float pin=1.-smoothstep(.02,.69,max(c.r,max(c.g,c.b)));
      vec3 beam=glow*mix(.107,.238,night)+line*(.017+.039*night)*squeeze*pin;
      c+=beam+veiling(vUv)+sunbeams(vUv);
      vec2 delta=vUv-.5;
      c*=mix(1.02,1.19,night)*(1.-.36*dot(delta,delta));
      vec3 rgb=film(c);
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
      gl_FragColor.rgb+=grain*.009;
    }`,{optics:{value:optics},inverseClip:{value:inverseClip},focalDepth:{value:hdr.depthTexture},...aerosol.uniforms,...glare.uniforms,image:{value:hdr.texture},halo:{value:halation.field},streak:{value:halation.streak},squeeze:anamorphic,night:grade,dx:{value:texel},ambient:{value:bounce.map}})
  let cache=null
  return function display(frame){
    const {width:w,height:h}=renderer.domElement
    const samples=frame.low?0:2
    if(hdr.samples!==samples){
      hdr.dispose()
      hdr.samples=samples
    }
    if(hdr.width!==w||hdr.height!==h){
      hdr.setSize(w,h)
      texel.set(1/w,1/h)
      resolution.set(w,h)
    }
    grade.value=frame.dusk
    const focus=camera.userData.lens
    if(focus){
      const {depth,range,mm}=focus
      const f=mm*.001
      inverseClip.set(1/camera.near,1/camera.far-1/camera.near)
      optics.set(depth,range,h*.5*f*f/(.024*.87*Math.max(.23,depth-f)),Math.min(23,h*.0134))
    }else optics.x=0
    renderer.setRenderTarget(hdr)
    if(cache!==renderer.info){
      // Compile currently invisible pursuit, rescue and weapon materials
      // against the same linear HDR target they will share on the road.
      const stock=renderer.compile(scene,camera)
      const atlases=new Set()
      for(const mat of stock){
        for(const value of Object.values(mat))if(value?.isTexture)atlases.add(value)
        if(mat.uniforms)for(const {value} of Object.values(mat.uniforms))if(value?.isTexture)atlases.add(value)
      }
      for(const tex of atlases)if(tex.image&&tex.version&&!tex.isRenderTargetTexture&&!tex.isDepthTexture)renderer.initTexture(tex)
      cache=renderer.info
    }
    renderer.render(scene,camera)
    const {calls,triangles}=renderer.info.render
    glare.measure(frame)
    bounce.update(frame)
    aerosol.update(frame)
    anamorphic.value=frame.low?0:1
    halation.update(frame)
    finish.material.uniforms.streak.value=frame.low?halation.field:halation.streak
    renderer.setRenderTarget(null);finish.render(renderer)
    if(frame.rain>.01)shower(camera,frame.time,frame.rain*.51,frame.p)
    return {calls,triangles,samples,width:w,height:h}
  }
}
