import * as T from 'three'
import {pathX,pathY,lead} from '../century/axis.js'
import {Fabrication,plating} from './metal.js'
import {random,TAU,elevation,clamp} from '../../world.js'
import {softShadow,shade} from './fabric.js'
import {islandProps,islands} from '../../marine/chart.js'
import {breakwaterTrees} from '../breakwater.js'
import {palms as islandGrove} from '../../island/terrain.js'
import {Surface,art,painted,standard,instancePool,tint} from './mesh.js'

const tiers=4
function frondAtlas(){
  const w=1024,h=368,ctx=art(w,tiers*h)
  const r=random(121088)
  for(let v=0;v<tiers;v++){
    ctx.save()
    ctx.translate(0,h*(v+.5))
    for(const k of [-1,1]){
      const count=[84,78,75,47][v]
      for(let i=count-1;i>=0;i--){
        const u=(i+r()*.567)/count,root=45+u*912
        const torn=r()<(v===3?.32:.076)
        if(i>5&&i<count-3&&r()<(v===3?.29:.042))continue
        const full=Math.sin(u**.739*Math.PI)**.574
        const span=(5+166*full*(.861+r()*.166))*(torn?.35+.53*r():1)
        const sweep=.603+u*1.415+.048*Math.sin(13*u+v*1.72)+.092*r()
        const run=Math.min((1018-root)*(.921+.069*r()),span*sweep)
        const a=root+run*(.237+.091*r()+u*.154),b=root+run*(.619+.143*r())
        const width=(5.62+r()*3.24)*(.819+.37*full)
        const flare=.857+r()*.173
        const len=span*k,tip=root+run
        const pale=torn||r()<.097
        const golden=pale||v===3
        const green=(.681+.572*r())*(pale?.953:1)
        const red=(golden?.898:.765)*green
        // Red and green encode pigment. The blue channel stores the fold angle.
        const pigment=(lit,fold)=>'rgb('+Math.round(lit*red)+','+Math.round(lit*green)+','+fold+')'
        const line=side=>{
          ctx.moveTo(root+width*side,0)
          ctx.bezierCurveTo(a+1.32*side*width,len*.346,b+.91*side*width,len*flare,tip,len)
        }
        function blade(lo,hi,lit,fold){
          const paint=ctx.createLinearGradient(root,0,tip,len)
          paint.addColorStop(0,pigment(48*lit,fold))
          paint.addColorStop(.36,pigment(113*lit,fold))
          paint.addColorStop(.78,pigment(97*lit,fold))
          paint.addColorStop(1,pigment((golden?112:101)*lit,fold))
          ctx.fillStyle=paint
          ctx.beginPath()
          line(lo)
          ctx.bezierCurveTo(b+hi*width*.91,len*flare,a+hi*width*1.32,len*.346,root+width*hi,0)
          ctx.closePath()
          ctx.fill()
        }
        blade(0,1,.754,73)
        blade(.475,1,1.041,171)
        for(const [t,brush,power,slope] of [[.512,1.14,180,129],[.16,.61,66,92],[.792,.57,152,163]]){
          ctx.beginPath()
          line(t)
          ctx.lineWidth=brush
          ctx.strokeStyle=pigment(power,slope)
          ctx.stroke()
        }
      }
    }
    const rib=ctx.createLinearGradient(0,-8,0,8)
    rib.addColorStop(0,'#574869')
    rib.addColorStop(.393,'#eeb684')
    rib.addColorStop(.61,'#a48a7d')
    rib.addColorStop(1,'#574882')
    ctx.fillStyle=rib
    ctx.beginPath()
    ctx.moveTo(0,-8);ctx.lineTo(984,-.873);ctx.lineTo(984,.82);ctx.lineTo(0,8);ctx.closePath()
    ctx.fill()
    ctx.strokeStyle='#777947'
    for(let i=-2;i<=2;i++){
      ctx.beginPath()
      ctx.lineWidth=1.67+.23*i
      ctx.moveTo(828,0)
      ctx.quadraticCurveTo(930,7*i,1023-Math.abs(i)*6,11*i)
      ctx.stroke()
    }
    ctx.restore()
  }
  const map=painted(ctx)
  map.anisotropy=2
  return map
}

