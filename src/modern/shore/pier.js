import * as T from 'three'
import {random} from '../../world.js'
import {promenade,wheel} from '../../marine/chart.js'
import {Surface,standard,tint} from './mesh.js'
import {bulbs} from './bulbs.js'
import {starWheel} from './wheel.js'
import {stalls,marquee,wallArt} from './midway.js'
import {Fabrication,plating} from './metal.js'

const ivory='ceramic',steel='steel',oak='composite',dark='rubber',red='rose'
const cool=0x50ebff,gold=0xffa45d

function boards(){
  const b=new Surface(),r=random(997818)
  for(const [x0,x1,z0,z1] of [[18,118,-11,11],[58,108,-27.5,-11]]){
    const y=.128
    for(let x=x0;x<x1;x+=1.52){
      const end=Math.min(x1,x+1.52)
      const u=r()-.5,col=tint(Math.abs(x%6.08)<1.41?0x6998bc:0x8fb6d5,.85+.33*r())
      b.quad([x,y,z0],[x,y,z1],[end,y,z1],[end,y,z0],col,[u,0,(z1-z0)/3.89+u,(end-x)/1.52])
    }
  }
  return b
}

function rail(b,a,c){
  const d=Math.hypot(c[0]-a[0],c[1]-a[1])
  const n=Math.ceil(d/4.3)
  for(let i=0;i<=n;i++){
    const x=a[0]+(c[0]-a[0])*i/n,z=a[1]+(c[1]-a[1])*i/n
    b.box(x,.729,z,.139,1.206,.139,steel)
    b.box(x,.303,z,.239,.351,.239,oak)
    b.box(x,1.32,z,.215,.078,.215,'ceramic')
    b.box(x,1.373,z,.137,.036,.137,i%4===0?'taxi':'lamp')
  }
  for(const [y,k,col] of [[1.255,.083,'alloy'],[1.154,.023,'coil'],[.878,.021,'petrol'],[.527,.032,steel],[.307,.076,oak]]){
    b.tube([a[0],y,a[1]],[c[0],y,c[1]],k,k,col,k>.08?6:4)
  }
}

function piles(b,l,detail,points){
  // Open underneath so the city's reflected camera sees above the deck.
  for(const {x,z,w,d} of [promenade,{x:wheel.x,z:-19.25,w:wheel.w,d:16.5}]){
    for(const k of [-1,1]){
      const a=x+k*w*.5,c=z+k*d*.5
      b.quad([a,.12,z-d*.5],[a,-.36,z-d*.5],[a,-.36,z+d*.5],[a,.12,z+d*.5],'alloy')
      b.quad([x-w*.5,.12,c],[x-w*.5,-.36,c],[x+w*.5,-.36,c],[x+w*.5,.12,c],'steel')
    }
  }
  for(const k of [-1,1]){
    rail(b,[42,k*10.5],[117.5,k*10.5])
    rail(b,[117.5,k*10.5],[117.5,k*2.29])
    b.box(117.98,.38,k*.84,.14,.93,.14,steel)
    b.box(117.98,.781,k*.84,.16,.11,.16,'taxi')
    b.box(67.84,.129,5.035*k,99.38,.014,.169,'steel')
    b.box(67.84,.139,5.035*k,99.38,.011,.046,'coil')
    for(let i=0;i<31;i++){
      const x=20.28+i*3.126
      b.box(x,.146,5.014*k,.344,.012,.18,i%3?'steel':'taxi')
    }
    for(let j=37;j<118;j+=13){
      const z=k*8.97
      b.tube([j,.13,z],[j,.592,z],.224,.202,'ceramic',8,true)
      b.tube([j,.546,z],[j,.684,z],.226,.18,'pool',8)
      b.strut([j,.66,z],[j+.741,3.99,z],.313,.268,.174,.127,'steel')
      b.strut([j-.098,.67,z],[j+.612,4.179,z],.181,.203,.106,.157,'alloy')
      b.strut([j+.046,.69,z+.139],[j+.737,3.921,z+.079],.06,.021,.05,.024,'coil')
      const p=[j+.397,4.128,z-k*.607]
      b.box(p[0],4.267,p[2],.967,.131,1.922,'steel')
      b.box(p[0],4.186,p[2],.616,.046,1.612,'rubber')
      const color=j%2?cool:gold
      l.box(...p,.431,.057,1.261,color)
      points.push([[p[0],4.084,p[2]],color])
      detail.panel(p[0],4.387,p[2],.986,.134,1.93,'ceramic',.292)
      for(let t=0;t<7;t++)detail.box(p[0],4.465,p[2]+(t-3)*.155,.567,.047,.084,'composite')
    }
  }
  rail(b,[58.26,-27.16],[107.73,-27.16])
  for(const x of [58.26,107.73])rail(b,[x,-11],[x,-27.16])
  b.box(117.982,.21,0,.179,.087,1.8,ivory)
  for(const [z,a,c] of [[10.42,44,117],[-10.42,44,117],[-26.73,59,107]]){
    b.box((a+c)*.5,-.35,z,c-a+.96,.48,.47,steel)
    const count=Math.round((c-a)/6.33)
    for(let j=0;j<=count;j++){
      const x=a+(c-a)*j/count
      b.tube([x,-3.92,z],[x,-.23,z],.465,.42,'alloy',8)
      b.tube([x,-1.12,z],[x,-.986,z],.486,.486,steel,8)
      for(const k of [-1,1])b.tube([x,-1.57,z],[x+k*1.31,-.33,z],.15,.171,oak,6)
    }
  }
}

