import {flat} from './art.js'

// Fade the near part of a post crossing the third-person view. A fixed
// screen-space stipple keeps depth writes and matches the pixel grid.
export function postMaterial(){
  const material=flat()
  material.customProgramCacheKey=()=>'sr96-foreground'
  material.onBeforeCompile=shader=>{
    const head='varying vec3 vToLens;\n'
    shader.vertexShader=head+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nvToLens=mvPosition.xyz;')
    shader.fragmentShader=head+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      float depthToLens=-vToLens.z;
      if(depthToLens<5.6){
        float side=abs(vToLens.x)/max(depthToLens,0.01);
        float keep=smoothstep(2.4,5.6,depthToLens);
        keep=max(keep,smoothstep(.31,.63,side)*smoothstep(.32,1.2,depthToLens));
        vec2 pixel=floor(gl_FragCoord.xy);
        if(keep<.001||keep<fract(dot(pixel,vec2(.328125,.515625))))discard;
      }
    `)
  }
  return material
}