const arc=t=>[.45*t+.472*t*t+.127*t*t*t+.047*Math.sin(t*4),t*10,.079*Math.sin(t*3.32)-.306*t*t*t]
const canopy=arc(1)

// UV rows match the ten bands of old leaf scars in the bark scan.
const scars=[.037,.134,.219,.306,.394,.497,.603,.706,.819,.925]
function barkGeometry(seed,tier){
  const b=new Surface(),r=random(12300+seed)
  const start=t=>.173+.109*(1-t)**17+.086*(1-t)**4+.054*t**12
  const rows=[31,10,6][tier],sides=[15,8,6][tier]
  const rings=[]
  for(let i=0;i<=rows;i++){
    const t=(i+(i&&i!==rows?(r()-.5)*.32:0))/rows
    const a=r()*TAU,c=r()*TAU
    const push=.97+.056*r()
    const uv=tier?.037+3.1*t:Math.floor(i/10)+scars[i%10]
    const k=.88+.197*r()
    if(tier===0&&i){
      rings.push([t-.0048,push*1.054,k*1.29,uv-.017,a,c],[t-.0017,push*.981,k*.51,uv-.004,a,c])
    }
    rings.push([t,push,k,uv,a,c])
  }
  b.grid(sides,rings.length-1,(u,v,i,j)=>{
    const [t,k,,,a,c]=rings[j],p=arc(t)
    const q=-u*TAU
    const foot=(1-t)**43
    const swell=foot*(.04*Math.cos(q*5+t*13)+.042*Math.sin(q*7))
    const d=(1+.025*Math.sin(q*3+t*12)+.022*Math.cos(q*4+a)+swell)*start(t)*k
    const lift=.021*Math.cos(q+a)+.011*Math.sin(q*3+c)+.005*Math.cos(q*6+a)
    const y=p[1]+lift*Math.min(1,t*22)
    return [p[0]+Math.cos(q)*d,y,p[2]+Math.sin(q)*d]
  },(u,v,i,j)=>{
    const [t,,ao,,a]=rings[j]
    const patch=.967+.181*Math.sin(6*TAU*u+a)
    return tint(0xaf9688,ao*patch*(.36+.64*Math.min(1,t*12))*(1-.58*t**15))
  },(u,v,i,j)=>{
    const h=rings[j][3]
    return [u+.632+.146*Math.sin(h*2.737)+.025*Math.cos(h*5.771),h]
  })

  b.tube(arc(.923),canopy,.165,.311,0x664227,8,true)
  if(tier<2){
    for(let j=0;j<(tier===0?21:9);j++){
      const a=j*2.399,dx=Math.cos(a),dz=Math.sin(a),root=arc(.933+.063*r())
      const tip=[root[0]+.42*dx,root[1]+r()*.22-.09,root[2]+.42*dz]
      b.tube(root,tip,.11,.035,0x775638,4)
      if(tier===0&&j%3===0)b.ellipsoid(tip[0],tip[1]-.16,tip[2],.113,.15,.118,0x96842f,5,4)
    }
    // Desiccated sheaths wrap around the crownshaft before splitting into ribbons.
    for(let j=0;j<(tier?7:18);j++){
      const a=j*2.399
      const drop=.22+.89*r()
      const reach=.271+.163*r()
      const pole=arc(.986-.081*r())
      const bend=(r()-.5)*.686
      const col=tint(0x986745,.38+r()*.656)
      b.grid(tier?2:3,3,(u,v)=>{
        const q=a+bend*v+(u-.5)*(.658-.483*v)
        const spread=.14+(reach-.14)*Math.sin(v*2.31)+.09*v
        const d=spread-.174*(.5-u)**2
        return [pole[0]+Math.cos(q)*d-.23*drop*v*v,
          pole[1]-drop*v*v+(u-.5)*.061,pole[2]+Math.sin(q)*d]
      },(u,v)=>col.map(c=>c*(.56+.36*v+.51*u)),(u,v)=>[.42+.169*u,.516+.44*v])
    }
    if(tier===0){
      for(let j=0;j<39;j++){
        const a=j*2.399+r()*.11,reach=.385+.072*r()
        const s=.11+r()*.154,bend=.253*(r()-.5)
        const col=tint(0x95765a,.41+.644*r())
        const size=.017+r()*.021
        b.grid(4,3,(u,v)=>{
          const q=u*TAU,h=v*v
          const turn=a+bend*Math.sin(v*3.7)+bend*h
          const w=size*(1-.53*v)
          const d=.238+(reach-.238)*Math.sin(v*1.578)+Math.cos(q)*w
          return [Math.cos(turn)*d-Math.sin(turn)*Math.sin(q)*w,
            s*(1-v)-.015*h,Math.sin(turn)*d+Math.cos(turn)*Math.sin(q)*w]
        },col,(u,v)=>[u*.18+.1,v*.121])
      }
    }
  }
  return b.geo()
}