function gate(b,l,signature,detail,points){
  b.panel(24,7.212,0,1.221,2.971,16.832,'composite',.36,.092)
  b.panel(24,5.769,0,1.673,.247,17.101,'alloy',.29,.071)
  b.panel(24,5.529,0,1.49,.274,16.645,'rubber',.356,.085)
  b.panel(24,5.427,0,1.71,.087,16.379,'coil',.391,.029)
  for(const k of [-1,1]){
    const z=6*k
    b.panel(24,.368,z,1.283,.45,1.318,'steel',.241,.067)
    b.panel(24,.661,z,1.163,.164,1.213,'alloy',.213,.047)
    b.panel(24,.811,z,.99,.149,1.079,'indigo',.221,.041)
    b.strut([24,.914,z],[24.372,5.647,z],.845,.95,.375,1.119,'steel')
    b.strut([23.978,.919,z],[23.04,5.574,z],.812,.651,.329,.456,'ceramic')
    b.strut([23.579,.924,z],[22.83,5.449,z],.071,.257,.086,.191,'coil')
    b.strut([24.377,.914,z],[24.763,5.657,z],.246,.32,.389,.659,'alloy')
    b.strut([24.516,1.081,z],[24.98,5.454,z],.081,.201,.067,.304,'lamp')
    for(const s of [-1,1]){
      b.strut([23.967,2.576,z+s*.273],[23.982,5.697,z+s*1.584],.398,.296,.271,.649,'steel')
      b.strut([23.758,2.669,z+s*.378],[23.834,5.482,z+s*1.584],.149,.043,.107,.397,'alloy')
      b.tube([23.693,2.986,z+s*.476],[23.749,5.449,z+s*1.684],.038,.043,'pulse',5)
    }
    for(let i=0;i<8;i++)detail.box(23.957-i*.043,1.176+i*.154,z+.469*k,.571,.063,.097,'alloy')
    const side=24-.63*k
    signature.quad([side,5.894,-7.683*k],[side,5.894,7.683*k],[side,8.598,7.683*k],[side,8.598,-7.683*k],0xffffff,[0,1-282/1536,1,1])
    b.panel(24,7.228,z+1.915*k,1.439,2.692,.419,'steel',.131,.054)
    for(let i=0;i<5;i++){
      b.box(side-.089*k,6.17+i*.524,7.924*k,.073,.221,.164,'pool')
      b.box(side-.089*k,6.17+i*.524,-7.924*k,.073,.221,.164,'pool')
    }
    points.push([[23.1,5.87,k*7.927],cool])
    for(let i=0;i<7;i++)l.box(24,5.372,k*(.571+i*.561),1.294,.04,.074,i%3?cool:gold)
  }
  // Swept roof with a lower mirror skin. Every band shares the same profile.
  const cut=(u,v,d)=>{
    const t=u*2-1,tip=Math.pow(Math.abs(t),3)
    const side=(v-.5)*(3.349-1.254*tip)
    return [24+side+tip*1.01,8.773+1.06*tip-.077*side*side+d,9.542*t]
  }
  b.grid(23,2,(u,v)=>cut(u,v,.167),'ceramic')
  b.grid(23,2,(u,v)=>cut(u,v,0),'steel')
  for(const k of [0,1]){
    b.grid(23,1,(u,v)=>cut(u,k,v*.18),'alloy')
    b.grid(23,1,(u,v)=>cut(u,k,v*.067-.065),k?'indigo':'lamp')
    b.grid(1,2,(u,v)=>cut(k,v,u*.178),'safety')
  }
  for(let j=-7;j<=7;j++){
    const a=j*.047+.498
    const p=cut(a,.5,.17)
    detail.box(p[0],p[1],p[2],2.571,.121,.317,'alloy')
  }
}

