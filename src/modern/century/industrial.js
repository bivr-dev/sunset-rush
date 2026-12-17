import * as T from 'three'
import {maps} from '../terrain.js'
import steel from './metal-base.webp'
import normals from './metal-normal.webp'
import arm from './metal-arm.webp'
import panels from './industrial.glsl'

// Local planar UVs travel with the cabins. The gantries use the same stock at
// a larger scale. Tags separate enamel, luminous inlays and passenger glass.
export async function createAlloy({camera}){
  const weather=new T.Vector4()
  const vehicle=new T.Vector4()
  const sightline=new T.Vector4()
  const aim=new T.Vector3()
  const raw=await maps(steel,normals,arm)
  const material=new T.MeshStandardMaterial({
    ...raw,vertexColors:true,normalScale:new T.Vector2(1.6,1.6),
    metalness:.54,roughness:.73,envMapIntensity:1.64
  })
  material.name='Ion rail · oxide, copper & ceramic'
  material.customProgramCacheKey=()=> 'oxide-rolling-stock-1'
  material.onBeforeCompile=program=>{
    Object.assign(program.uniforms,{
      ionClock:{value:weather},ionSubject:{value:vehicle},ionRay:{value:sightline},ionAim:{value:aim}
    })
    program.vertexShader=`
      attribute vec3 plate;
      varying vec3 ionAlloy, stockPoint, ionWorld;
    `+program.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec3 axis=abs(normal);
      vec2 oxide=axis.y>=max(axis.x,axis.z)?position.xz:
        (axis.z>=axis.x?position.xy:position.zy);
      vMapUv=vAoMapUv=vNormalMapUv=vRoughnessMapUv=oxide*.272;
      ionAlloy=plate;
      stockPoint=position;
    `).replace('#include <project_vertex>',`
      #include <project_vertex>
      vec4 foundryPoint=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        foundryPoint=instanceMatrix*foundryPoint;
      #endif
      ionWorld=(modelMatrix*foundryPoint).xyz;
    `)
    program.fragmentShader=`
      varying vec3 ionAlloy, stockPoint, ionWorld;
      uniform vec4 ionClock,ionSubject,ionRay;
      uniform vec3 ionAim;
    `+program.fragmentShader.replace('#include <map_fragment>',`
      vec3 oxide=texture2D(map,vMapUv).rgb;
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      ${panels}
    `).replace('#include <opaque_fragment>',`
      // A grazing strip of cold bounce light defines the bevels in shadow.
      float fres=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
      vec3 glowingEdge=vec3(.022,.067,.135)*fres*(.38+ionClock.y);
      outgoingLight+=glowingEdge;
      #include <opaque_fragment>
    `)
  }
  return {material,update({time,p,dusk,rain,damp}){
    weather.set(time,dusk,rain,damp)
    vehicle.set(p.x,p.z,Math.sin(p.yaw),-Math.cos(p.yaw))
    const x=camera.position.x-p.x,z=camera.position.z-p.z
    if(p.onFoot&&p.combatPose?.aim&&p.combatPose.weapon!=='fists')camera.getWorldDirection(aim)
    else aim.set(0,0,0)
    sightline.set(x,z,p.onFoot?1:0,1/Math.max(.001,x*x+z*z))
  }}
}