function leavesGeometry(seed,tier){
  const b=new Surface(),r=random(5519+seed)
  const low=tier===2
  const phase=r()*TAU
  const curves=[
    [1.27,.68,3.98,.117,4.54,-2.39],
    [1.32,1.86,3.77,2.56,4.317,-.41],
    [.823,2.873,3.581,4.817,4.653,1.687],
    [.338,.021,.652,-.993,.271,-1.514],
    [.054,3.192,1.548,4.859,3.982,3.044]
  ]
  // A few asymmetric bends break up the repeating spiral when seen in silhouette.
  const spanScale={11:.824,16:.818,19:.904,24:.937}
  const dip={1:1.484,3:-.541,4:1.242,7:1.276,15:1.504,18:.166,19:-.717}
  const angles={3:-.095,6:.161,18:.228,21:.513}
  const liftTip={13:-1.028,15:1.417}
  const roll={3:.283,6:.21,15:.741,19:-.84,24:.197}
  for(let j=0;j<30;j++){
    const d=j<8?0:j<17?1:j<25?(j===18||j===23||j===24?4:2):3
    const variant=d===3?3:(j+seed)%3
    const a=phase+j*2.39996+(r()-.5)*.27+(angles[j]||0)
    const dx=Math.cos(a),dz=Math.sin(a)
    const [x1,y1,x2,y2,x3,y3]=j===21?[.534,2.541,2.713,3.863,3.757,1.511]:curves[d]
    const length=(.923+.221*r())*(spanScale[j]||1)
    const lift=.781+.245*r()
    const fall=(r()-.48)*1.22+(dip[j]||0)
    const lean=(r()-.5)*1.184+(roll[j]||0),sweep=(r()-.5)*1.535
    const width=(d===3?.198:d===4?.664:.768)*(.932+r()*.348)
    const down=.452+.47*r()
    const origin=[-.051,.04,.21,-.426,.198][d]
    const value=[.195,.221,.309,.231,.335][d]*(.73+r()*.35)
    if((low&&(j%3===1||d===3))||j===25||j===27)continue
    const rows=low?2:tier===1&&(d===0||d===3||j%3===0)?2:4
    const cols=low?3:tier?(d===0||d===3?6:8):11
    b.grid(cols,rows,(u,v)=>{
      const f=v*2-1,t=1-u,p=3*t*t*u,q=3*t*u*u,s=u*u*u
      const travel=length*(p*x1+q*x2+s*x3)
      const height=lift*(p*y1+q*y2+s*(y3+fall))+u*(liftTip[j]||0)
      const tx=t*t*x1+2*u*t*(x2-x1)+u*u*(x3-x2)
      const ty=t*t*y1+2*u*t*(y2-y1)+u*u*(y3+fall-y2)
      const inv=1/Math.max(.001,Math.hypot(tx,ty))
      const across=width*f
      const side=sweep*u*u+across
      const draw=Math.min(1,.1+u*3)*(1-.273*u**4)
      const bow=Math.abs(f)**1.57*down*draw*(.963+.22*Math.sin(u*7+a))
      const twist=across*(lean+Math.sin(a*6+u*3)*.52)
      const dy=(twist-bow)*(.48+.52*tx*inv)
      const reach=travel+(.82*bow-.369*twist)*ty*inv
      return [canopy[0]+reach*dx-side*dz,canopy[1]+origin+height+dy,canopy[2]+reach*dz+side*dx]
    },(u,v)=>tint(d===3?0xe38c45:d===0?0xdcbe91:0xfff7ce,value*(.55+.45*Math.min(u*3,1))*(.85+.15*Math.cos(v*10+a))),
    (u,v)=>[u,1-(variant+.008+.984*v)/tiers])
  }
  return b.geo()
}

