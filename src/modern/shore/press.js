import * as T from 'three'
import {random,TAU} from '../../world.js'
import {art,painted,Surface} from './mesh.js'
import {PaintedShell} from './metal.js'
import {stock} from './street-stock.js'

// Four local editions fit two independent screens. The weathered bezel,
// dispenser, switches and return chute are all modelled outside the display.
function city(ctx){
  const r=random(726),sky=ctx.createLinearGradient(0,146,0,574)
  for(const [stop,c] of [[0,'#183789'],[.29,'#784bb9'],[.577,'#fc775d'],[.8,'#ffc267'],[1,'#3982c1']])sky.addColorStop(stop,c)
  ctx.fillStyle=sky;ctx.fillRect(0,132,512,551)
  ctx.fillStyle='#ffe298';ctx.beginPath();ctx.arc(359,361,99,0,TAU);ctx.fill()
  for(let h=0;h<3;h++){
    let x=-4
    while(x<530){
      const y=254+r()*153+h*69,w=22+r()*43,tone=['#86517d','#282956','#101638'][h]
      ctx.fillStyle=tone;ctx.fillRect(x,y,w,638-y)
      if(r()>.7){
        ctx.fillRect(x+w*.42,y-39,3.5,40)
        ctx.fillRect(x+w*.2,y-11,w*.6,20)
      }
      for(let u=x+4;u<x+w-5;u+=7)for(let v=y+9;v<566;v+=14){
        if(r()<.64)continue
        ctx.fillStyle=r()>.57?'#fdc382bd':'#7df6fb8c'
        ctx.fillRect(u,v,3.4,6)
      }
      x+=w
    }
  }
  ctx.fillStyle='#131a3a'
  ctx.beginPath();ctx.moveTo(0,555);ctx.quadraticCurveTo(371,449,512,376);ctx.lineTo(512,421)
  ctx.quadraticCurveTo(346,490,0,607);ctx.fill()
  ctx.strokeStyle='#68dfff';ctx.lineWidth=6
  ctx.beginPath();ctx.moveTo(0,575);ctx.quadraticCurveTo(353,468,512,403);ctx.stroke()
  ctx.fillStyle='#0f1533';ctx.fillRect(0,0,512,149);ctx.fillRect(0,569,512,115)
  ctx.textAlign='center';ctx.fillStyle='#d1feff';ctx.font='bold 26px sans-serif';ctx.fillText('A   Z   U   R   E',256,43)
  ctx.font='italic 900 84px "Arial Black",sans-serif';ctx.fillText('TRIBUNE',256,125,454)
  ctx.fillStyle='#f9db93';ctx.font='bold 56px sans-serif';ctx.fillText('SKYRAIL',256,627,421)
  ctx.fillStyle='#58eee8';ctx.font='bold 21px sans-serif';ctx.fillText('T H E    C O A S T    E D I T I O N',256,663)
}
function tonic(ctx){
  const r=random(1633),sunset=ctx.createLinearGradient(0,0,512,683)
  for(const [p,c] of [[0,'#060f4d'],[.36,'#6327bc'],[.527,'#df3198'],[.83,'#e35269'],[1,'#652776']])sunset.addColorStop(p,c)
  ctx.fillStyle=sunset;ctx.fillRect(0,0,512,683)
  for(let n=0;n<135;n++){
    const x=r()*512,y=r()*684,a=.75+r()**3*8
    ctx.strokeStyle='#ffffec61';ctx.lineWidth=r()+1;ctx.beginPath();ctx.arc(x,y,a,0,TAU);ctx.stroke()
  }
  ctx.save();ctx.translate(241,353);ctx.rotate(-.254)
  for(let i=0;i<7;i++){
    ctx.beginPath();ctx.ellipse(0,0,199+i*19,223+i*24,.39,0,TAU)
    ctx.lineWidth=2;ctx.strokeStyle=i%2?'#94fcff80':'#fcea8640';ctx.stroke()
  }
  const body=ctx.createLinearGradient(-102,0,102,0)
  for(const [u,c] of [[0,'#ed9392'],[.034,'#9c2d5e'],[.1,'#b2315c'],[.24,'#fd846b'],[.287,'#ffc781'],[.316,'#ffae62'],[.57,'#ff4949'],[.76,'#d51c51'],[.912,'#81134a'],[1,'#ffd89b']])body.addColorStop(u,c)
  ctx.fillStyle=body;ctx.beginPath();ctx.roundRect(-101,-187,202,362,26);ctx.fill()
  ctx.fillStyle='#b9cedf';ctx.beginPath();ctx.ellipse(0,-176,95,23,0,0,TAU);ctx.fill()
  ctx.fillStyle='#435174';ctx.beginPath();ctx.ellipse(0,-179,87,17,0,0,TAU);ctx.fill()
  ctx.fillStyle='#d9eef9';ctx.beginPath();ctx.ellipse(-16,-177,36,9,.145,0,TAU);ctx.fill()
  ctx.fillStyle='#dfedff';ctx.beginPath();ctx.ellipse(0,162,88,16,0,0,TAU);ctx.fill()
  ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(0,149,93,19,0,0,TAU);ctx.fill()
  ctx.fillStyle='#451546';ctx.textAlign='center';ctx.font='italic 900 101px "Arial Black",sans-serif';ctx.fillText('ION',0,10,179)
  ctx.font='900 23px sans-serif';ctx.fillText('C  I  T  R  U  S',2,43)
  for(let i=0;i<127;i++){
    const x=r()*187-94,y=r()*279-141
    ctx.fillStyle='#ffffc593';ctx.beginPath();ctx.arc(x,y,r()**3*3.97,0,TAU);ctx.fill()
  }
  ctx.restore()
  ctx.fillStyle='#fff9b8';ctx.font='italic 900 87px "Arial Black",sans-serif';ctx.textAlign='center'
  ctx.fillText('SOLAR',256,107,461);ctx.fillText('PUNCH',256,626,459)
}
function map(ctx){
  ctx.fillStyle='#092948';ctx.fillRect(0,0,512,683)
  ctx.lineWidth=2;ctx.strokeStyle='#2587a1'
  for(let j=0;j<18;j++){
    ctx.beginPath();ctx.moveTo(39,j*35+98);ctx.lineTo(476,j*35+98);ctx.stroke()
    ctx.beginPath();ctx.moveTo(j*28+39,96);ctx.lineTo(j*28+39,601);ctx.stroke()
  }
  const paths=[[[90,149],[90,328],[203,441],[392,441],[442,491],[442,574]],
    [[399,142],[399,253],[298,354],[298,557]],[[27,235],[159,235],[278,354],[453,354]]]
  paths.forEach((route,i)=>{
    ctx.lineWidth=17;ctx.lineJoin='round';ctx.strokeStyle=['#fc8356','#4afeea','#da93fb'][i]
    ctx.beginPath();route.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke()
    route.forEach(([x,y])=>{
      ctx.beginPath();ctx.arc(x,y,14,0,TAU);ctx.fillStyle='#e6faff';ctx.fill()
      ctx.beginPath();ctx.arc(x,y,6,0,TAU);ctx.fillStyle='#08152c';ctx.fill()
    })
  })
  ctx.fillStyle='#e8feff';ctx.textAlign='center';ctx.font='900 56px sans-serif';ctx.fillText('TRANSIT',256,71)
  ctx.fillStyle='#74faff';ctx.font='bold 37px sans-serif';ctx.fillText('PORT AZURE',256,654)
}
function broadcast(ctx){
  ctx.fillStyle='#181139';ctx.fillRect(0,0,512,683)
  for(let j=0;j<8;j++){
    ctx.strokeStyle=['#812ed3','#5faacd','#2cefef','#f3468a'][j%4];ctx.lineWidth=6
    ctx.beginPath();ctx.arc(256,353,94+j*31,0,TAU);ctx.stroke()
  }
  ctx.save();ctx.translate(253,344);ctx.rotate(.179)
  ctx.fillStyle='#84b6cf';ctx.beginPath();ctx.roundRect(-201,-126,402,252,24);ctx.fill()
  ctx.fillStyle='#090b2b';ctx.fillRect(-179,-99,358,166)
  for(let i=0;i<6;i++){
    ctx.fillStyle=i%2?'#fa467e':'#46ddf3';ctx.fillRect(-169,-84+16*i,338,8)
  }
  for(const x of [-91,91]){
    for(const [r,c] of [[54,'#e4fbff'],[41,'#1c1a4c'],[17,'#deedff']]){
      ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,-13,r,0,TAU);ctx.fill()
    }
  }
  ctx.fillStyle='#58578b';ctx.fillRect(-113,80,226,37);ctx.restore()
  ctx.fillStyle='#fcddff';ctx.textAlign='center';ctx.font='italic 900 76px sans-serif';ctx.fillText('GHOST FM',256,83,468)
  ctx.fillStyle='#77faff';ctx.font='900 88px sans-serif';ctx.fillText('93.7',256,634)
}