function kiosk(x,i,b,l,detail,sign){
  const [paint,css]=stalls[i]
  const LED=Number.parseInt(css.slice(1),16)
  const r=random(4002+i),cream='ceramic'
  b.box(x,1.703,-9.886,7.96,3.17,.334,paint)
  b.box(x,.634,-7.867,7.95,1.06,3.42,paint)
  b.box(x,.258,-6.11,7.94,.231,.166,steel)
  b.box(x,1.147,-5.933,7.21,.117,.697,cream)
  b.box(x,1.086,-5.933,7.16,.09,.68,oak)
  b.box(x,2.147,-9.66,7.25,1.97,.295,dark)
  b.box(x,1.05,-9.26,7.25,.281,.99,steel)
  b.box(x,1.832,-9.278,7.25,.063,.727,oak)
  for(const k of [-1,1]){
    b.box(x+3.671*k,1.63,-8.134,.65,3.04,3.92,paint)
    b.box(x+3.67*k,1.606,-6.15,.679,3.14,.12,cream)
    b.box(x+3.62*k,1.63,-6.071,.38,2.66,.055,paint)
    for(const z of [-6.19,-9.97])b.box(x+3.99*k,1.698,z,.15,3.19,.197,cream)
    b.tube([x+k*3.65,2.12,-6.024],[x+k*3.65,2.821,-4.96],.039,.039,steel,5)
    b.box(x+k*2.77,1.974,-8.16,.865,1.827,.98,steel)
    b.box(x+k*2.77,1.947,-7.68,.756,1.526,.056,0x36697a)
    b.box(x+k*2.77,2.593,-7.64,.72,.17,.03,cream)
    l.box(x+k*2.73,2.594,-7.614,.444,.06,.019,0x9aeade)
  }
  b.panel(x,.597,-6.037,7.446,.672,.36,paint,.124)
  b.box(x,.931,-5.896,6.898,.056,.094,'lamp')
  b.panel(x,3.163,-7.131,8.482,.311,6.419,'steel',.731,.087)
  b.panel(x,3.347,-7.131,8.579,.135,6.451,paint,.753)
  b.panel(x,3.503,-7.131,8.497,.173,6.312,'ceramic',.749)
  l.box(x,3.271,-3.882,6.917,.056,.053,LED)
  b.box(x,3.945,-4.104,7.886,.79,.316,'rubber')
  b.box(x,4.366,-4.117,7.968,.116,.392,'alloy')
  b.box(x,2.963,-4.571,6.884,.051,.287,'coil')
  b.panel(x-2.496,3.782,-8.441,2.015,.517,2.293,'alloy',.176,.084)
  for(let j=0;j<6;j++)detail.box(x-2.496,3.791,-7.279,1.511,.041,.08,steel)
  for(const k of [-1,1]){
    const edge=x+3.66*k
    b.strut([edge,.35,-6.037],[edge,2.99,-5.61],.551,.32,.261,.251,'composite')
    b.strut([edge,.41,-5.844],[edge,2.917,-5.462],.261,.087,.196,.069,'alloy')
    b.strut([edge,.411,-5.79],[edge,2.954,-5.421],.106,.039,.077,.037,paint)
    l.box(edge,2.981,-5.569,.214,.161,1.961,LED)
    b.box(x+k*2.76,2.283,-7.618,.726,.493,.071,'glass')
    for(let j=0;j<4;j++)detail.box(x+k*2.76,1.598+j*.138,-7.541,.671,.066,.046,j===2?'taxi':'sill')
  }
  sign.quad([x-3.895,3.639,-3.924],[x+3.895,3.639,-3.924],[x+3.895,4.26,-3.924],[x-3.895,4.26,-3.924],
    0xffffff,[.005,1-(424+i*136)/1536,.995,1-(293+i*136)/1536])
  l.box(x,2.977,-6.876,6.37,.066,.153,0xffd694)
  b.box(x+1.494,1.99,-6.391,.98,1.583,.113,oak)
  sign.quad([x+1.03,1.231,-6.331],[x+1.954,1.231,-6.331],[x+1.954,2.739,-6.331],[x+1.03,2.739,-6.331],
    0xffffff,[(i*304+3)/1536,.005,(i*304+294)/1536,.357])
  const labels=[0x306a54,0xe9dab4,0xd2813b,0xc74248,0x933a50]
  for(let j=0;j<25;j++){
    const x0=x+(j-12)*.13,base=1.863
    const h=.19+r()*.195,col=labels[(j+2*i)%5]
    detail.tube([x0,base,-9.086],[x0,base+h,-9.086],.047,.044,col,5)
    detail.tube([x0,base+h,-9.086],[x0,base+h+.084,-9.086],.046,.016,col,5,true)
  }
  for(let j=0;j<23;j++)detail.box(x+(j-11)*.286,.602,-5.844,.022,.448,.026,'rubber')
  for(let j=0;j<=6;j++){
    const x0=x-2.78+j*.441
    if(i===3){
      detail.ellipsoid(x0,1.367,-5.935,.122,.167,.141,labels[j%5],6,4)
    }else{
      detail.tube([x0,1.206,-5.934],[x0,1.468,-5.934],.083,.104,labels[(i+j)%5],7,true)
      detail.tube([x0,1.411,-5.934],[x0,1.45,-5.934],.109,.109,cream,7)
      detail.tube([x0,1.436,-5.934],[x0+.055,1.629,-5.934],.009,.009,red,4)
    }
  }
  for(const z of [-5.931]){
    detail.box(x+2.786,1.238,z,.502,.152,.426,steel)
    detail.box(x+2.786,1.455,z-.071,.423,.239,.083,dark)
    detail.box(x+2.786,1.449,z-.026,.36,.183,.021,0x537782)
  }
}

