import * as T from 'three'
import {pool} from './pool.js'
import {DUST,SMOKE} from './volumes.js'
import {clamp,PI} from '../../world.js'
import {floorAt} from '../../action/trace.js'
import {marineMatrices} from '../cars/retro.js'

const track=()=>{
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
    vertexShader:`
      attribute vec4 particle;
      varying vec2 vUv,place;
      varying float alpha;
      void main(){
        vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
        place=p.xz;
        vUv=uv;
        alpha=particle.x;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 vUv,place;
      varying float alpha;
      float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){
        float r=abs(vUv.x-.5)*2.;
        float vertical=smoothstep(.0,.18,min(vUv.y,1.-vUv.y));
        float grove=min(abs(r-.32),abs(r-.69));
        float ribs=mix(.46,1.,smoothstep(.02,.082,grove));
        float detail=mix(ribs,.88,smoothstep(.047,.158,fwidth(r)));
        float grain=hash(floor(place*58.));
        float edge=1.-smoothstep(.68+grain*.15,1.,r);
        gl_FragColor=vec4(vec3(.014,.011,.012),(.31+grain*.27)*vertical*detail*edge*alpha);
        #include <colorspace_fragment>
      }`
  })
  return material
}

const jet=()=>new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
    attribute vec4 particle;
    varying vec3 local;
    varying float t;
    void main(){
      vec3 pos=position;
      float w=clamp(pos.z,0.,1.);
      t=particle.x;
      local=pos;
      float angle=atan(pos.y,pos.x+.00001);
      float ripples=.918+.082*sin(32.*w-t*.14)+.063*sin(3.*angle-11.*w+t*.23);
      float radius=(1.01+.414*sqrt(w))*(1.-pow(w,1.144))*ripples;
      pos.xy*=radius;
      pos.xy+=vec2(sin(t+21.*w),.84+sin(.31*t+13.*w))*w*w*.58;
      vec4 p=modelViewMatrix*instanceMatrix*vec4(pos,1.);
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:`
    varying vec3 local;
    varying float t;
    void main(){
      float s=clamp(local.z,0.,1.);
      float plume=sin(t+33.*s+1.52*local.y)+sin(1.36*t+51.*s+1.3*local.x);
      float diamond=.86+.136*cos(31.*s-.16*t);
      float flicker=clamp(.84+.084*plume,.59,1.06);
      vec3 apex=mix(vec3(.024,.612,2.83),vec3(.486,.048,1.44),s);
      vec3 white=vec3(.847,2.13,3.052)*pow(1.-s,7.);
      vec3 value=(apex*diamond+white)*(1.-s)*flicker;
      gl_FragColor=vec4(value,1.-smoothstep(.099,.97,s));
      #include <colorspace_fragment>
    }`
})

// Local exhaust outlets, before applying the animated body and suspension transforms.
const pipes={
  comet:[.462,2.399,.081,-.708,.708],
  solar:[.327,2.489,.067,-.711,-.479,.479,.711],
  classic:[.249,2.573,.078,-.659,.659],
  bike:[.565,.948,.049,-.251,.251],
  van:[.231,2.387,.053,-.714],
  sedan:[.435,2.45,.033,-.63,.63]
}

export function drivingEffects(group,vehicles,vapor,metal,light){
  const traces=pool(group,'Skid rubber',new T.PlaneGeometry(1,1).rotateX(-PI/2),track(),540,true)
  const cylinder=new T.CylinderGeometry(1,1,1,14,22,false).rotateX(PI/2).translate(0,0,.5)
  const jets=pool(group,'Nitrous exhaust',cylinder,jet(),4,true)
  jets.mesh.renderOrder=9
  const position=new T.Vector3(),turn=new T.Quaternion(),scale=new T.Vector3(),euler=new T.Euler()
  const matrix=new T.Matrix4()
  function boost(p,time){
    const set=pipes[p.kind]||pipes.sedan
    const [y,z,r]=set
    const body=vehicles?.userData.focusCar
    const bike=p.kind==='bike'
    const pose=bike?marineMatrices.get(p):body?.name==='Car '+p.id?body.children[0]?.matrixWorld:null
    if(pose){
      if(!bike)body.children[0].updateWorldMatrix(true,false)
      matrix.copy(pose)
      matrix.decompose(position,turn,scale)
    }else{
      turn.setFromEuler(euler.set(0,-p.yaw,0))
      position.set(p.x,floorAt(p),p.z)
      matrix.compose(position,turn,scale.setScalar(1))
    }
    for(let i=3;i<set.length;i++){
      const outlet=jets.pose
      outlet.position.set(set[i],y,z).applyMatrix4(matrix)
      const t=63*time+i*2.47
      const length=.495+.088*Math.sin(t)*Math.cos(t*.72)+Math.min(.412,Math.abs(p.speed)*.012)
      outlet.scale.set(r,r,length)
      outlet.quaternion.copy(turn)
      if(bike)outlet.rotateX(-.32)
      jets.put(t,0,0,0)
    }
    position.set(set.length===4?set[3]:0,y+.06,z+.464).applyMatrix4(matrix)
    light(position.x,position.y,position.z,bike?2.95:3.72,0x458eff,1.49+.37*Math.sin(time*47))
  }
  function draw({time,p,rain,low},cloud,marks){
    jets.mesh.count=traces.mesh.count=0
    if(p.boost&&!p.onFoot&&!p.wreck&&p.kind!=='boat')boost(p,time)
    for(let i=Math.max(0,marks.length-540);i<marks.length;i++){
      const m=marks[i]
      const pose=traces.pose
      pose.position.set(m.x,m.y-.013,m.z)
      pose.rotation.set(0,-m.angle,0)
      pose.scale.set(m.width*1.24,1,m.len*1.18)
      traces.put(clamp(2.1-(time-m.t)*.263)*(1-rain*.54),0,0,0)
    }
    let j=0
    for(const a of cloud){
      const u=a.life/a.ttl
      if(!a.fiery){
        if(j++>=(low?20:44))continue
        const size=a.size*Math.sin(u*PI)*(.91+.61*(1-u))
        vapor.add(a.x,a.y,a.z,size,size*.96,size,a.color===0xffcc87?DUST:SMOKE,a.t,0,(.12+.74*u)*(1-rain*.56))
      }else if(a.color===0x37eefa||a.color===0x8c8aff){
        // The burning gases keep the simulation's short-lived velocity trail.
        metal.streak(a.x,a.y,a.z,a.x-.008*a.dx,a.y+.011,a.z-.008*a.dz,.013*u,.09,.47,1.99,u)
      }else{
        const dt=.054*u
        metal.streak(a.x,a.y,a.z,a.x-a.dx*dt,a.y-a.dy*dt,a.z-a.dz*dt,.021*u,8.82,2.28,.27,u)
      }
    }
    traces.publish()
    jets.publish()
  }
  return draw
}