function windMaterial(material,wind,bend,shadow=false,route){
  material.customProgramCacheKey=()=>['2096-well',bend,shadow].join('-')
  material.onBeforeCompile=shader=>{
    shader.uniforms.branchWind=wind
    shader.vertexShader='uniform vec3 branchWind;\n'+shader.vertexShader
    if(bend)shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',palmWind)
    if(shadow)return
    shader.uniforms.tidalLine=route
    const light='uniform vec2 tidalLine;varying vec3 vCityLight;\n'
    shader.vertexShader=light+shader.vertexShader.replace('#include <color_vertex>',String.raw`
      #include <color_vertex>
      vec2 base=instanceMatrix[3].xz;
      float car=abs(mod(base.y-tidalLine.x+120.,240.)-120.);
      float coast=step(4.,base.x)*step(base.x,24.);
      float subway=coast*(1.-smoothstep(5.,23.,car));
      float shops=step(-16.,base.x)*step(base.x,-7.);
      vCityLight=(vec3(.017,.316,.494)*(.339*coast+subway)+vec3(.634,.063,.311)*shops)*(.26+.84*tidalLine.y);
    `)
    shader.fragmentShader=light+'uniform vec3 branchWind;\n'+shader.fragmentShader
    shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',sightline)
    if(!bend){
      shader.vertexShader='varying vec3 vWell;\n'+shader.vertexShader.replace('#include <begin_vertex>',String.raw`
        #include <begin_vertex>
        float fixture=step(abs(instanceMatrix[3].x),17.999);
        vWell=vec3(position.y,atan(position.z+.001,position.x+.001),fixture);
      `)
      shader.fragmentShader='varying vec3 vWell;\n'+shader.fragmentShader
        .replace('#include <map_fragment>',trunkWeather)
        .replace('#include <opaque_fragment>',uplight)
    }
    else{
      // A distant frond can cover a single MSAA sample without covering the
      // pixel centre. Interpolate its pigments at a covered point to avoid
      // negative extrapolated channels in the transmitted-light square root.
      for(const stage of ['vertex','fragment']){
        const key='color_pars_'+stage,program=stage+'Shader'
        const centroid=T.ShaderChunk[key].replaceAll('varying ','centroid varying ')
        shader[program]=shader[program].replace('#include <'+key+'>',centroid)
      }
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.b=diffuseColor.g*.193;')
        .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=clamp(diffuseColor.rgb,vec3(0.),vec3(1.));')
        .replace('#include <alphatest_fragment>',leafletCutout)
        .replace('#include <normal_fragment_maps>',leafletNormal)
        .replace('#include <opaque_fragment>',backlight)
    }
  }
  return material
}

const trunkWeather=String.raw`
  #include <map_fragment>
  vec3 extra=texture2D(map,vMapUv*vec2(2.31,2.47)+vec2(.426,.229)).rgb;
  diffuseColor.rgb*=clamp(.18+extra*2.733,.295,2.24);
`

const uplight=String.raw`
  if(vWell.z>.5){
    float cone=.476+.522*pow(.5+.5*cos(vWell.y*3.+vWell.x*.387),2.);
    float wash=exp(-vWell.x*.853)*smoothstep(.096,.396,vWell.x);
    float groove=.38+.68*abs(dot(normal,normalize(vec3(.073,.969,.231))));
    float halo=(.347+.653*cone)*wash*groove;
    vec3 pigment=sqrt(max(diffuseColor.rgb,vec3(.002)));
    outgoingLight+=vec3(.038,1.69,2.59)*pigment*halo;
    vec3 V=normalize(vViewPosition);
    float rim=pow(1.-min(1.,abs(dot(normal,V))),2.);
    outgoingLight+=vCityLight*pigment*(.18+rim*.64);
  }
  #include <opaque_fragment>
`

