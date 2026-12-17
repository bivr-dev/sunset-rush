import {releaseOnLoss} from '../graphics-recovery.js'
import * as T from 'three'

// Two complete cubes keep glass from sampling a face while it is being drawn.
export function reflectionProbe({scene,renderer,capabilities}){
  const sizes=[96,256,384]
  let size=sizes[capabilities.quality]
  function target(){
    return new T.WebGLCubeRenderTarget(size,{type:capabilities.type,generateMipmaps:true,
      minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter})
  }
  let read=target(),write=target()
  releaseOnLoss(renderer,()=>{read.dispose();write.dispose()})
  const sampler={value:read.texture}
  const center={value:new T.Vector3()}
  const cube=new T.CubeCamera(.26,270,write)
  cube.coordinateSystem=renderer.coordinateSystem
  cube.updateCoordinateSystem()
  const probe={get texture(){return read.texture}}
  let face=0,last=-Infinity,prevDraw=-Infinity,batches=0
  let night=0,storm=0,day=0,accelerated=false
  const pos=new T.Vector3()
  let lastX,lastZ
  function collect({p,time,low,dusk,rain,sunny},all=false){
    if(size!==sizes[capabilities.quality]){
      // A cube has six independent image descriptors. Replace both buffers
      // together, refreshing every face before the new paint can sample them.
      size=sizes[capabilities.quality]
      read.dispose()
      write.dispose()
      read=target()
      write=target()
      cube.renderTarget=write
      sampler.value=read.texture
      all=true
    }
    // A repeat draw at an identical world tick (camera review, pause,
    // graphics switch) must not advance a partly captured reflection.
    if(!all&&time===prevDraw&&lastX===p.x&&lastZ===p.z)return
    lastX=p.x
    lastZ=p.z
    const gap=Math.hypot(pos.x-p.x,pos.z-p.z)
    const change=Math.abs(dusk-night)+Math.abs(rain-storm)+Math.abs(sunny-day)
    // The last complete cube remains valid during a time jump. Refresh the
    // surroundings over three draws when rejoining a moving car. Reserve a
    // synchronous rebuild for a cold start, a cut or a large weather change.
    if(gap>79||change>.97)all=true
    const catchUp=time-prevDraw>.19&&(gap>2.3||change>.16)
    if(catchUp&&!all&&(!accelerated||gap>18)){
      face=0
      accelerated=true
    }
    prevDraw=time
    if(!all&&face===0&&time-last<(low?.78:.36)&&gap<.65&&change<.07)return
    const car=scene.getObjectByName('Modern road vehicles')?.userData.focusCar
    const old=car?.visible
    if(car)car.visible=false
    if(all){face=0;accelerated=false}
    const prev=renderer.getRenderTarget()
    try{
      const n=all?6:accelerated?2:1
      for(let i=0;i<n;i++){
        if(!face){
          pos.set(p.x,(p.height||0)+1.42,p.z)
          cube.position.copy(pos)
          cube.updateMatrixWorld()
          last=time
          night=dusk
          storm=rain
          day=sunny
        }
        write.texture.generateMipmaps=face===5
        renderer.setRenderTarget(write,face)
        renderer.render(scene,cube.children[face])
        if(++face===6){
          face=0
          const tmp=read;read=write;write=tmp
          accelerated=false
          batches++
          sampler.value=read.texture
          center.value.copy(pos)
        }
      }
    }finally{
      if(car)car.visible=old
      renderer.setRenderTarget(prev)
    }
  }
  function finish(mesh){
    const mat=mesh.material
    if(!mat?.userData?.vehicleReflection||mat.userData.patched)return
    // The showroom uses the same paint recipe, without an outdoor cubemap.
    // Never give these two programs the same ID or their samplers alias.
    const key=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+'-city-cube-2096'
    const previous=mat.onBeforeCompile
    mat.onBeforeCompile=(shader,r)=>{
      previous.call(mat,shader,r)
      shader.uniforms.cityMap=sampler
      shader.uniforms.probeCenter=center
      shader.fragmentShader='uniform samplerCube cityMap;uniform vec3 probeCenter;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eyeDir=normalize(vViewPosition);
        vec3 bounce=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
        float nv=max(dot(normal,eyeDir),.0);
        float grazing=pow(1.-nv,3.);
        vec3 posWS=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
        vec3 offset=posWS-probeCenter;
        float proximity=1.-smoothstep(2.65,8.,length(offset));
        float radius=8.1;
        float along=dot(offset,bounce);
        float tRay=sqrt(max(.001,radius*radius-dot(offset,offset)+along*along))-along;
        bounce=normalize(mix(bounce,normalize(bounce*tRay+offset),proximity));
        float lacquer=1.-smoothstep(.18,.6,roughnessFactor);
        // Mip-filter the actual scene, then roll off exceptionally bright signs
        // before they can turn an entire glass panel into a white rectangle.
        vec3 localSky=textureLod(cityMap,bounce,max(.0,roughnessFactor*6.6-1.03)).rgb;
        float intensity=max(localSky.x,max(localSky.y,localSky.z));
        localSky/=1.+.131*max(.0,intensity-1.67);
        float reflectance=code==4.?.405:code==17.?.533:code==39.?.181:body?.395:code==22.?.321:.106;
        float fresnel=.78*grazing+.22*(1.-nv);
        vec3 lacquered=localSky*mix(reflectance,.779,fresnel);
        float lum=max(lacquered.x,max(lacquered.y,lacquered.z));
        if(body){
          float value=max(.04,max(bodyTint.r,max(bodyTint.g,bodyTint.b)));
          vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
          float topFace=smoothstep(.32,.976,nWorld.y);
          float clearEdge=smoothstep(.037,.261,lum);
          float paint=code==1.?1.:code==2.?.61:.315;
          vec3 candy=bodyTint/value;
          vec3 film=mix(candy,vec3(1.),.07+.764*clearEdge+.141*fresnel);
          float sheen=pow(max(0.,1.-abs(nWorld.y-.52)),4.);
          float dye=.047+.068*topFace+.114*sheen+.092*fresnel;
          outgoingLight=outgoingLight*(.733-.426*grazing)+bodyTint*dye*paint*(1.-dirt);
          lacquered*=mix(film,vec3(1.),.232*topFace)*mix(1.136,1.605,topFace);
          // Thin, cool pearl at grazing angles over the warm, translucent base.
          float shoulder=smoothstep(.86,.972,1.-nv*nv);
          vec3 rim=mix(vec3(1.0,.37,.173),vec3(.22,.479,1.),.5+.5*nWorld.x);
          lacquered+=rim*(.033+.391*shoulder)*(.109+lum)*paint;
        }
        if(code==17.||code==4.)lacquered*=vec3(.747,1.10,1.371);
        if(code==39.)lacquered*=vec3(.37,.622,.854);
        if(code==21.)lacquered*=.411;
        if(code==34.)lacquered*=.16;
        if(code==38.)lacquered*=.037;
        if(code==24.||code==30.||code==37.)lacquered*=vec3(.58,.056,.094);
        if(code==0.&&max(diffuseColor.g,diffuseColor.b)<.021)lacquered*=.12;
        if(code==16.)lacquered*=.091;
        if(code==19.){
          float seam=1.-smoothstep(-.1,.6,bounce.y);
          outgoingLight*=.56;
          lacquered=mix(vec3(1.24,.96,.71),vec3(.009,.003,.004),seam);
        }
        // A secondary shoulder keeps bright specular details in gamut.
        float peak=max(outgoingLight.x,max(outgoingLight.y,outgoingLight.z));
        if(body||code==4.||code==39.)outgoingLight/=1.+.143*max(.0,peak-1.7);
        outgoingLight+=lacquered*lacquer*(1.-dirt);
        #include <opaque_fragment>`)
    }
    mat.userData.patched=true
    mat.needsUpdate=true
  }
  function patch(){scene.getObjectByName('Modern road vehicles')?.traverse(finish)}
  return {probe,collect,patch,count:()=>batches}
}
