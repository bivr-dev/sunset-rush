import {releaseOnLoss} from '../../graphics-recovery.js'
import * as T from 'three'

// Accumulate light in linear HDR space. At the smallest mip even a very
// narrow emitter can light the haze around it. Resolve individual colours
// before downsampling to keep red LED strips and cool glass distinct.
export function createHalation(renderer,screen,hdr,capabilities){
  function target(){
    return new T.WebGLRenderTarget(1,1,{type:capabilities.type,depthBuffer:false})
  }
  const chain=Array.from({length:4},target)
  const upward=chain.slice(1).map(target)
  const step=new T.Vector2()
  const base={value:hdr.texture},adjacent={value:null}
  const uniforms={image:base,dx:{value:step},wide:adjacent}
  const seed=screen(`
    uniform sampler2D image;
    uniform vec2 dx;
    varying vec2 vUv;
    vec3 envelope(vec2 uv){
      vec3 c=texture2D(image,uv).rgb;
      // Do not spread a bad subpixel from a degenerate primitive through
      // more than one hundred neighbouring pixels.
      if(any(isnan(c))||any(isinf(c)))return vec3(0.);
      c=clamp(c,vec3(0.),vec3(65.));
      float hot=max(c.x,max(c.y,c.z));
      float x=hot-.62;
      float softness=clamp(x+.26,0.,.52);
      float knee=max(x,.96154*softness*softness);
      float light=min(knee,9.76)/max(.001,hot);
      return light*c;
    }
    void main(){
      vec3 sum=envelope(vUv)*2.;
      sum+=envelope(vUv+dx);
      sum+=envelope(vUv-dx);
      sum+=envelope(vUv+vec2(dx.x,-dx.y));
      sum+=envelope(vUv+vec2(-dx.x,dx.y));
      gl_FragColor=vec4(sum*(1./6.),1.);
    }`,uniforms)
  const shrink=screen(`
    uniform sampler2D image;
    uniform vec2 dx;
    varying vec2 vUv;
    void main(){
      vec3 c=texture2D(image,vUv).rgb*4.;
      c+=texture2D(image,vUv+dx).rgb;
      c+=texture2D(image,vUv-dx).rgb;
      c+=texture2D(image,vUv+dx*vec2(-1.,1.)).rgb;
      c+=texture2D(image,vUv+dx*vec2(1.,-1.)).rgb;
      gl_FragColor=vec4(c*.125,1.);
    }`,uniforms)
  const scatter=screen(`
    uniform sampler2D image,wide;
    uniform vec2 dx;
    varying vec2 vUv;
    void main(){
      vec2 u=vec2(dx.x,0.);
      vec2 v=vec2(0.,dx.y);
      vec3 c=texture2D(wide,vUv+u*2.).rgb;
      c+=texture2D(wide,vUv+v*2.).rgb;
      c+=texture2D(wide,vUv-u*2.).rgb;
      c+=texture2D(wide,vUv-v*2.).rgb;
      c+=2.*texture2D(wide,vUv-u-v).rgb;
      c+=2.*texture2D(wide,vUv+u+v).rgb;
      c+=2.*texture2D(wide,vUv+u-v).rgb;
      c+=2.*texture2D(wide,vUv-u+v).rgb;
      gl_FragColor=vec4(c*(.59/12.)+texture2D(image,vUv).rgb*.41,1.);
    }`,uniforms)
  const streak=target()
  releaseOnLoss(renderer,()=>{for(const rt of [...chain,...upward,streak])rt.dispose()})
  const echo=screen(`
    uniform sampler2D image;
    uniform vec2 dx;
    varying vec2 vUv;
    void main(){
      vec3 sum=vec3(0.);
      vec2 axis=vec2(dx.x,0.);
      float w=.109;
      for(int i=0;i<12;++i){
        float offset=1.14+float(i)*2.0;
        sum+=(texture2D(image,vUv-axis*offset).rgb+texture2D(image,vUv+axis*offset).rgb)*w;
        w*=.817;
      }
      gl_FragColor=vec4(sum*vec3(.727,.878,1.111),1.);
    }`,uniforms)
  return {
    field:upward[0].texture,streak:streak.texture,
    update(frame){
      const depth=frame.low?2:chain.length
      let source=hdr
      for(let i=0;i<depth;i++){
        const factor=i?2:capabilities.quality===2?3:4
        const rt=chain[i]
        rt.setSize(Math.max(1,source.width/factor|0),Math.max(1,source.height/factor|0))
        step.set(1/source.width,1/source.height)
        base.value=source.texture
        renderer.setRenderTarget(rt)
        if(i)shrink.render(renderer)
        else seed.render(renderer)
        source=rt
      }
      for(let i=depth-2;i>=0;i--){
        const narrow=chain[i],rt=upward[i]
        rt.setSize(narrow.width,narrow.height)
        step.set(.633/source.width,.633/source.height)
        base.value=narrow.texture
        adjacent.value=source.texture
        renderer.setRenderTarget(rt)
        scatter.render(renderer)
        source=rt
      }
      if(!frame.low){
        const phase=chain[0]
        streak.setSize(phase.width,phase.height)
        step.set(1/phase.width,1/phase.height)
        base.value=phase.texture
        renderer.setRenderTarget(streak)
        echo.render(renderer)
      }
    }
  }
}
