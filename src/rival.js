import * as T from 'three'
import {modernEffects} from './modern/action/link.js'
import {surface,paint,texture,polygon} from './art.js'
import {letters,mint,ink} from './letter.js'
import {makeCar} from './cars.js'
import {distance,elevation,clamp} from './world.js'

function nameplate(name){
  const c=surface(83,31)
  paint(c,ink,2,0,79,24)
  paint(c,mint,4,2,75,20)
  letters(c,name,41,5,2,ink,{align:'center',bold:.24,slant:.08})
  polygon(c,ink,[[32,23],[50,23],[41,31]])
  polygon(c,mint,[[36,22],[47,22],[41,27]])
  const material=new T.SpriteMaterial({map:texture(c,false),transparent:true,depthWrite:false,fog:false})
  return new T.Sprite(material)
}
export function showRival(scene){
  let rig,flag
  const marks=new Map()
  const ghostInk=new T.ShaderMaterial({
    uniforms:{strength:{value:1},t:{value:0}},side:T.DoubleSide,vertexColors:true,
    vertexShader:`
      varying vec3 body;
      varying vec3 coord;
      void main(){
        body=sqrt(color);
        coord=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 body;
      varying vec3 coord;
      uniform float t,strength;
      void main(){
        float pattern=mod(gl_FragCoord.y+gl_FragCoord.x*3.,4.);
        if(pattern>=strength*2.98||strength<.07)discard;
        float light=dot(body,vec3(.37,.46,.17));
        vec3 c=mix(vec3(.018,.18,.37),vec3(.09,1.,.92),light*1.43);
        float ripple=smoothstep(.906,.97,fract(coord.y*.95-t*.63));
        c+=vec3(.08,.11,.35)*ripple;
        if(max(max(body.x,body.y),body.z)>.89)c+=vec3(.2,.44,.53);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })
  function load(kind){
    if(rig)scene.remove(rig.root)
    rig=makeCar(kind,0x27fff4)
    rig.kind=kind
    rig.root.traverse(node=>{
      if(node.isMesh)node.material=ghostInk
      if(node.isSprite)node.visible=false
    })
    rig.shadow.visible=false
    scene.add(rig.root)
  }
  return function draw(trial,p,time,clean){
    if(rig)rig.root.visible=false
    if(flag)flag.visible=false
    const ghost=trial?.ghost
    if(!ghost)return
    const gap=distance(ghost,p)
    if(gap<2.9||gap>124)return
    const modern=modernEffects(scene)
    const {x,z,yaw,height,speed}=ghost
    const alpha=clamp((gap-2.9)/3.7)*clamp((124-gap)/32)
    const y=elevation(x,z)+height
    if(modern)modern.rival(ghost,y,alpha,time)
    else{
      if(rig?.kind!==ghost.kind)load(ghost.kind)
      ghostInk.uniforms.strength.value=alpha
      ghostInk.uniforms.t.value=time
      rig.root.visible=true
      rig.root.position.set(x,y,z)
      rig.root.rotation.y=-yaw
      rig.pose(speed,0,false,time,false)
    }
    if(clean||gap>76)return
    if(!marks.has(trial.name)){
      const plate=nameplate(trial.name)
      marks.set(trial.name,plate)
      scene.add(plate)
    }
    flag=marks.get(trial.name)
    flag.visible=true
    flag.position.set(x,y+2.46,z)
    const width=clamp((gap+6)*.13,1.95,4.8)
    flag.scale.set(width,width*31/83,1)
    flag.material.opacity=alpha
  }
}
