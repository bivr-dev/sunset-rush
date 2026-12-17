import * as T from 'three'
import {random,TAU} from '../../world.js'
import {Surface,standard,tint,attach} from './mesh.js'
import {panel,slab,bronze,copper,cream,teal,steel,gold,red,dark} from './site.js'
import {shade} from './fabric.js'
import {Fabrication} from './metal.js'

function fountain(lot){
  const {b,d,stone,root,light,timers}=lot
  const pool=new Surface(),spray=new Surface()
  const course=(batch,base,h,r0,r1,col)=>batch.tube([0,base,-14],[0,base+h,-14],r0,r1,col,r0>4?56:32,true)
  const stonework=(h,k,r0,r1,col=0xffebbf)=>course(stone,h,k,r0,r1,tint(col,1.96))
  const cast=(y,h,r0,r1,col=bronze)=>course(b,y,h,r0,r1,col)
  stonework(.155,.032,10.12,10.12,0xc3b6a7)
  cast(.187,.014,9.75,9.75,copper)
  stonework(.199,.019,9.57,9.57)
  cast(.222,.014,8.348,8.348,teal)
  stonework(.233,.014,8.22,8.22,0xc8b19a)
  stonework(.247,.14,7.73,7.557)
  stonework(.378,.459,7.5,7.186,0x9a7462)
  cast(.695,.04,7.4,7.39)
  stonework(.815,.186,7.376,7.36)
  cast(.983,.048,6.988,6.932)
  course(pool,1.026,.009,6.753,6.753,0x208a86)
  stonework(1.021,.299,3.218,2.73)
  cast(1.317,.109,2.71,2.719)
  cast(1.423,.292,2.59,2.58,0x49646b)
  stonework(1.715,.27,2.621,2.58)
  stonework(1.98,.379,2.218,1.348)
  cast(2.34,.232,1.52,1.362)
  cast(2.564,1.676,1.136,.947,0x2d766e)
  cast(4.218,.193,1.071,1.067,copper)
  stonework(4.399,.672,1.065,2.053)
  stonework(5.068,.323,2.017,2.394)
  cast(5.386,.061,2.41,2.43)
  stonework(5.436,.158,2.437,2.437)
  course(pool,5.586,.026,2.277,2.271,0x31938a)
  cast(5.602,.887,.847,.62)
  stonework(6.48,.403,.922,.938)
  cast(6.883,.237,.924,.91,copper)
  const jet=(theta,t)=>[Math.sin(theta)*(2.05+4*t),5.655+4.32*t-8.913*t*t,Math.cos(theta)*(2.05+4*t)]
  for(let j=0;j<12;j++){
    const a=j*TAU/12
    const polar=(r,y)=>[Math.sin(a)*r,y,-14+Math.cos(a)*r]
    for(let i=0;i<12;i++)spray.tube(jet(a,i/12),jet(a,(i+1)/12),.061,.071,0x9cc9c9,6)
    spray.ellipsoid(Math.sin(a)*6.036,1.081,Math.cos(a)*6.036,.372,.13,.319,0x93c8cf,8,4)
    b.tube(polar(1.131,2.566),polar(.97,4.238),.067,.051,copper,6)
    b.tube(polar(1.122,4.418),polar(2.317,5.36),.105,.061,bronze,6)
    d.ellipsoid(...polar(2.592,1.607),.161,.151,.154,0xb98345)
  }
  for(let j=0;j<76;j++){
    const a=TAU*j/76
    d.box(Math.sin(a)*7.419,.56,-14+Math.cos(a)*7.419,.554,.248,.158,j%3===1?copper:teal,a)
    if(j%3===1)light.box(Math.sin(a)*7.502,.589,-14+Math.cos(a)*7.502,.319,.064,.068,0xffbb72,a)
  }
  const orbits=[]
  for(let i=0;i<3;i++){
    const rotor=new Fabrication()
    const rad=2.85-i*.537
    rotor.arc(0,TAU,rad,.186,0,.264,i===1?'copper':'alloy',52)
    rotor.arc(0,TAU,rad-.123,.085,.011,.285,['lamp','taxi','indigo'][i],52)
    for(let j=0;j<8;j++){
      const a=TAU*j/8
      rotor.arc(a+.047,a+.551,rad+.106,.13,.139,.121,'steel',6)
      rotor.arc(a+.206,a+.473,rad+.153,.041,.204,.073,'pool',4)
    }
    const m=rotor.attach(root,lot.mat.finish,'kinetic tide '+i,false)
    m.position.set(0,10.116,-14)
    orbits.push(m)
  }
  b.tube([0,6.981,-14],[0,10.117,-14],.237,.092,'alloy',8)
  b.ellipsoid(0,10.117,-14,.922,.922,.922,'glass',22,12)
  for(let j=0;j<12;j++){
    const a=TAU*j/12
    b.tube([Math.sin(a)*.57,9.28,-14+Math.cos(a)*.57],[Math.sin(a)*.062,11.191,-14+Math.cos(a)*.062],.091,.082,j%2?'lamp':'copper',5)
  }
  b.tube([0,1.034,-14],[0,1.113,-14],6.974,6.977,'pool',56)
  const time={value:0}
  const water=standard({roughness:.155,metalness:.37,transparent:true,opacity:.882,side:T.DoubleSide})
  water.customProgramCacheKey=()=>'shore/fountain'
  water.onBeforeCompile=shader=>{
    shader.uniforms.basinT=time
    shader.vertexShader='varying vec3 basin;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n basin=position;')
    shader.fragmentShader='varying vec3 basin;\nuniform float basinT;\n'+shader.fragmentShader
      .replace('#include <normal_fragment_maps>',String.raw`
        #include <normal_fragment_maps>
        float ripple=sin(length(basin.xz+vec2(0.,14.))*22.-basinT*3.2);
        float wave=cos(dot(basin.xz,vec2(6.11,-4.17))+basinT*1.27);
        normal=normalize(normal+.099*vec3(wave,ripple,cos(ripple*3.+wave)));
      `)
  }
  pool.attach(root,water,'pond',false)
  const jets=spray.attach(root,water,'arches',false)
  jets.position.z=-14
  const drops=attach(jets,new T.InstancedMesh(new T.IcosahedronGeometry(.033),standard({vertexColors:false,color:0xd5ebf5,roughness:.149}),192),'fountain spray',false)
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage)
  drops.boundingSphere=new T.Sphere(new T.Vector3(),8)
  const m=new T.Matrix4()
  timers.push((frame,distance)=>{
    const t=frame.time
    time.value=t
    for(let i=0;i<orbits.length;i++){
      orbits[i].rotation.set(.15*Math.sin(.46*t+i),t*(i===1?-.488:.235+i*.136)+i*.715,.25*Math.sin(.65*t+i))
    }
    water.emissive.setRGB(.021,.216,.367).multiplyScalar(.27+frame.dusk)
    jets.rotation.y=.15*t
    drops.visible=distance<(frame.low?36:63)**2
    if(!drops.visible)return
    for(let i=0;i<192;i++){
      const f=(t*1.551+i*.618)%1,a=i*TAU/12,r=6.031+.49*f*Math.cos(i)
      const y=1.055+f*(1-f)*(1.11+.72*Math.sin(i*31))
      m.makeTranslation(Math.sin(a)*r+.17*f*Math.sin(i*43),y,Math.cos(a)*r)
      drops.setMatrixAt(i,m)
    }
    drops.instanceMatrix.needsUpdate=true
  })
}

