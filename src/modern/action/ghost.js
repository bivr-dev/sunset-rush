import * as T from 'three'
import {clamp} from '../../world.js'

function coating(){
  return new T.ShaderMaterial({
    vertexColors:true,transparent:true,depthWrite:true,
    uniforms:{visibility:{value:1},clock:{value:0}},
    vertexShader:`
      varying vec3 N,V,W;
      attribute vec3 coat;
      varying float pigment;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        V=-eye.xyz;
        N=normalMatrix*normal;
        pigment=coat.z>.5&&coat.z<3.5?.72:sqrt(dot(color,vec3(.26,.5,.24)));
        W=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float visibility,clock;
      varying float pigment;
      varying vec3 N,V,W;
      void main(){
        vec3 n=normalize(N),v=normalize(V);
        float edge=pow(1.-max(.0,dot(n,v)),2.);
        float band=1.-smoothstep(.016,.172,abs(fract(W.y*.88-clock*.69)-.5));
        float surface=max(.0,dot(n,normalize(vec3(.372,.74,.51))));
        vec3 col=vec3(.009,.264,.293)*(.27+1.87*surface)*(.11+1.27*pigment);
        col+=vec3(.044,.719,1.026)*(1.51*edge+.52*band)*(.22+.91*pigment);
        col+=vec3(.76,.98,1.24)*pow(max(.0,dot(n,normalize(v+vec3(-.41,.81,.43)))),46.);
        float fade=clamp(.44+.31*edge+.21*band,.0,1.);
        gl_FragColor=vec4(col,fade*visibility);
        #include <colorspace_fragment>
      }`
  })
}

export function opponent(parent,vehicles){
  const material=coating()
  let model,kind,wheels,last=0,roll=0
  function load(id){
    if(model){
      model.userData.dispose()
      parent.remove(model)
    }
    kind=id
    model=vehicles.userData.createDisplayCar(kind,0x168185)
    model.name='Time trial hologram '+kind
    const boat=kind==='boat',bike=kind==='bike'
    wheels=boat?[]:bike?model.children.slice(3,5):model.children.slice(1,5)
    model.traverse(node=>{
      if(node.isMesh)node.material=material
    })
    parent.add(model)
  }
  function hide(){if(model)model.visible=false}
  function show(ghost,y,alpha,time){
    if(!vehicles?.userData.createDisplayCar)return
    if(ghost.kind!==kind)load(ghost.kind)
    const {x,z,yaw,speed}=ghost
    model.visible=true
    model.position.set(x,y,z)
    model.rotation.set(0,-yaw,0)
    material.uniforms.visibility.value=alpha
    material.uniforms.clock.value=time
    roll=(roll-speed*clamp(time-last,0,.1)/.342)%(2*Math.PI)
    last=time
    for(const wheel of wheels)wheel.rotation.x=roll
  }
  return {hide,show}
}
