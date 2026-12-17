import * as T from 'three'
import {TAU,clamp} from './world.js'

// Points keep tiny illuminated bulbs visible at the native low rendering resolution.
function emitters(scene,limit){
  const geo=new T.BufferGeometry()
  const positions=new T.BufferAttribute(new Float32Array(limit*3),3)
  const colors=new T.BufferAttribute(new Float32Array(limit*3),3)
  const sizes=new T.BufferAttribute(new Float32Array(limit),1)
  geo.setAttribute('position',positions)
  geo.setAttribute('tint',colors)
  geo.setAttribute('diameter',sizes)
  const mat=new T.ShaderMaterial({
    uniforms:{brightness:{value:0}},
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec3 tint;
      attribute float diameter;
      varying vec3 light;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        float s=max(-v.z,.1);
        light=tint*(1.-smoothstep(270.,390.,s));
        gl_Position=projectionMatrix*v;
        gl_Position.z-=.000002;
        gl_PointSize=clamp(diameter*493./s,5.2,125.);
      }
    `,
    fragmentShader:`
      uniform float brightness;
      varying vec3 light;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float rr=dot(p,p);
        float core=exp(-rr*140.);
        float halo=exp(-rr*24.)*.26;
        gl_FragColor=vec4(light*(core*1.63+halo)*brightness,1.);
      }
    `
  })
  const group=new T.Points(geo,mat)
  group.frustumCulled=false
  group.renderOrder=7
  scene.add(group)
  let n=0
  const c=new T.Color()
  function point(x,y,z,diameter,col,weight=1){
    if(n>=limit)return
    positions.setXYZ(n,x,y,z)
    c.set(col)
    colors.setXYZ(n,c.r*weight,c.g*weight,c.b*weight)
    sizes.setX(n++,diameter)
  }
  function finish(brightness) {
    group.visible=!!brightness
    mat.uniforms.brightness.value=brightness
    if(n){
      geo.setDrawRange(0,n)
      positions.needsUpdate=true
      colors.needsUpdate=true
      sizes.needsUpdate=true
      n=0
    }
  }
  return {point,finish,group}
}

export function cityLights(scene) {
  const pier=emitters(scene,80)
  const bulbs=emitters(scene,520)
  const moving=emitters(scene,340)
  bulbs.group.position.set(83,20,-18)
  for(let j=0;j<80;j++)for(const k of [-1,1]){
    const a=j/80*TAU
    const at=(r,size,color,w)=>bulbs.point(r*Math.cos(a),r*Math.sin(a),k*1.81,size,color,w)
    at(15.32,1.46,j%2?0xff427b:0xffdc82,.95)
    at(14.15,1.32,0x68f8ff,.68)
    if(!(j%5))for(let i=1;i<=5;i++)at(i*2.34,1.28,0xff83c6,.69)
  }
  for(const k of [-1,1]){
    bulbs.point(0,0,k*2.5,5.18,0xffde77)
    for(let j=37;j<118;j+=13)pier.point(j,3.96,k*8.97,2.7,0xffb953,1.3)
    for(let j=0;j<19;j++)pier.point(23.6,k>0?8.54:5.94,-7.4+j*.817,1.18,k>0?0xff4688:0x3de9ff,.73)
  }
  return (time,blend,camera,p,cars)=>{
    scene.userData.cityDusk=blend
    scene.userData.cityTime=time
    pier.finish(blend)
    bulbs.finish(blend*1.72)
    if(!blend){moving.finish(0);return}
    bulbs.group.rotation.z=time*.117
    const eye=camera.position
    const angle=time*.86
    moving.point(42+1.85*Math.cos(angle),25,370+1.85*Math.sin(angle),13,0xffbf67,1.8)
    for(const car of cars) {
      if(!car.active||car.wreck||car.kind==='boat'||car.id.startsWith('park-')&&car!==p)continue
      const rx=eye.x-car.x,rz=eye.z-car.z,d=Math.hypot(rx,rz)
      if(d>140||d<2.7)continue
      const dx=Math.sin(car.yaw),dz=-Math.cos(car.yaw)
      const facing=(dx*rx+dz*rz)/d
      const up=(car.height||0)+(car.rampHeight||0)
      if(car.kind==='bike'){
        if(facing>.14)moving.point(car.x+dx,up+.89,car.z+dz,1.36,0xfff4b8,clamp(facing-.1)*.58)
        if(facing<-.28)moving.point(car.x-dx*.94,up+.72,car.z-dz*.94,1.18,0xff254c,-facing*(car.brake?.43:.22))
        continue
      }
      for(const s of [-1,1]){
        const at=(forward,y,side,size,col,bright)=>moving.point(
            car.x+dx*forward-dz*side,up+y,car.z+dz*forward+dx*side,size,col,bright)
        if(facing>.14)at(2.43,.68,s*.67,1.87,0xffdfa5,clamp(facing-.12)*(car===p?.27:.63))
        if(facing<-.28)at(-2.41,.684,s*.67,1.73,0xff2648,clamp(-facing)*(car.brake?.42:.115))
        if(car.lights && Math.sin(time*17.4)*s>0)at(.06,1.81,s*.49,4,s>0?0xff1240:0x338aff,.74)
      }
    }
    moving.finish(blend)
  }
}
