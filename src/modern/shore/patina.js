import {standard} from './mesh.js'

// Reproject the same scanned stone grain over painted and cast objects.
export function weathered(map,amount=.39,config={}){
  const material=standard(config)
  material.customProgramCacheKey=()=>'shore/weathered'
  material.onBeforeCompile=shader=>{
    shader.uniforms.patina={value:map}
    shader.uniforms.aging={value:amount}
    shader.vertexShader='varying vec2 wearFlux;\n'+shader.vertexShader.replace('#include <begin_vertex>',String.raw`
      #include <begin_vertex>
      wearFlux=position.xz*vec2(.169,.237)+position.y*vec2(.121,-.173);
    `)
    shader.fragmentShader='varying vec2 wearFlux;\nuniform sampler2D patina;\nuniform float aging;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',String.raw`
        #include <color_fragment>
        vec3 wear=texture2D(patina,wearFlux).rgb;
        float oxide=clamp(dot(wear,vec3(1.33,2.28,1.18)),.39,1.52);
        diffuseColor.rgb*=mix(vec3(1.),vec3(oxide)*(.915+wear*.51),aging);
      `)
      .replace('#include <roughnessmap_fragment>',String.raw`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+(.92-oxide)*.21*aging,.09,1.);
      `)
  }
  return material
}