export function editions(probe){
  const c=art(1024,1368)
  for(const [i,render] of [city,tonic,map,broadcast].entries()){
    c.save();c.translate(i%2*512,i>1?684:0)
    c.beginPath();c.rect(0,0,512,684);c.clip();render(c);c.restore()
  }
  const m=new T.MeshBasicMaterial({map:painted(c),color:0xffffff})
  m.customProgramCacheKey=()=>'tidal/editorial'
  m.onBeforeCompile=s=>{
    s.uniforms.glazeProbe={get value(){return probe.texture}}
    const blocks='varying vec3 screenViewer;\n'
    s.vertexShader=blocks+s.vertexShader.replace('#include <uv_vertex>',String.raw`
      #include <uv_vertex>
      screenViewer=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz-cameraPosition;
      vec2 block=floor(instanceMatrix[3].xz/96.);
      float mode=mod(abs(block.x)+abs(block.y),3.);
      // Two magazines share each atlas row. Their frame follows the street.
      if(instanceMatrix[3].x< -24.)vMapUv.y=fract(vMapUv.y+step(.51,mode)*.5);
    `)
    s.fragmentShader=blocks+'uniform samplerCube glazeProbe;\n'+s.fragmentShader.replace('#include <map_fragment>',String.raw`
      #include <map_fragment>
      vec3 dir=normalize(screenViewer);
      vec3 pane=textureLod(glazeProbe,dir*vec3(-1.,1.,1.),.948).rgb;
      float glaze=pow(clamp(1.-abs(dir.x),0.,1.),3.);
      float scan=vMapUv.y*307.;
      float grain=1.-smoothstep(.19,.644,fwidth(scan));
      diffuseColor.rgb*=.98-.119*grain*sin(scan*6.283);
      diffuseColor.rgb+=pane/(1.+.34*pane)*(.147+.528*glaze);
    `)
  }
  return m
}

