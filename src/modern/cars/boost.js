import * as T from 'three'

// Concentric fast inner and diffuse outer plumes. Both sides share geometry
// buffers, uniforms and a single additive draw. Local Z is the nozzle axis.
function streams(){
  const positions=[],phases=[],indices=[]
  const sectors=18,steps=8
  for(const side of [-1,1])for(const layer of [0,1]){
    const start=positions.length/3
    for(let i=0;i<=steps;i++){
      const u=i/steps
      for(let j=0;j<=sectors;j++){
        const a=2*Math.PI*j/sectors
        positions.push(side*.708+.1*Math.cos(a),.462+.1*Math.sin(a),2.388+u)
        phases.push(a,u,layer)
        if(i*j===0)continue
        const k=start+i*(sectors+1)+j
        indices.push(k-1,k-sectors-2,k-sectors-1,k-1,k-sectors-1,k)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('flow',new T.Float32BufferAttribute(phases,3))
  g.setIndex(indices)
  return g
}

let shared
export function thermalWake(parent){
  const drive={value:new T.Vector3()}
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    side:T.DoubleSide,forceSinglePass:true,
    uniforms:{drive},
    vertexShader:`
      attribute vec3 flow;
      uniform vec3 drive;
      varying vec3 wave;
      void main(){
        float t=drive.x;
        float distance=flow.y;
        float layer=flow.z;
        float azimuth=flow.x;
        float ripple=sin(t*18.-distance*14.+azimuth*3.)+cos(t*27.-distance*7.+azimuth*4.);
        float intensity=drive.y;
        float thrust=.077+.377*intensity+.55*drive.z;
        float width=(1.-.846*pow(distance,1.24))*(.794+.23*layer+distance*.105*ripple);
        float length=thrust*(.792+.311*layer)*(1.+.117*ripple);
        vec3 p=position;
        p.xy=vec2(sign(p.x)*.708,.462)+vec2(cos(azimuth),sin(azimuth))*.094*width;
        p.y+=.13*distance*distance*length;
        p.z=2.387+distance*length;
        wave=flow;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:`
      varying vec3 wave;
      uniform vec3 drive;
      void main(){
        float u=wave.y;
        float jet=drive.y;
        float plume=.73+.18*cos(4.*wave.x-31.*u+drive.x*26.);
        plume+=.106*sin(3.*wave.x-67.*u+drive.x*42.);
        vec3 core=mix(vec3(.136,1.08,2.623),vec3(.047,.388,1.92),smoothstep(.07,.52,u));
        vec3 fringe=mix(vec3(.025,.614,1.413),vec3(.401,.01,.7),smoothstep(.129,.881,u));
        float density=(1.-smoothstep(.03,1.,u))*plume*(.088*jet+.046*drive.z);
        gl_FragColor=vec4(mix(core,fringe,wave.z),density);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  const jets=new T.Mesh(shared??=streams(),mat)
  jets.name='Comet pressure wash'
  jets.visible=false
  parent.add(jets)
  return (car,time,stage)=>{
    const boost=Number(!!car.boost)
    const energy=car.brake?0:T.MathUtils.smoothstep(car.speed,5,38)
    jets.visible=car.kind==='comet'&&stage<2&&!!(boost||energy>.04)
    if(jets.visible)drive.value.set(time,energy,boost)
  }
}
