import * as T from 'three'
import {rubberDie,shoulder,rubber} from './tyre.js'
import {chemistry,droplets,opticLayers,substrate} from './coatings.js'

const colorTable={
  comet:0xff343f,sedan:0x4883f2,taxi:0xffbe27,patrol:0xf8f5ec,
  classic:0x19cdb5,van:0xb873dc,solar:0xffa94a,
  firetruck:0xc20713,ambulance:0xfafaf7,bike:0xf31a42,boat:0x0bbdcd
}

export function enamel(car){
  if(car.kind==='patrol')return 0x192544
  const code=car.paint??colorTable[car.kind]??0xff343f
  if(code===0xff343f)return 0xe60917
  if(car.kind==='taxi'&&[0xffbe27,0xfacd2b].includes(code))return 0xffaa00
  return code
}

export function finish({full=false,glass=false,fleet=false,wheels=false}={}){
  const mat=full||glass?new T.MeshPhysicalMaterial():new T.MeshStandardMaterial()
  mat.vertexColors=true
  mat.color.setHex(0xffffff)
  mat.metalness=.64
  mat.roughness=.23
  const detailed=full||glass
  if(full||glass){
    mat.clearcoat=1
    mat.clearcoatRoughness=.058
    mat.userData.vehicleReflection=true
  }
  if(glass){
    mat.transparent=true
    mat.depthWrite=false
    mat.opacity=.64
  }
  const uniforms={
    enamelColor:{value:new T.Color()},
    signal:{value:new T.Vector4()},
    weather:{value:new T.Vector2()},
    scorch:{value:0},
    nitro:{value:0},
    motor:{value:new T.Vector3()},
    spindle:{value:0}
  }
  if(wheels)uniforms.tyreDie={value:rubberDie()}
  mat.userData.coach=uniforms
  mat.customProgramCacheKey=()=>['coach-2096',full,glass,fleet,wheels].join('-')
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    const defs=`
      ${wheels?'uniform sampler2D tyreDie; varying float sidewallSign;':''}
      varying vec3 autoCoat;
      varying vec3 bodyTint;
      varying vec4 electric;
      varying float wear;
      varying vec3 posCar;
      varying vec3 normalCar;
      uniform vec3 motor;
      uniform float spindle;
      uniform vec2 weather;
      uniform float nitro;
    `
    shader.vertexShader=defs+`
      attribute vec3 coat;
      ${fleet?'attribute vec4 carState;attribute float carWear;':`
        uniform vec3 enamelColor;
        uniform vec4 signal;
        uniform float scorch;
      `}
    `+shader.vertexShader.replace('#include <color_vertex>',`
      vColor.xyz=color;
      autoCoat=coat;
      ${wheels?'sidewallSign=sign(dot(cross(modelMatrix[0].xyz,modelMatrix[1].xyz),modelMatrix[2].xyz));':''}
      posCar=position;
      normalCar=normal;
      bodyTint=${fleet?'instanceColor':'enamelColor'};
      electric=${fleet?'carState':'signal'};
      wear=${fleet?'carWear':'scorch'};
    `)
    if(full){
      // The stream of vanes is packed into the same draw as the body.
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        if(coat.z>41.5&&coat.z<43.5&&scorch<.125){
          float side=sign(position.x);
          float ca=cos(spindle),sa=sin(spindle)*side;
          vec2 axis=vec2(.708*side,.462);
          transformed.xy=axis+mat2(ca,sa,-sa,ca)*(position.xy-axis);
        }
      `)
    }
    shader.fragmentShader=defs+(detailed?chemistry:'')+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float code=floor(autoCoat.z+.5);
      bool body=code>=1.&&code<=3.;
      if(body)diffuseColor.rgb=bodyTint*(code<1.5?1.:code<2.5?.61:.21);
      if(code==4.)diffuseColor.rgb=vec3(.018,.052,.105);
      ${detailed?substrate:''}
      ${wheels?shoulder:''}
      float dirt=clamp(wear*(.23+.58*smoothstep(0.7,1.8,-posCar.z)+.1*sin(posCar.x*23.+posCar.y*42.))+step(.99,wear)*.88,0.,.994);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.009,.008,.009),dirt);
      diffuseColor.rgb*=mix(.771,1.,smoothstep(.06,.54,posCar.y));
      ${glass?'diffuseColor.a=mix(code==17.||code==39.?.96:.61,.979,pow(1.-max(0.,dot(normalize(vViewPosition),normalize(vNormal))),3.));':''}
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      metalnessFactor=mix(autoCoat.y,.14,dirt);
      roughnessFactor=mix(clamp(autoCoat.x*(1.-weather.y*.22)${detailed?'+microBlur':''},.047,1.),.81,dirt);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      ${detailed?droplets:''}
      ${wheels?rubber:''}
    `).replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      float lamps=1.-step(.93,wear);
      float dark=weather.x;
      vec3 glow=vec3(0.);
      if(code==5.)glow=vec3(10.1,1.316,.854)*(1.+electric.x*2.);
      float rib=.77+.18*cos(posCar.x*437.)+.049*cos(posCar.y*392.);
      if(code==6.)glow=vec3(1.,.913,.73)*(.35+electric.w*(1.8+dark*3.7));
      if(code==7.)glow=vec3(1.,.003,.001)*(.26+electric.y*11.);
      if(code==8.)glow=vec3(.012,.10,1.)*(.35+electric.z*13.);
      if(code==9.)glow=vec3(1.32,.236,.011)*(.717+dark*.32)*rib;
      if(code==10.)glow=vec3(1.,.804,.639)*(.12+dark*.23);
      if(code==11.)glow=vec3(8.,.24,.04)*electric.x;
      if(code==12.)glow=vec3(.536,.0014,.0008)*rib*(1.+electric.x);
      if(code==13.)glow=vec3(.047,.59,1.)*(.3+nitro*3.);
      if(code==14.)glow=vec3(1.4,.92,.43);
      if(code==18.)glow=vec3(.008,.006,.005)*(1.-dark*.64);
      if(code==19.)glow=vec3(.114,.085,.06)*(1.-dark*.64);
      if(code==20.)glow=nitro*vec3(.34,1.86,4.9);
      ${opticLayers}
      totalEmissiveRadiance+=glow*lamps;
    `).replace('#include <lights_physical_fragment>',`
      #include <lights_physical_fragment>
      #ifdef USE_CLEARCOAT
        material.clearcoat=(body||code==4.||code==39.?.928:code==12.||code==9.||code==30.?.84:code==21.?.289:.0)*(1.-dirt);
        ${detailed?'material.clearcoatRoughness=clamp(.065+max(.0,microBlur)+.136*dirt,.044,.43);':''}
      #endif
    `).replace('#include <opaque_fragment>',`
      if(body){
        float pigment=max(.05,max(bodyTint.r,max(bodyTint.g,bodyTint.b)));
        vec3 dye=pow(max(vec3(.0001),bodyTint/pigment),vec3(.56));
        // Absorption under the tinted varnish, with white specular highlights at direct sun angles.
        float highlight=smoothstep(1.8,4.7,max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)));
        outgoingLight*=mix(mix(vec3(1.),dye,.733),vec3(.96),highlight);
        float angle=1.-abs(dot(normal,normalize(vViewPosition)));
        float base=.031+.077*dark+.089*angle*angle;
        outgoingLight+=bodyTint*base*(1.-dirt)*(code==1.?1.:code==2.?.51:.217);
        ${detailed?'outgoingLight+=flake*mix(bodyTint,vec3(1.),.24)*(.049+.084*highlight+.043*angle)*(1.-dirt);':''}
      }
      if(code==0.&&max(diffuseColor.g,diffuseColor.b)<.021)outgoingLight*=.545;
      if(code==16.)outgoingLight*=.217;
      if(code==21.)outgoingLight=outgoingLight*.61+vec3(.002,.004,.009);
      if(code==34.)outgoingLight*=.352;
      if(code==39.)outgoingLight*=.317;
      if(code==38.)outgoingLight=outgoingLight*.21+glow*lamps;
      ${detailed?'outgoingLight+=highlightBead*vec3(.477,.8,1.)*(.16+.516*weather.y)*(1.-dirt);':''}
      if(code==17.)outgoingLight*=.448;
      #include <opaque_fragment>
    `)
  }
  return mat
}

export function signals(target,car,time,occupied){
  const pulse=car.lights?((time*3.2)%1):2
  target.set(car.brake?1:0,pulse<.18||pulse>.265&&pulse<.45?1:0,pulse>=.5&&pulse<.695||pulse>.766&&pulse<.98?1:0,occupied?1:0)
  return target
}

export function haloMap(){
  const n=64
  const bytes=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const r=(2*x/n-1)**2+(2*y/n-1)**2
    const k=Math.max(0,1-r)
    bytes.set([255,255,255,Math.round(255*(Math.exp(-16*r)*.63+k**3*.37))],(y*n+x)*4)
  }
  const tex=new T.DataTexture(bytes,n,n)
  tex.magFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}