function paper(b,x,y,z,w,h,left,right,top,bottom){
  b.quad([x,y-h*.5,z+w*.5],[x,y-h*.5,z-w*.5],[x,y+h*.5,z-w*.5],[x,y+h*.5,z+w*.5],
    0xffffff,[left,bottom,right,top])
}

export function panels(){
  const b=new Surface()
  paper(b,.303,1.151,.617,.468,.618,.006,.494,.994,.506)
  paper(b,.303,1.151,0,.468,.618,.506,.994,.994,.506)
  return b.geo()
}

export function kiosk(near){
  const b=new PaintedShell()
  if(!near){
    b.box(0,.198,.312,.697,.15,1.237,'steel')
    b.box(0,.469,.312,.337,.471,.953,'composite')
    b.box(0,1.031,.312,.551,1.116,1.211,'@ceramic')
    b.box(.286,1.143,.312,.024,.762,1.189,'rubber')
    b.box(.306,.70,.312,.043,.053,.866,'pool')
    b.box(.01,1.592,.312,.636,.069,1.308,'ceramic')
    return stock(b)
  }
  b.panel(0,.169,.309,.687,.096,1.262,'rubber',.146)
  b.panel(0,.233,.309,.664,.093,1.206,'alloy',.122)
  b.panel(0,.294,.309,.535,.053,1.101,'steel',.114)
  b.panel(0,.491,.309,.402,.361,.931,'composite',.079)
  b.panel(.007,.641,.309,.546,.287,1.221,'@ceramic',.109)
  b.panel(.018,.707,.309,.565,.171,1.249,'steel',.092)
  b.panel(-.034,1.142,.309,.599,.826,1.253,'composite',.088)
  b.panel(-.017,1.592,.309,.677,.131,1.338,'alloy',.143)
  b.panel(-.017,1.676,.309,.648,.055,1.312,'@ceramic',.122,.017)
  for(const z of [0,.617]){
    b.box(.257,1.149,z,.066,.741,.561,'rubber')
    b.box(.278,1.15,z,.043,.683,.505,'visor')
    b.box(.297,1.49,z,.053,.027,.513,'alloy')
    b.box(.285,1.514,z,.057,.009,.457,'sill')
    b.box(.282,.78,z,.087,.083,.483,'alloy')
    b.box(.306,.632,z,.041,.209,.474,'rubber')
    b.box(.318,.641,z,.022,.171,.421,'composite')
    b.box(.335,.526,z,.104,.047,.51,'alloy')
    b.box(.389,.531,z,.013,.021,.383,z?'taxi':'coil')
    if(z){
      b.box(.349,.648,z,.034,.047,.367,'steel')
      b.box(.367,.654,z,.008,.014,.321,'rubber')
      b.tube([.371,.628,z-.177],[.371,.628,z+.177],.018,.018,'alloy',8,true)
      b.box(.351,.684,z,.019,.027,.261,'ceramic')
    }else{
      for(const s of [-1,1]){
        const q=z+s*.092
        b.tube([.334,.619,q-.078],[.334,.619,q+.078],.052,.052,s<0?'safety':'@pearl',14,true)
        for(const u of [-1,1]){
          b.tube([.334,.619,q+.069*u],[.334,.619,q+.078*u],.053,.048,'alloy',10,true)
          b.tube([.334,.619,q+.058*u],[.334,.619,q+.062*u],.053,.053,'pearl',10)
        }
        b.box(.386,.617,q,.004,.035,.066,'steel')
        for(let j=0;j<3;j++)b.box(.389,.618,q+.016-.016*j,.004,.024,.007,j===2?'safety':'ceramic')
      }
      b.box(.347,.704,z,.048,.02,.389,'sill')
    }
    for(const s of [-1,1]){
      b.box(.346,.633,z+.217*s,.082,.193,.036,'@ceramic')
      b.box(.357,.789,z+.21*s,.064,.049,.043,'steel')
      b.box(.369,.787,z+.211*s,.043,.02,.018,'safety')
    }
    b.box(.332,.78,z,.031,.048,.249,'rubber')
    for(let j=0;j<6;j++)b.box(.351,.78,z+.091-.037*j,.017,.019,.024,j<4?'pool':'steel')
    b.box(.306,.836,z,.046,.013,.459,'steel')
    for(const k of [-1,1]){
      b.box(.304,1.147,z+k*.247,.036,.638,.025,'alloy')
      b.tube([.316,1.48,z+.227*k],[.333,1.48,z+.227*k],.012,.01,'copper',5,true)
      b.box(.212,.438,z*.8+.063+k*.139,.036,.134,.064,'rubber')
    }
    b.box(-.336,1.132,z,.043,.567,.361,'steel')
    for(let j=0;j<7;j++)b.box(-.36,.939+j*.064,z,.021,.027,.216,'rubber')
  }
  for(const side of [-1,1]){
    const z=.309+side*.627
    b.box(-.016,1.137,z,.395,.651,.036,'@ceramic')
    b.box(-.039,1.217,z+.029*side,.259,.293,.029,'steel')
    for(let j=0;j<5;j++)b.box(-.037,1.122+.046*j,z+.047*side,.223,.021,.02,'rubber')
    b.box(.181,1.175,z+.018*side,.033,.611,.044,'coil')
    b.box(.116,1.376,z+.027*side,.042,.15,.034,'safety')
  }
  b.box(.317,1.151,.313,.076,.764,.058,'@ceramic')
  b.box(.356,1.097,.313,.025,.201,.051,'rubber')
  for(let j=0;j<4;j++)b.box(.374,1.162-j*.044,.313,.019,.028,.027,j===0?'copper':'ceramic')
  b.box(.349,1.354,.313,.043,.193,.057,'glass')
  b.box(.369,1.379,.313,.022,.031,.039,'lamp')
  return stock(b)
}
