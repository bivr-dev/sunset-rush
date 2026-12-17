import * as T from 'three'

const sheen={store:.232,diner:.251,arms:.149,wear:.278,arcade:.341,club:.389,dealer:.318,bank:.301,clinic:.279,police:.208,flat:.175,house:.146,villa:.313,shop:.223,garage:.271,range:0}

// The reflective finish belongs to the visible floor, above the slab but below markers.
export function polishedFloor(ctx,s,room){
  const amount=sheen[room.place.id]
  if(!amount)return null
  const {north,south}=room.bounds
  const width=room.place.width,height=south-north+4.7
  const material=s.own(new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{
      bounce:{value:null},projector:{value:new T.Matrix4()},strength:{value:amount},
      cuts:{value:ctx.surfaces.materials.stone.normalMap}
    },
    vertexShader:/* glsl */`
      varying vec3 p;
      varying vec4 reflected;
      uniform mat4 projector;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        p=world.xyz;
        reflected=projector*world;
        gl_Position=projectionMatrix*viewMatrix*world;
      }
`,
    fragmentShader:/* glsl */`
      varying vec3 p;
      varying vec4 reflected;
      uniform sampler2D bounce,cuts;
      uniform float strength;
      void main(){
        vec3 view=normalize(cameraPosition-p);
        float facing=clamp(abs(view.y),0.,1.);
        vec2 uv=reflected.xy/reflected.w*.5+.5;
        vec2 grain=texture2D(cuts,p.xz*.431).xy-.5;
        float edge=1.-smoothstep(.418,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
        vec3 col=textureLod(bounce,uv+grain*.035,1.493+facing*.927).rgb;
        float opacity=strength*edge*(.627+1.673*pow(1.-facing,2.));
        gl_FragColor=vec4(col,opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
`

  }))
  const plane=new T.Mesh(s.own(new T.PlaneGeometry(width,height).rotateX(-Math.PI/2)),material)
  plane.position.set(0,.018,north+height*.5)
  plane.renderOrder=-1
  plane.visible=false
  s.root.add(plane)
  const mirror=new T.PerspectiveCamera(),up=new T.Vector3(0,1,0),direction=new T.Vector3()
  const clip=new T.Plane(),vector=new T.Vector4(),opposite=new T.Vector4()
  const last=new T.Matrix4()
  let current=-1
  return (scene,camera,time,renderer)=>{
    if(ctx.settings.detail===0||camera.position.y<=.09){
      plane.visible=false
      return
    }
    if(!ctx.floorBuffer){
      current=-1
      ctx.floorBuffer=new T.WebGLRenderTarget(4,4,{
        type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
        generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
      })
    }
    const target=ctx.floorBuffer
    const {width,height}=renderer.domElement
    const scale=ctx.settings.detail>1?.477:.321
    const w=Math.ceil(width*scale),h=Math.ceil(height*scale)
    if(plane.visible&&Math.abs(current-time)<.029&&last.equals(camera.matrixWorld)&&target.width===w&&target.height===h)return
    current=time
    last.copy(camera.matrixWorld)
    target.setSize(w,h)
    mirror.position.copy(camera.position)
    mirror.position.y=.036-camera.position.y
    camera.getWorldDirection(direction).reflect(up)
    mirror.up.copy(camera.up).applyQuaternion(camera.quaternion).reflect(up)
    mirror.lookAt(direction.add(mirror.position))
    mirror.updateMatrixWorld()
    const projection=mirror.projectionMatrix.copy(camera.projectionMatrix)
    material.uniforms.projector.value.multiplyMatrices(projection,mirror.matrixWorldInverse)
    clip.set(up,-.052).applyMatrix4(mirror.matrixWorldInverse)
    vector.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant)
    const m=projection.elements
    opposite.set((Math.sign(vector.x)+m[8])/m[0],(Math.sign(vector.y)+m[9])/m[5],-1,(1+m[10])/m[14])
    plane.visible=false
    const q=opposite.dot(vector)
    if(Math.abs(q)<.0001)return
    vector.multiplyScalar(2/q)
    m[2]=vector.x;m[6]=vector.y;m[10]=vector.z+1;m[14]=vector.w
    mirror.projectionMatrixInverse.copy(projection).invert()
    const previous=renderer.getRenderTarget()
    try{
      renderer.setRenderTarget(target)
      renderer.render(scene,mirror)
    }finally{
      renderer.setRenderTarget(previous)
    }
    material.uniforms.bounce.value=target.texture
    plane.visible=true
  }
}