export function pier(root,map,normalMap,concrete,mirror){
  const boardwalk=new T.Group()
  boardwalk.name='shore/pier'
  root.add(boardwalk)
  const spin=starWheel(boardwalk)
  const metal=new Fabrication(),lights=new Surface(),signature=new Surface(),detail=new Fabrication()
  const points=[]
  gate(metal,lights,signature,detail,points)
  piles(metal,lights,detail,points)
  const strand=bulbs(boardwalk,points,1.95,false)
  for(let i=0;i<stalls.length;i++)kiosk(60+10*i,i,metal,lights,detail,signature)
  const panels=new Surface()
  for(let i=0;i<5;i++)for(const k of [-1,1]){
    const x=60+i*10+k*4.009
    panels.quad([x,.666,-8.053+k*1.417],[x,.666,-8.053-k*1.417],
      [x,2.846,-8.053-k*1.417],[x,2.846,-8.053+k*1.417])
    for(const y of [.279,.39,2.96])metal.box(x,y,-8.051,.058,.058,3.754,ivory)
    for(let j=0;j<11;j++)detail.box(x-.024*k,.57,-9.7+j*.318,.052,.439,.031,ivory)
  }
  const wall=wallArt()
  panels.attach(boardwalk,wall,'midway posters',false)
  const night={value:new T.Vector3()}
  const structure=plating()
  const deck=standard({map,normalMap,normalScale:new T.Vector2(.76,.76),roughness:.48,metalness:.37})
  boardwalkLights(deck,night,concrete,mirror)
  boards().attach(boardwalk,deck,'clad promenade')
  metal.attach(boardwalk,structure,'pier architecture')
  const kioskDetail=detail.attach(boardwalk,structure,'stalls')
  const lamp=new T.MeshBasicMaterial({vertexColors:true})
  lights.attach(boardwalk,lamp,'pier lamps',false)
  const marquis=new T.MeshBasicMaterial({map:marquee()})
  signature.attach(boardwalk,marquis,'street market',false)
  return (camera,frame)=>{
    const {x,z}=camera.position
    const d2=(x-77)**2+z*z
    boardwalk.visible=d2<(frame.low?266:415)**2
    if(!boardwalk.visible)return
    kioskDetail.visible=d2<(frame.low?38:68)**2
    structure.userData.weather(frame)
    const wet=Math.min(1,(frame.damp??.43)+.57*(frame.rain||0))
    night.value.set(frame.dusk,wet,frame.time)
    wall.emissiveIntensity=.093+.617*frame.dusk
    lamp.color.setScalar(1.27+frame.dusk*2.38)
    marquis.color.setScalar(.682+frame.dusk*1.205)
    deck.roughness=.69-wet*.384
    strand(frame.time,frame.dusk)
    spin(frame,camera.position)
  }
}

