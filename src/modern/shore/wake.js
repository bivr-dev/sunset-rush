import * as T from 'three'
import {random} from '../../world.js'
import {seaLevel} from '../../marine/chart.js'

function aeration(){
  const n=128,r=random(2698)
  const salt=Uint8Array.from({length:n*n},()=>Math.round(255*r()))
  const map=new T.DataTexture(salt,n,n,T.RedFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

// Each original wake quad is one instance. The GPU breaks airborne quads
// into droplets, so a renderer switch retains every point of the trail.
export function wake(parent,source){
  if(!source)return ()=>{}
  const stream=source.geometry
  const geo=new T.InstancedBufferGeometry()
  const corners=[],indices=[],layers=18
  for(let i=0;i<layers;i++){
    corners.push(-1,-1,i,1,-1,i,1,1,i,-1,1,i)
    const j=i*4
    indices.push(j,j+1,j+2,j,j+2,j+3)
  }
  geo.setIndex(indices)
  geo.setAttribute('position',new T.Float32BufferAttribute(corners,3))
  const shared=(key,n)=>{
    const attr=stream.getAttribute(key)
    const data=new T.InstancedInterleavedBuffer(attr.array,4*n).setUsage(T.DynamicDrawUsage)
    const names=n===3?['startA','startB','endB','endA']:['tone']
    names.forEach((name,i)=>geo.setAttribute(name,new T.InterleavedBufferAttribute(data,n,n*i)))
    return data
  }
  const buffers=[shared('position',3),shared('color',4)]
  const clock=new T.Vector3(),vessel=new T.Vector4()
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{vessel:{value:vessel},thrust:{value:0},weather:{value:clock},height0:{value:seaLevel+.018},salt:{value:aeration()}},
    vertexShader:`
      attribute vec3 startA,startB,endB,endA;
      attribute vec4 tone;
      uniform vec3 weather;
      uniform vec4 vessel;
      uniform float thrust;
      uniform float height0;
      varying vec3 point;
      varying vec4 tint;
      varying vec3 patchUV;
      vec3 seeds(float f){
        vec3 v=fract(vec3(f)*vec3(.1031,.1271,.2179));
        v+=dot(v,v.yxz+33.33);
        return fract((v.xxy+v.yzz)*v.zyx);
      }
      void main(){
        vec2 uv=position.xy;
        float layer=position.z;
        float h=startA.y-height0;
        bool spray=endA.y-startA.y>.002;
        vec3 pos;
        float t=weather.x;
        tint=tone;
        // The sampled trail can start several metres behind a fast hull.
        // Use two particles of instance zero to feed a continuous prop wash
        // from the twin nozzles into that trail, without extra draw calls.
        bool motor=gl_InstanceID==0&&layer>2.5&&layer<4.5&&thrust>.001;
        if(spray&&!motor){
          vec3 scatter=seeds(float(gl_InstanceID)+117.84*layer);
          vec3 jitter=seeds(float(gl_InstanceID)+16.26*layer+12.187);
          float spread=clamp(h*1.34+.25,.22,1.29);
          vec3 center=mix(startA,endB,.5);
          pos=center+spread*(scatter-.5)*vec3(.939,.82,.939);
          pos.y+=.091*spread;
          vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
          vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
          float size=(.005+.016*jitter.x)*(1.4-.45*spread);
          if(layer<2.5){
            size*=11.279;
            tint.a*=.196;
          }
          pos+=size*(uv.x*right+uv.y*(up*(1.+.81*jitter.y)+right*(jitter.z-.5)));
          patchUV=vec3(uv,layer<2.5?1.:2.);
        }else if(!motor){
          if(layer>.5){gl_Position=vec4(2.,2.,2.,1.);return;}
          // The retro simulation uses a thin solid stripe outside each lobe.
          // Expand it into a broken lace of foam, sharing displacement along
          // the seam between consecutive history samples.
          vec3 left=uv.y<0.?startA:endA;
          vec3 right=uv.y<0.?startB:endB;
          float type=tone.x/max(.0001,tone.y);
          float lace=step(.523,type)*(1.-step(.622,type));
          float trail=1.-step(.795,type);
          vec3 middle=(left+right)*.5;
          float curl=sin(dot(middle.xz,vec2(3.67,-1.29))+2.65*t)
                    +cos(dot(middle.xz,vec2(1.72,3.19))-1.61*t);
          float breadth=1.+trail*(.282+.119*curl+lace*2.513);
          pos=middle+(right-left)*.5*(uv.x*breadth+curl*trail*(.147+lace*.636));
          patchUV=vec3(uv,-trail*(.31+.69*lace));
        }else{
          float side=layer<3.5?-1.:1.;
          float progress=uv.y*.5+.5;
          vec2 beam=vec2(-vessel.w,vessel.z);
          vec2 stern=vessel.xy-vessel.zw*(1.715+progress*(2.14+thrust*3.61));
          float wobble=.057*sin(t*6.25+progress*2.51+side);
          float off=side*(.724+progress*.529+wobble)+uv.x*(.363+progress*.848);
          pos=vec3(stern.x+off*beam.x,height0+.02,stern.y+off*beam.y);
          tint.a=thrust;
          patchUV=vec3(uv,-2.);
        }
        if(!spray||motor){
          float a=t*2.8+pos.x*.3+pos.z*.28;
          float b=pos.x*.819-pos.z*.32+t*2.03;
          float c=pos.x*1.47+pos.z*.127+t*3.3;
          float scale=(.51+weather.y*.55)*smoothstep(54.5,63.,pos.x);
          pos.y+=scale*(.14*sin(a)+.07*sin(b)+.024*sin(c))+.017;
        }
        point=pos;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      varying vec3 point;
      varying vec4 tint;
      varying vec3 patchUV;
      uniform vec3 weather;
      uniform vec4 vessel;
      uniform float thrust;
      uniform sampler2D salt;
      void main(){
        vec2 q=patchUV.xy;
        vec2 p=point.xz+point.y*.49;
        float t=weather.x*.046;
        float wake=step(.2,-patchUV.z);
        float lace=step(.7,-patchUV.z);
        float motor=step(1.5,-patchUV.z);
        float along=dot(vessel.xy-point.xz,vessel.zw);
        p+=motor*vessel.zw*(weather.x*.47);
        float swirl=texture2D(salt,p*.019+vec2(-.33*t,.14*t)).x-.5;
        p+=wake*vec2(swirl*.137,-swirl*.098);
        float n=texture2D(salt,p*.047+vec2(.4*t,-.23*t)).x;
        float m=texture2D(salt,p*.174+vec2(-.8*t,.19*t)).x;
        float f=texture2D(salt,p*.481+vec2(t,.09*t)).x;
        float bubble=.49*n+.32*m+.19*f;
        float mist=step(.5,patchUV.z);
        float droplet=step(1.5,patchUV.z);
        float soft=1.-smoothstep(.08,.987,abs(q.x+swirl*.71));
        float edge=mix(1.-smoothstep(.32,1.,abs(q.x)),soft,wake);
        float puff=1.-smoothstep(.085,1.,dot(q,q));
        float froth=smoothstep(.343,.688,bubble+.186*swirl);
        float foam=mix(smoothstep(.19,.69,bubble),froth,wake)*edge;
        float wakeStart=smoothstep(2.733,4.037,distance(vessel.xy,point.xz)+swirl);
        foam*=mix(1.,.547,lace)*mix(1.,wakeStart,thrust);
        float jet=(.232+1.17*froth)*soft*(1.-smoothstep(-.52,1.,q.y));
        foam=mix(foam,jet*smoothstep(1.817,2.213,along),motor);
        float brightness=mix(.745,1.22,bubble)*(1.-.64*weather.z);
        vec3 tone=mix(vec3(.481,.913,.979),vec3(1.37,1.34,1.32),mist);
        float breakup=texture2D(salt,q*.113+point.xz*.135+point.y*.217).x;
        float vapour=pow(puff,1.32)*smoothstep(.202,.937,breakup+swirl*.311);
        float coverage=mix(foam*1.179,mix(vapour,.972*puff,droplet),mist);
        gl_FragColor=vec4(tone*brightness,clamp(tint.a*coverage,0.,.89));
      }`
  })
  const mesh=new T.Mesh(geo,mat)
  mesh.name='shore/wake'
  mesh.frustumCulled=false
  parent.add(mesh)
  return ({time,rain,dusk,low,p})=>{
    mesh.visible=source.visible
    if(!mesh.visible)return
    geo.instanceCount=stream.drawRange.count/6
    geo.setDrawRange(0,6*(low?5:layers))
    for(const data of buffers){
      data.clearUpdateRanges()
      data.addUpdateRange(0,geo.instanceCount*data.stride)
      data.needsUpdate=true
    }
    clock.set(time,rain||0,dusk)
    vessel.set(p.x,p.z,Math.sin(p.yaw),-Math.cos(p.yaw))
    mat.uniforms.thrust.value=p.kind==='boat'?T.MathUtils.smoothstep(p.speed,1,13):0
  }
}