const palmWind=String.raw`
  float branchPhase=branchWind.x*.88+dot(instanceMatrix[3].xz, vec2(.27,.63));
  float gust = sin(branchPhase+.68*position.z)+.47*sin(branchPhase*1.37+position.y*.44);
  float edge=abs(fract(4.*uv.y)-.5);
  float sway=uv.x*uv.x*(.68+.48*edge)*branchWind.y;
  transformed.y+=edge*branchWind.y*.104*sin(3.34*branchPhase+position.z*3.36+position.x*.97);
  transformed.xyz+=sway*vec3(.193*gust,.119*sin(branchPhase*1.71+position.x+position.z)*gust,.055*gust);
  #include <project_vertex>
`
const sightline=String.raw`
  #include <clipping_planes_fragment>
  if(vViewPosition.z<branchWind.z&&branchWind.z>1.){
    float edge=abs(vViewPosition.x)/max(.001,vViewPosition.z);
    float keep=max(smoothstep(branchWind.z-.82,branchWind.z,vViewPosition.z),smoothstep(.14,.34,edge)*smoothstep(.26,.87,vViewPosition.z));
    if(keep<.0001||fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>keep)discard;
  }
`
const leafletCutout=String.raw`
  float limit=mix(.458,.344,smoothstep(9.,42.,vViewPosition.z));
  float fringe=clamp(fwidth(diffuseColor.a),.128,.359)*.653;
  diffuseColor.a=smoothstep(limit-fringe,limit+fringe,diffuseColor.a);
  if(diffuseColor.a<.012)discard;
`

const leafletNormal=String.raw`
  #include <normal_fragment_maps>
  vec3 ribU=dFdx(vViewPosition)*dFdy(vMapUv.y)-dFdy(vViewPosition)*dFdx(vMapUv.y);
  float ridge=sampledDiffuseColor.b-.215;
  float rolloff=1.-smoothstep(13.,58.,vViewPosition.z);
  normal=normalize(normal+ribU*inversesqrt(max(dot(ribU,ribU),1.e-13))*ridge*rolloff*1.328);
`

const backlight=String.raw`
  #if NUM_DIR_LIGHTS > 0
    vec3 L=directionalLights[0].direction;
    float sunward=max(0.,dot(-normalize(vViewPosition),L));
    float openness=.194+.806*abs(dot(normal,L));
    float margin=abs(.5-fract(vMapUv.y*4.));
    float tissue=openness*(.009+.217*pow(sunward,16.));
    outgoingLight+=tissue*directionalLights[0].color*sqrt(diffuseColor.rgb)*vec3(1.01,.812,.375)*(.107+7.84*margin*margin);
  #endif
  vec3 V=normalize(vViewPosition);
  float face=.193+.684*max(0.,inverseTransformDirection(normal,viewMatrix).y);
  float dewdrop=pow(1.-min(1.,abs(dot(normal,V))),3.);
  float dry=.61+.31*branchWind.y;
  outgoingLight+=vCityLight*(sqrt(diffuseColor.rgb)*face+vec3(dewdrop*.213*dry));
  #include <opaque_fragment>
`