function boardwalkLights(material,night,concrete,mirror){
  material.customProgramCacheKey=()=>'tidal/pier-tiles'
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,mirror??{
      mirrorProjection:{value:new T.Matrix4()},mirrorWeight:{value:0},waterMirror:{value:null}
    })
    shader.uniforms.castPattern={value:concrete}
    shader.uniforms.nightOnPier=night
    shader.vertexShader='varying vec3 pierPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pierPoint=position;')
    shader.fragmentShader=String.raw`
      varying vec3 pierPoint;
      uniform vec3 nightOnPier;
      uniform mat4 mirrorProjection;
      uniform sampler2D waterMirror,castPattern;
      uniform float mirrorWeight;
    `+shader.fragmentShader
      .replace('#include <color_fragment>',String.raw`
        #include <color_fragment>
        vec2 plate=(pierPoint.xz-vec2(18.,0.))/vec2(1.52,1.191);
        vec2 texel=fract(plate);
        vec2 fromEdge=min(texel,vec2(1.)-texel);
        float railGap=min(fromEdge.x,fromEdge.y);
        float aa=clamp(.46*length(fwidth(plate)),.0004,.25);
        float seam=1.-smoothstep(.003-aa,.009+aa,railGap);
        float seal=1.-smoothstep(.007-aa,.017+aa,railGap);
        float screw=1.-smoothstep(.004-aa,.011+aa,distance(fromEdge,vec2(.037)));
        float zone=1.-smoothstep(.043,.114,length(fwidth(plate)));
        vec3 wear=texture2D(castPattern,pierPoint.xz*.164).rgb;
        float luma=dot(diffuseColor.rgb,vec3(.29,.49,.22));
        vec3 slate=mix(vec3(.039,.068,.103),vec3(.076,.153,.215),min(.86,1.231*luma+.46*wear.g));
        float strip=step(.81,abs(fract(pierPoint.x/7.6)*2.-1.));
        // Shot-blasted deck panels with brushed service strips. Moisture
        // gathers along the edges before covering the anti-slip field.
        float wet=smoothstep(.362,.911,nightOnPier.y);
        float grit=texture2D(castPattern,pierPoint.zx*1.14).g;
        float film=smoothstep(.012,.939,wet+(.307-wear.g)*.723+.071*strip-.114*grit);
        float grain=smoothstep(.054,.533,grit);
        float bond=step(.5,fract(pierPoint.x/3.04));
        float ribs=1.-smoothstep(.074,.232,abs(fract(plate.y*21.)-.5));
        float tread=ribs*(1.-smoothstep(.009,.028,aa))*strip;
        diffuseColor.rgb=slate*(.626+wear*.923+.24*strip+.063*bond+.172*tread);
        diffuseColor.rgb*=.831+.391*grain;
        diffuseColor.rgb*=1.+zone*(-.86*seam+.18*seal-.67*screw);
      `)
      .replace('#include <roughnessmap_fragment>',String.raw`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+(wear.g-.341)*.319+zone*seam*.317-.104*strip+.089*tread+.073*grain-.109*film,.111,.909);
      `)
      .replace('#include <opaque_fragment>',String.raw`
        float stall=abs(pierPoint.x-60.-clamp(round((pierPoint.x-60.)*.1),0.,4.)*10.);
        float market=max(0.,stall-3.977);
        float edge=length(vec2(market,max(0.,abs(pierPoint.z+8.13)-1.97)));
        vec3 ground=diffuseColor.rgb;
        vec3 eye=normalize(vViewPosition);
        float grazing=pow(1.-clamp(abs(dot(eye,normal)),0.,1.),2.2);
        if(mirrorWeight>.001){
          vec4 proj=mirrorProjection*vec4(pierPoint,1.);
          vec2 st=proj.xy/max(.001,proj.w)*.5+.5;
          vec3 slope=inverseTransformDirection(normal,viewMatrix);
          vec2 rippled=st+vec2(slope.x,slope.z)*.021;
          float fade=1.-smoothstep(.42,.496,max(abs(st.x-.5),abs(st.y-.5)));
          float blur=mix(4.12,1.03,film)+roughnessFactor*.77;
          vec3 image=textureLod(waterMirror,clamp(rippled,.001,.999),blur).rgb;
          float polish=mix(.029+.049*grazing,.251+.217*grazing,film);
          polish*=fade*(1.-zone*seam)*(.937+.16*strip-.256*tread);
          outgoingLight=outgoingLight*(1.-polish*.517)+min(vec3(3.42),image)*polish;
        }
        outgoingLight*=1.-.46*(1.-smoothstep(0.,.811,edge));
        float lampX=clamp(round((pierPoint.x-37.39)/13.),0.,6.);
        vec3 lamp=vec3(37.39+lampX*13.,4.12,sign(pierPoint.z)*8.364)-pierPoint;
        vec3 toward=mat3(viewMatrix)*normalize(lamp);
        float range=dot(lamp,lamp);
        float energy=34./(range+2.25)*smoothstep(.21,.827,lamp.y*inversesqrt(.001+range));
        float reflection=pow(max(0.,dot(eye,reflect(-toward,normal))),32.);
        vec3 light=mix(vec3(.067,.814,1.19),vec3(1.,.43,.125),mod(lampX,2.));
        vec3 tint=light*energy*(.84*ground*max(0.,dot(toward,normal))+.064*reflection);
        float dx=max(0.,stall-2.842);
        vec3 counter=vec3(dx,pierPoint.y-2.916,pierPoint.z+4.274);
        tint+=ground*vec3(.192,1.03,1.491)*6.91/(dot(counter,counter)+.835);
        vec2 gate=vec2(pierPoint.x-24.,abs(pierPoint.z)-6.);
        tint+=ground*vec3(.19,.496,1.)*3.37/(1.+dot(gate,gate));
        float guide=abs(abs(pierPoint.z)-5.035);
        float pulse=pow(.5+.5*cos(pierPoint.x*1.743-nightOnPier.z*3.26),3.);
        tint+=vec3(.023,.431,.817)*(.173+.16*pulse)/(1.+guide*guide*71.);
        outgoingLight+=tint*(.27+.985*nightOnPier.x);
        #include <opaque_fragment>
      `)
  }
}
