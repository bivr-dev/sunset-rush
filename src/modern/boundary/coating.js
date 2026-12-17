import * as T from 'three'
import {rgb,standard} from '../shore/mesh.js'

// Keep marker LEDs in the same instanced geometry as their enclosure. The
// overshoot stores linear light above normal paint values, including black.
export const led=(color,watts=1)=>rgb(color).map(v=>2+v*watts)
export const cyan=0x23deff,amber=0xff6314,pearl=0xc7e4ff,scarlet=0xfd1b3c
export const nickel=0x8898b3,marine=0x21324f,basalt=0x111827

const channels=T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;',`
  mapN.xy *= normalScale;
  mapN.z=sqrt(max(.065,1.-dot(mapN.xy,mapN.xy)));
`)

// Physical UVs follow the axes of each object so the metal on a moving
// tractor does not slide with respect to the door. The same packed flake,
// joint and cavity map drives the exterior panels of the city businesses.
export function laminate({plate,grid},options={}){
  const mat=standard({normalMap:plate,normalScale:new T.Vector2(.816,.816),
    roughness:.412,metalness:.602,side:T.DoubleSide,...options})
  mat.customProgramCacheKey=()=>'Boundary / anodized panels'
  mat.onBeforeCompile=s=>{
    s.uniforms.indigo=grid
    s.vertexShader='varying vec3 diode;varying float clearance;\n'+s.vertexShader
      .replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vec3 outer=abs(normal);
        vec2 plane=outer.y>.71?position.xz:outer.x>outer.z?position.zy:position.xy;
        vNormalMapUv=plane*vec2(.273,.273);
      `)
      .replace('#include <color_vertex>',`
        #include <color_vertex>
        diode=max(color.rgb-vec3(2.),vec3(0.));
        if(color.r>=2.)vColor.rgb=vec3(.018);
        vec4 p=vec4(position,1.);
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
        #endif
        clearance=p.x-p.z;
      `)
    s.fragmentShader='uniform vec4 indigo;varying vec3 diode;varying float clearance;\n'+s.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        float cavity=texture2D(normalMap,vNormalMapUv).b;
        float oxide=smoothstep(.58,.871,cavity);
        float wet=indigo.w*(.5+cavity*.5);
        roughnessFactor=clamp(roughnessFactor+.546-cavity*.98-wet*.155+.185*oxide,.078,.815);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.522,.613,.764),.411*oxide)
          *clamp(cavity*1.769,.097,1.218)*(1.-.288*wet);
        float pulse=smoothstep(.745,.999,cos(clearance*.131-indigo.x*3.57));
        totalEmissiveRadiance+=diode*(1.22+2.15*indigo.y+.51*indigo.z+pulse*.541);
      `)
      .replace('#include <normal_fragment_maps>',channels)
  }
  return mat
}