function grating(fine){
  const b=new Fabrication(),sections=fine?24:12
  const point=(a,r,y)=>[r*Math.cos(a),y,-r*Math.sin(a)]
  const ring=(r1,y1,r2,y2,color)=>b.grid(sections,1,(u,v)=>point(u*TAU,v?r2:r1,v?y2:y1),color)
  ring(.749,.006,.683,.069,'alloy')
  ring(.683,.069,.366,.07,'composite')
  ring(.49,.068,.491,.147,'rubber')
  ring(.489,.149,.456,.214,'coil')
  ring(.456,.214,.39,.213,'steel')
  ring(.39,.213,.343,.079,'rubber')
  if(!fine)return b.geo()
  ring(.678,.07,.665,.078,'copper')
  ring(.667,.078,.5,.078,'rubber')
  ring(.533,.082,.517,.097,'petrol')
  ring(.463,.199,.449,.225,'lamp')
  for(let j=0;j<24;j++){
    const a=j*TAU/24
    b.grid(1,1,(u,v)=>point(a+.141*u,v?.54:.657,.081),j%3?'steel':'alloy')
    if(j%6===0){
      b.box(...point(a,.462,.169),.16,.213,.093,'alloy',a)
      b.box(...point(a,.462,.272),.11,.033,.066,'rubber',a)
      b.box(...point(a,.449,.292),.061,.012,.043,'taxi',a)
      b.box(...point(a,.542,.166),.009,.064,.065,'anode',a)
    }else if(j%3===0){
      b.tube(point(a,.564,.082),point(a,.564,.156),.074,.059,'steel',6)
      b.tube(point(a,.564,.156),point(a,.564,.163),.052,.039,'lamp',6,true)
    }
  }
  return b.geo()
}

