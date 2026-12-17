import * as T from 'three'
import {elevation,random} from '../../world.js'

// Each instance is a single tyre. Droplets and mist draw from the current
// contact point and velocity, evaluated against simulation time. This keeps a
// held shot, including a switch from 1996, independent of how many frames ran.
const limit=64
export function waterSpray(group){
  const geometry=new T.InstancedBufferGeometry(),r=random(70915)
  const quad=[],indices=[],scatter=[]
  for(let i=0;i<125;i++){
    const j=i*4
    quad.push(-1,-1,0,1,-1,0,1,1,0,-1,1,0)
    indices.push(j,j+1,j+2,j,j+2,j+3)
    const a=r(),b=r(),c=r(),d=i%4===0?-1:r()
    for(let k=0;k<4;k++)scatter.push(a,b,c,d)
  }
  geometry.setIndex(indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(quad,3))
  geometry.setAttribute('seed',new T.Float32BufferAttribute(scatter,4))
  function channel(key){
    const attr=new T.InstancedBufferAttribute(new Float32Array(limit*4),4)
    geometry.setAttribute(key,attr.setUsage(T.DynamicDrawUsage))
    return attr
  }
  const hub=channel('hub'),spin=channel('spin'),sun=channel('sun')
  const clock={value:0}
  const mat=new T.ShaderMaterial({
    depthWrite:false,transparent:true,uniforms:{t:clock},
    vertexShader:`
      attribute vec4 hub,spin,sun,seed;
      uniform float t;
      varying vec2 coords;
      varying vec4 mist;
      void main(){
        coords=position.xy;
        float speed=spin.z;
        bool fog=seed.w<0.;
        float power=clamp((speed-3.)*.033,0.,1.);
        float initial=(1.2+1.07*power)*(.45+.68*seed.y);
        float life=fog?.139+.146*power+.08*seed.y:initial*.199;
        float age=fract(seed.x+hub.w+t/life);
        float dt=age*life;
        vec2 tail=spin.xy;
        vec2 side=vec2(tail.y,-tail.x);
        float drift=(.036+.040*power)*pow(age,1.52);
        float back=(.144+.31*seed.z)*dt+drift;
        float push=(seed.x-.16)*(.41+1.93*power);
        float kick=spin.w*(.206+seed.z*1.24+push);
        vec3 world=hub.xyz;
        world.xz+=tail*speed*back*.598+side*(dt*kick+(.5-seed.y)*.22);
        float elevate=fog?(.184+.52*power)*sqrt(age)*seed.z:dt*(initial-4.905*dt);
        world.y+=max(.0,elevate)+.025;
        // Tail light scatter is strongest just behind the bumper.
        float a=clamp(3.7*age,0.,1.)*(1.-smoothstep(.26,1.,age));
        vec3 light=mix(sun.rgb,vec3(.134,.21,.332),smoothstep(.04,.55,age));
        float radius=(.048+.237*age)*(1.+power*.51);
        if(!fog)radius=.0028+.0046*seed.w;
        mist=vec4(light*(fog?.597:1.06+seed.y),a*(fog?.145:.56)*power*sun.a);
        vec4 view=viewMatrix*vec4(world,1.);
        vec2 dir=(mat3(viewMatrix)*vec3(tail.x,.175-.4*age,tail.y)).xy;
        dir=normalize(dir+vec2(.0001,.0002));
        vec2 ray=dir*position.x*(fog?1.44:1.7+2.*power)+vec2(-dir.y,dir.x)*position.y;
        view.xy+=ray*radius;
        if(-view.z<.31)mist.a=0.;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec2 coords;
      varying vec4 mist;
      void main(){
        float d=dot(coords,coords);
        float edge=max(0.,1.-d);
        gl_FragColor=vec4(mist.rgb,mist.a*edge*edge);
      }`
  })
  const mesh=new T.Mesh(geometry,mat)
  mesh.name='Tyre spray'
  mesh.renderOrder=6
  mesh.frustumCulled=false
  group.add(mesh)
  return ({time,rain,p,cars,dusk,low})=>{
    let count=0
    clock.value=time
    if(rain>.026)for(const c of cars){
      if(!c.active||c.kind==='boat'||c.onFoot||c.wreck||c.height>.1||c.rampHeight>.1)continue
      const speed=Math.abs(c.speed)
      if(speed<3.2||c.x>18)continue
      const dist=(p.x-c.x)**2+(p.z-c.z)**2
      if(dist>(low?28:52)**2)continue
      const bike=c.kind==='bike'
      const van=c.kind==='van'||c.kind==='ambulance'||c.kind==='firetruck'
      const direction=c.speed<0?-1:1
      const sin=Math.sin(c.yaw)*direction,cos=Math.cos(c.yaw)*direction
      const width=bike?.068:van?.894:c.kind==='comet'?.903:.828
      const z=bike?.72:van?1.95:c.kind==='comet'?1.63:1.49
      const level=T.MathUtils.smoothstep(rain,.03,.83)*(bike?.66:1)*(1.-T.MathUtils.smoothstep(dist,460,2630))
      const lamp=c.brake?.344:c.kind==='comet'?.153:.061
      for(let s=-1;s<=1;s+=2){
        const x=c.x+cos*width*s-sin*z,y=c.z+sin*width*s+cos*z
        const side=c.lights?(s<0?.14:1.2):lamp
        hub.setXYZW(count,x,elevation(x,y),y,s*.33+count*.18321)
        spin.setXYZW(count,-sin,cos,speed,s)
        sun.setXYZW(count,.14+side,.278-.087*dusk,(c.kind==='comet'?.419:c.lights&&s<0?.983:.358),level)
        count++
      }
      if(count>=(low?14:limit))break
    }
    geometry.instanceCount=count
    mesh.visible=count>0
    if(count)for(const a of [hub,spin,sun]){
      a.clearUpdateRanges()
      a.addUpdateRange(0,count*4)
      a.needsUpdate=true
    }
  }
}
