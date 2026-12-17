import * as T from 'three'
import {random,clamp} from '../../world.js'
import {Foundry} from './foundry.js'

const porcelain=0xb8cae1,carbon=0x132133,cap=0x394558
const hazard=0xf08a0e,cool=0x5afaff,heated=0xff2444
const both=[-1,1]

// The inner-harbor air taxi is a swept-wing lifting body. Twin ducted fans
// are mounted on separate nacelles. Cabin, tailfin, and approach lights
// remain legible at a few dozen pixels in the distance.
function wing(){
  const g=new Foundry()
  g.tag(0,.425,.46)
  g.block(.066,0,-.447,5.487,2.182,.612,cap,.4,1.13,1.063,.182)
  g.block(.216,0,.117,6.551,2.576,.334,porcelain,.407,.84,.845,-.342)
  g.tag(0,.312,.64).block(-.219,0,.437,5.321,2.148,.143,carbon,.356)
  g.tag(3,.41).block(.067,0,.564,4.972,2.144,.744,0x72f2fe,.376,.63,.775,-.441)
  g.tag(0,.422,.315).block(-.432,0,1.296,3.47,1.716,.165,porcelain,.303,.81,.883,.023)
  g.tag(0,.697,.681).block(-.178,0,-.67,3.761,1.687,.344,carbon,.244,.93,.782)
  g.tag(1,2.977).block(.088,0,-.722,2.654,.491,.057,cool,.169)
  for(const s of both){
    g.tag(0,.609,.59).block(-.639,1.654*s,.126,2.288,3.102,.263,cap,.37)
    g.tag(0,.442,.344).block(-1.544,2.746*s,.35,1.542,1.21,.226,porcelain,.241)
    g.tag(0,.569,.621).block(-2.036,2.996*s,.36,1.24,.17,.994,hazard,.178,.361,.75,-.52,.28*s)
    g.tag(1,4.291).bar([-1.63,.488,3.122*s],[-2.38,1.367,3.363*s],.046,s>0?cool:heated,.076,6)
    for(const x of [-1.23,1.01]){
      const z=2.181*s
      g.tag(0,.559,.69).bar([x,-.278,z],[x,.491,z],.823,porcelain,.901,10)
      g.tag(0,.493,.612).bar([x,-.316,z],[x,.54,z],.784,carbon,.782,10)
      g.tag(1,4.64).bar([x,-.358,z],[x,-.286,z],.743,cool,.785,10)
      g.tag(0,.537,.266).bar([x,-.409,z],[x,-.34,z],.482,carbon,.472,8)
      g.tag(1,2.638).bar([x,-.426,z],[x,-.388,z],.263,heated,.29,7)
    }
    g.tag(1,4.18).bar([.54,.26,1.281*s],[2.519,.26,1.141*s],.062,cool,.049,7)
    g.tag(1,7.418).bar([2.47,.253,.997*s],[3.477,.261,.256*s],.098,0xfff7e1,.061,8)
    g.tag(0,.443,.629).block(-2.589,.72*s,.009,1.232,.585,.79,carbon,.184,.821,.771)
    g.tag(1,7.04).bar([-3.172,.294,.72*s],[-3.32,.297,.72*s],.242,heated,.172,8)
  }
  return g.geometry()
}

function jets(){
  const g=new Foundry()
  for(const s of both)for(let j=0;j<10;j++){
    const at=(i,l)=>{
      const a=i*Math.PI*.2,r=.204+l*.187
      return [-3.329-4.14*l,.297+Math.cos(a)*r,.72*s+Math.sin(a)*r]
    }
    g.quad(at(j,0),at(j,1),at(j+1,1),at(j+1,0),0xf64b21)
  }
  return g.geometry()
}

const smooth=v=>{const x=clamp(v);return x*x*(3-2*x)}
export function createAirlines({scene,alloy}){
  const traffic=[]
  const rng=random(5072)
  for(let i=0;i<8;i++){
    const z=(i-4)*96
    for(let j=0;j<3;j++){
      const head=i===4&&j===0
      const coordinate=head?-77.65:-690+(j*373+rng()*240)
      traffic.push({north:false,coordinate,fixed:z+(head?4.8:(j-1)*4.8),speed:head?14.6:(j===1?-1:1)*(12.4+1.39*i),
        height:head?39.4:32+9*j,phase:rng()*6.28,scale:head?1.22:.667+.416*rng()})
    }
  }
  for(let i=0;i<7;i++){
    for(let j=0;j<4;j++){
      if(i===6&&j===1)continue
      traffic.push({north:true,coordinate:-512+j*258+rng()*137,fixed:-576+96*i+((j%2)*2-1)*4,speed:j%2?17.67:-23.8,
        height:i===6?28.3:36.64+(j%2)*8.98,phase:rng()*6.28,scale:.612+rng()*.296})
    }
  }
  const fleet=new T.InstancedMesh(wing(),alloy.material,traffic.length)
  const nozzles=new T.InstancedMesh(jets(),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      varying vec2 uvJet;
      varying float range;
      void main(){
        vec4 vP=modelViewMatrix*instanceMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*vP;
        range=-vP.z;
        uvJet=uv;
      }`,
    fragmentShader:`
      varying vec2 uvJet;
      varying float range;
      void main(){
        float fall=1.-smoothstep(94.,269.,range);
        float k=1.-uvJet.x;
        gl_FragColor=vec4(mix(vec3(.98,.014,.037),vec3(4.5,.17,.085),k*k),k*k*fall*.557);
      }`
  }),traffic.length)
  fleet.name='Peregrine · harbor ferries'
  nozzles.name='Peregrine · drive jets'
  for(const m of [fleet,nozzles]){
    m.frustumCulled=false
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(m)
  }
  const frame=new T.Object3D()
  return ({p,time,low})=>{
    let count=0,closest=999**2
    for(const flight of traffic){
      const {north,fixed,speed,height,phase,scale,coordinate}=flight
      const travel=coordinate+time*speed
      // Cruise high above the road canyons. Climb out of the field of
      // view at either city limit before resetting the flight at distance.
      const width=north?1140:1190,begin=north?-570:-806
      const way=((travel-begin)%width+width)%width+begin
      const x=north?fixed:way,z=north?way:fixed
      if((x-p.x)**2+(z-p.z)**2>(low?201:334)**2)continue
      const y=height+.621*Math.sin(time*.858+phase)
      const end=north?Math.abs(z):Math.abs(x+211)
      const rise=110*smooth((end-(north?382:389))/117)
      closest=Math.min(closest,(x-p.x)**2+(z-p.z)**2+(y+rise-(p.height||0)-1.6)**2)
      frame.position.set(x,y+rise,z)
      frame.rotation.set(.071*Math.sin(time*1.39+phase),
        (north?-Math.PI/2:0)+(speed<0?Math.PI:0),.036*Math.sin(time*.991+phase),'YXZ')
      const fade=1-smooth((end-(north?502:528))/61)
      if(fade<.01)continue
      frame.scale.setScalar(scale*fade)
      frame.updateMatrix()
      fleet.setMatrixAt(count,frame.matrix)
      nozzles.setMatrixAt(count,frame.matrix)
      count++
    }
    fleet.count=nozzles.count=count
    fleet.instanceMatrix.needsUpdate=true
    nozzles.instanceMatrix.needsUpdate=true
    nozzles.visible=!low
    return Math.sqrt(closest)
  }
}