export function palms(root,solids,texture,normalMap){
  const wind={value:new T.Vector3(0,1,0)},route={value:new T.Vector2()}
  const bark=windMaterial(standard({map:texture,normalMap,normalScale:new T.Vector2(1.25,1.25),roughness:.83}),wind,false,false,route)
  const atlas=frondAtlas()
  const leaves=windMaterial(standard({map:atlas,alphaTest:.271,alphaToCoverage:true,side:T.DoubleSide,roughness:.755,metalness:0}),wind,true,false,route)
  leaves.shadowSide=T.DoubleSide
  const depth=windMaterial(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:atlas,side:T.DoubleSide,alphaTest:.312}),wind,true,true)
  const r=random(21913),trees=[],m=new T.Object3D()
  const grove=solids.filter(s=>s.thin&&s.w===.38&&s.d===.38)
  const filler=random(67892)
  for(let i=-22;i<=22;i++){
    const z=17*i+filler()*3,x=18.93+filler()*1.13
    if(!i||i===3||i===4||Math.abs(z-195)<5||Math.abs(z-249)<8||grove.some(p=>Math.abs(p.z-z)<6&&Math.abs(p.x-x)<6))continue
    grove.push({x,z,h:6.55+filler()*4.3})
  }
  const cays=islands.map(isle=>({isle,visible:false}))
  for(const water of cays){
    const {isle}=water
    for(const f of isle.studio?islandGrove:islandProps){
      if(!isle.studio&&(!f.palm||Math.hypot(f.x-isle.x,f.z-isle.z)>isle.r))continue
      grove.push({x:f.x,z:f.z,h:4.68+filler()*2.49,water})
    }
  }
  for(const {x,y,z,h} of breakwaterTrees)grove.push({x,y,z,h:h/1.097,bank:true})
  for(const s of grove){
    const {x,z,h}=s
    m.position.set(x,(s.y??(s.water?.234:elevation(x,z)))-.007,z)
    let height=.1*h
    if(x===-12.2&&z>110&&z<115)height=1.029
    if(x===-12.2&&z>80&&z<85)height=.816
    // Keep an unobstructed envelope for the elevated carriage and its supports.
    const rail=pathX(z),railDeck=pathY(z)
    const cropped=x>4&&x<18&&x-rail<7.88
    if(cropped)height=Math.min(height,(railDeck-2.35)/16.12)
    if(x===12.25&&z===78)height=.598
    if(x>20&&x<27&&z>34&&z<38)height*=1.24
    m.rotation.y=x>10&&x<16&&z>60&&z<100?.149:r()*TAU
    if(s.yaw!==undefined)m.rotation.y=s.yaw
    if(cropped)m.rotation.y=-.71+.33*Math.sin(z*.093)
    if(x===-12.2&&z>110&&z<115)m.rotation.y=4.687
    if(x===-12.2&&z>80&&z<85)m.rotation.y=.461
    const breadth=(s.water?.591:.78)+height*.28
    const rise=height*1.097
    m.scale.set(breadth,rise,breadth)
    m.updateMatrix()
    const matrix=m.matrix.clone()
    // Scale the crown about its attachment point, independent of trunk length.
    const crown={id:trees.length,matrix}
    if(rise>1.361){
      const tip=new T.Vector3(...canopy).applyMatrix4(matrix)
      m.scale.set(breadth,1.361,breadth)
      m.updateMatrix()
      tip.sub(new T.Vector3(...canopy).applyMatrix4(m.matrix))
      crown.matrix=m.matrix.clone().setPosition(tip.add(m.position))
    }

    m.rotation.y=0;m.scale.setScalar(1);m.updateMatrix()
    const grate=!s.bank&&Math.abs(x)<18?{id:trees.length,matrix:m.matrix.clone()}:null
    m.position.y+=.013;m.updateMatrix()
    const contact={id:trees.length,matrix:m.matrix.clone()}
    const tree={x,z,id:trees.length,matrix,grate,contact,crown,water:s.water,bank:s.bank}
    trees.push(tree)
  }
  const base=new Surface()
  shade(base,0,0,2.34,2.34)
  shade(base,0,0,1.109,1.11)
  const shadow=instancePool(root,base.geo(),softShadow(),'palm contact',trees.length,false)
  const metal=plating()
  const plate=instancePool(root,grating(true),metal,'tree wells',trees.length,false)
  const distant=instancePool(root,grating(false),metal,'tree wells outside',trees.length,false)
  plate.mesh.receiveShadow=true
  const levels=[0,1,2].map(tier=>{
    const wood=barkGeometry(217,tier)
    const trunk=instancePool(root,wood,bark,'trunks '+tier,trees.length,tier<2)
    const branch=instancePool(root,leavesGeometry(44,tier),leaves,'coconuts '+tier,trees.length,tier<2)
    branch.mesh.customDepthMaterial=depth
    return {list:[],caps:[],branch,trunk}
  })
  const grates=[],markers=[],ambient=[]
  return (camera,frame)=>{
    const {time,low,rain,p}=frame
    metal.userData.weather(frame)
    route.value.set(lead(time,0),frame.dusk)
    const {x,z}=camera.position
    wind.value.set(time,1+clamp(rain||0)*1.7,Math.max(1.09,Math.min(6.53,Math.hypot(p.x-x,p.z-z)-.67)))
    for(const level of levels)level.list.length=level.caps.length=0
    grates.length=0;ambient.length=0;markers.length=0
    const near=low?13:21,mid=low?49:82,far=low?220:394
    const e=camera.matrixWorld.elements
    const tan=camera.aspect*Math.tan(camera.fov*Math.PI/360)+.09
    for(const water of cays){
      const {isle}=water
      water.visible=(p.x-isle.x)**2+(p.z-isle.z)**2<(isle.studio?269:196)**2
    }
    for(const tree of trees){
      if(tree.water&&!tree.water.visible)continue
      if(tree.bank&&(p.x<=-385||(tree.z<0?p.z>=63:p.z<=-63)))continue
      const d=(x-tree.x)**2+(z-tree.z)**2
      if(d>=far*far)continue
      const front=-(tree.x-x)*e[8]-(tree.z-z)*e[10]
      if(d>mid*mid){
        if(front< -20||Math.abs((tree.x-x)*e[0]+(tree.z-z)*e[2])>(front+20)*tan+13)continue
      }
      const detail=!tree.bank&&d<near*near&&front> -5
      const level=levels[detail?0:d<mid*mid?1:2]
      level.list.push(tree)
      level.caps.push(tree.crown)
      if(tree.grate&&d<mid*mid&&front> -5)(detail?grates:markers).push(tree.grate)
      if(!tree.bank&&d<mid*mid)ambient.push(tree.contact)
    }
    for(const {list,caps,trunk,branch} of levels){
      trunk.set(list)
      branch.set(caps)
    }
    plate.set(grates)
    distant.set(markers)
    shadow.set(ambient)
  }
}