function lawns(lot){
  const {mat,root,d,stone}=lot,r=random(506)
  const turf=new Surface()
  slab(turf,0,.139,0,64,64,[.66,1.02,.66],5.21)
  turf.attach(root,mat.turf,'coral garden lawn',false).receiveShadow=true
  for(const k of [-1,1]){
    slab(stone,13*k,.149,0,25,7,[2.19,1.98,1.72])
    slab(stone,24*k,.151,0,2.161,53,[2.21,1.96,1.7])
    slab(stone,0,.148,14*k,3.21,28,[2.19,1.98,1.72])
    for(const sx of [-1,1]){
      stone.box(24*k+sx*1.113,.154,0,.112,.064,53,0xc39979)
      stone.box(12*k,.154,sx*3.453,22,.054,.095,0xe3bd89)
    }
  }
  for(let j=0;j<1880;j++){
    const x=r()*62-31,z=r()*62-31
    if(Math.abs(x)<1.93||Math.abs(z)<3.7||Math.abs(Math.abs(x)-24)<1.42||x*x+(z+14)**2<107)continue
    const h=.079+r()*.22,c=r()<.46?0x687e38:0x55723b
    for(let k=0;k<6;k++){
      const a=k*2.39+z,v=Math.cos(a),u=Math.sin(a)
      const w=.033+r()*.091
      d.tri([x+v*w,.131,z+u*w],[x+v*w+u*.051,.131,z+u*w-v*.051],
        [x+v*h*1.58,.134+h*(.5+r()*.71),z+u*h*1.58],c)
    }
  }
}

export function gardens(lot){
  const {b,stone,sign,ao}=lot
  lawns(lot)
  fountain(lot)
  stone.box(11,.956,7.8,5.4,1.634,.6,[1.87,1.19,.891])
  stone.box(11,1.799,7.8,5.52,.161,.691,[2.25,1.981,1.75])
  b.box(11,.382,7.8,5.439,.161,.634,bronze)
  for(const k of [-1,1])panel(sign,0,11,1.068,7.8+k*.327,5.175,.904,k>0?0:Math.PI)
  shade(ao,11,7.83,8.13,1.686,.168)
}

