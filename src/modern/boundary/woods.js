import * as T from 'three'
import {Surface,art,painted,standard,tint} from '../shore/mesh.js'
import {random,TAU} from '../../world.js'
import {along,edges,clearView} from './sites.js'
import {outsidePlant} from './cooling.js'
import {elevation} from './land.js'

// Press one CC0 pine sprig into a complete bough. The bough curves in 3D
// around each trunk. Its leading edge catches the sun through the needles.
function bough(image){
  const c=art(448,512),r=random(83213)
  function tip(x,y,angle,h){
    c.save();c.translate(x,y);c.rotate(angle)
    c.drawImage(image,6,5,185,340,-h*.251,-h,h*.502,h*1.019)
    c.restore()
  }
  function stem(x,y,x2,y2,thickness){
    c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2)
    c.strokeStyle='#443323';c.lineWidth=thickness;c.stroke()
  }
  stem(224,515,222,41,5)
  for(let j=0;j<10;j++){
    const t=j/10
    for(const s of [-1,1]){
      const x1=224,y1=483-395*t+r()*7
      const w=(112+85*Math.sin((t+.04)*3.4))*(1-.78*t*t)
      const x2=x1+s*w*(.81+.19*r()),y2=y1-77+22*r()
      stem(x1,y1,x2,y2,2.3)
      for(let i=0;i<7;i++){
        const k=i/6
        tip(x1*(1-k)+x2*k,y1*(1-k)+y2*k,s*(.21+1.5*r()),47+r()*47-19*t)
      }
    }
    tip(224,486-395*t,r()-.5,97)
  }
  return painted(c)
}

function needles(detail){
  const r=random(9381),b=new Surface()
  const tiers=detail===2?[7,7,6,7,6,5,5,5,4]:detail===1?[6,5,5,4,3]:[4,4,3]
  for(let i=0;i<tiers.length;i++){
    const t=i/(tiers.length-1),y=.198+.571*t
    const width=(.217+.054*Math.sin(1.19*Math.PI*t))*(1-.47*t)
    const phase=i*2.382
    const n=tiers[i]
    for(let j=0;j<n;j++){
      const a=phase+(j+r()*.27)*TAU/n,c=Math.cos(a),s=Math.sin(a)
      const size=width*(.74+.41*r()),span=(detail===2?1.17:detail===1?1.36:1.55)*size
      const lift=.068+.137*t+r()*.055
      const sag=(.061+r()*.063)*(1-t)
      const base=y+.081*(r()-.5),twist=r()-.5
      const k=b.ix.length
      b.grid(detail===2?2:1,detail===2?2:1,(u,v)=>{
        const dx=(u-.5)*span*(.78+.28*v)
        const dz=size*v
        const h=base+v*lift-4*sag*v*(1-v)-Math.abs(u-.5)*.113+dx*twist
        return [c*dx+s*dz+.065*h*h,h,c*dz-s*dx]
      },(u,v)=>tint(0xe1ffce,(.61+v*.85+t*.48)*(.86+.25*r())))
      // Aim the branch normals upward. The reverse side is thin leaf tissue.
      for(let n=k;n<b.ix.length;n+=3)[b.ix[n+1],b.ix[n+2]]=[b.ix[n+2],b.ix[n+1]]
    }
  }
  return b
}
function trunks(high){
  const b=new Surface(),r=random(51004)
  b.grid(high?8:5,high?5:2,(u,v)=>{
    const a=u*TAU,h=v*.991-.051
    const radius=.0012+.021*(1-v)**1.41
    return [Math.cos(a)*radius+.065*h*h,h,-Math.sin(a)*radius]
  },(u,v)=>tint(0xaf9987,.58+.59*v),(u,v)=>[u,3.8*v])
  if(high){
    for(let i=0;i<14;i++){
      const h=.177+i*.043,a=i*2.07
      const d=.091*(1-h*.45)
      b.tube([.065*h*h,h,0],[.065*h*h+Math.sin(a)*d,h+r()*.061-.03,Math.cos(a)*d],.0054,.0016,0x857161,4)
    }
  }
  return b
}

function branchMaterial(map){
  const m=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.23,side:T.DoubleSide,emissiveMap:map,emissive:0x407ca5})
  const wind={value:new T.Vector2()}
  m.customProgramCacheKey=()=>'Boundary / coastal pines'
  m.onBeforeCompile=s=>{
    s.uniforms.windAndRain=wind
    s.vertexShader='uniform vec2 windAndRain; varying float edgeFade;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 spot=(instanceMatrix*vec4(transformed,1.)).xyz;
        float shift=dot(spot.xz,vec2(.311,.187));
        float gust=sin(shift+windAndRain.x*1.29)+.38*sin(shift*2.71+windAndRain.x*2.58);
        transformed.x+=gust*(.007+.012*windAndRain.y)*position.y*position.y;
        edgeFade=smoothstep(.55,3.45,distance(cameraPosition,spot));
      `)
    s.fragmentShader='varying float edgeFade;\n'+s.fragmentShader
      .replace('#include <alphatest_fragment>',`
        diffuseColor.a*=edgeFade;
        #include <alphatest_fragment>
      `)
      .replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        vec3 zenith=vec3(viewMatrix[1]);
        normal=normalize(mix(normal,zenith,.63));
      `)
  }
  return {m,update:({time,rain,dusk})=>{
    wind.value.set(time,rain)
    m.emissiveIntensity=.326-.182*dusk
  }}
}

function grove(){
  const r=random(77021),trees=[]
  function plant(edge,u,v,h,squat=1){
    const {x,z}=along(edge,u,v)
    if(x>-36||x>-94&&z>414&&z<483||z<-410&&x<-578)return
    const y=elevation(x,z)-Math.min(.37,h*.117)
    const spread=h*squat
    const color=new T.Color().setRGB(.78+.57*r(),.88+.59*r(),.85+.28*r())
    trees.push({x,z,y,w:spread,h,d:spread,a:r()*TAU,color})
  }
  for(const e of edges){
    const north=e.a>1
    for(let u=4;u<e.length-4;u+=1.64+3.68*r()){
      const group=.5+.5*Math.cos(u*.163)
      const v=3.13+3*r(),h=(1.3+2.35*r())*(.68+.47*group)
      plant(e,u,v,h,1.12+.55*r())
      if(r()<.72)plant(e,u+1.75,v-.74,h*(.37+r()*.41),1.64)
    }
    for(let u=1;u<e.length;u+=2.12+5.73*r()){
      const h=(north?7.2:5.3)+8.88*r()+2.4*Math.sin(u*.068)
      plant(e,u,north?11+18*r():23+10*r(),h,.74+.73*r())
      if(r()<.51)plant(e,u+2.6,north?8+13*r():23+7*r(),h*.64,1.34)
    }
    for(let u=-22;u<e.length+4;u+=4.65+6.8*r()){
      plant(e,u,32+r()*22,5+10*r(),.93+.54*r())
    }
  }
  for(let i=0;i<66;i++){
    const x=-596-r()*60,z=408+r()*63
    const y=elevation(x,z)-.55,h=4+r()*11
    trees.push({x,z,y,w:h,h,d:h,a:r()*TAU,color:new T.Color(0xcde5bc)})
  }
  for(let i=0;i<45;i++){
    const x=-612+r()*32,z=-425-r()*28,h=6.3+r()*8.5
    trees.push({x,z,y:elevation(x,z)-.48,w:h,h,d:h,a:r()*TAU,color:new T.Color(0xbec9ab)})
  }
  return trees.filter(outsidePlant)
}
export function pines({add,maps}){
  const forest=grove()
  const bark=standard({map:maps.bark,roughness:.94})
  const branch=branchMaterial(bough(maps.pine.image))
  const dense=forest.filter(p=>p.h<5),trees=forest.filter(p=>p.h>=5)
  add('Pine bark',trunks(true),bark,forest,35,{lowMax:18})
  add('Pine trunks',trunks(false),bark,forest,174,{min:35,lowMin:18,lowMax:113,cast:false})
  add('Pine needles',needles(2),branch.m,forest,39,{lowMax:19})
  add('Pine stands',needles(1),branch.m,forest,78,{min:39,lowMin:19,lowMax:48,cast:false})
  const coarse=needles(0).geo()
  add('Windbreak',coarse,branch.m,trees,190,{min:78,lowMin:48,lowMax:123,cast:false})
  add('Hedge',coarse,branch.m,dense,107,{min:78,lowMin:48,lowMax:79,cast:false})
  clearView(bark,branch.m)
  return branch.update
}