function bowl(lot,x,z,accent){
  const {stone,d,b}=lot
  for(const k of [-1,1]){
    const point=(t,n)=>{
      const a=t*Math.PI*.5
      return [x+k*(4+3.5*Math.sin(a)),.218+3.288*(1-Math.cos(a)),z+n*5]
    }
    stone.grid(23,1,(u,v)=>point(u,2*v-1),[2.14,1.893,1.723])
    for(const n of [-1,1]){
      for(let i=0;i<16;i++){
        const p=point(i/16,n),q=point((i+1)/16,n)
        b.tube(p,q,.077,.077,accent,5)
        b.quad(p,q,[q[0],.14,q[2]],[p[0],.14,p[2]],i%3===0?0x545466:0x394751)
        if(i%2===1)d.tube(q,[q[0],.157,q[2]],.037,.035,steel,4)
      }
    }
    b.tube(point(1,-1),point(1,1),.091,.091,steel,9)
    b.box(x+k*7.475,1.81,z,.088,3.389,10,dark)
    for(let j=-5;j<=5;j++)d.box(x+7.55*k,1.853,z+j*.971,.091,3.327,.115,steel)
  }
  slab(stone,x,.217,z,8.003,10,[1.861,1.73,1.61])
  for(let i=-3;i<=3;i++)slab(stone,x+i*.313,.221,z,.121,10,i%2?accent:steel)
}

export function plaza(lot){
  const {stone,b,d,sign,light}=lot
  bowl(lot,-13.6,-16,0x37aea3)
  bowl(lot,10.8,17,0xcd5549)
  for(const k of [-1,1]){
    slab(stone,0,.147,4*k,64,.476,[.48,1.68,1.705])
    slab(stone,4*k,.146,0,.483,64,[2.41,.87,.598])
  }
  for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){
    const x=12*j+i*1.081
    b.box(x,.15,0,.624,.011,3,i===0?cream:red,Math.PI/6)
  }
  const x=24,z=-15
  stone.box(x,.614,z,6.4,.971,4.7,[1.423,1.334,1.214])
  light.box(x,1.113,z,5.947,.086,4.086,0x35897f)
  stone.box(x,1.244,z,5.65,.252,3.817,[1.809,1.562,1.19])
  b.box(x,1.854,z,3.663,1.005,1.318,steel)
  b.box(x,6.145,z,3.6,7.747,.419,0x403a91)
  for(const k of [-1,1]){
    const t=6.145+3.873*k,y=6.145+2.731*k
    b.tube([x,t,z-.206],[x,t,z+.209],1.798,1.797,0x403a91,28,true)
    b.tube([x-2.236,y,z+.76],[x+2.236,y,z+.76],.173,.171,steel,9)
    b.box(x,y,z+.351,.773,.841,.471,dark)
    for(const a of [-1,1]){
      b.tube([x+a*1.617,y,z+.76],[x+a*2.311,y,z+.76],.611,.612,red,24,true)
      b.tube([x+a*2.31,y,z+.76],[x+a*2.331,y,z+.76],.439,.439,cream,16,true)
      b.tube([x+a*2.331,y,z+.76],[x+a*2.375,y,z+.76],.177,.177,'coil',12,true)
      b.tube([x+a*1.908,y,z+.76],[x+a*2.042,y,z+.76],.623,.622,'pulse',24)
      b.tube([x+a*1.633,y,z+.76],[x+a*1.745,y,z+.76],.641,.628,'steel',24)
    }
  }
  b.box(x,6.118,z+.251,3.595,3.967,.094,'visor')
  for(const t of [-1,1]){
    b.box(x+t*1.683,6.118,z+.317,.095,4.006,.061,'coil')
    b.box(x+t*1.553,6.118,z+.317,.058,4.006,.061,'taxi')
  }
  for(let i=0;i<7;i++)b.box(x,4.69+i*.476,z+.318,2.91-i*.391,.241,.061,i%2?red:gold)
  b.box(x,1.773,z+1.145,9.926,1.364,.286,dark)
  panel(sign,1,x,1.795,z+1.301,9.671,1.19)
  for(const [u,v] of [[-18,22],[12,-18]]){
    stone.box(u,.476,v,6,.681,1.6,[1.45,1.39,1.28])
    b.box(u,.832,v,6.134,.147,1.719,teal)
    for(const k of [-1,1])d.tube([u-3.061,.927,v+k*.832],[u+3.061,.927,v+k*.832],.052,.052,steel,6)
  }
}
