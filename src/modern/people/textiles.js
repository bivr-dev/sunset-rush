import * as T from 'three'
import {complexion,gaze,pigment} from './complexion.js'
import {tailoring} from './folds.js'
import {activeTrim,plateDetails,plateFinish} from './fibres.js'
import {outfits} from '../../people/wardrobe.js'

function patches(){
  const sheet=document.createElement('canvas'),n=192
  sheet.width=n*6
  sheet.height=n*5
  const c=sheet.getContext('2d')
  function circle(x,y,r,color){
    c.beginPath()
    c.arc(x,y,r,0,2*Math.PI)
    c.fillStyle=color
    c.fill()
  }
  function text(word,x,y,size,col){
    c.font='900 '+size+'px sans-serif'
    c.fillStyle=col
    c.textAlign='center'
    c.fillText(word,x,y,176)
  }
  for(const [id,{style,rio}] of outfits.entries()){
    c.save()
    c.translate(id%6*n,Math.floor(id/6)*n)
    c.beginPath()
    c.rect(0,0,n,n)
    c.clip()
    const dark='#141529',ivory='#fff0d3'
    if(!style&&id%3===2){
      for(let i=0;i<4;i++){
        c.strokeStyle=i%2?ivory:dark
        c.lineWidth=6
        c.beginPath()
        for(let x=5;x<180;x+=3)c.lineTo(x,74+i*13+12*Math.sin(x*.055))
        c.stroke()
      }
      text('HIGH TIDE',94,48,23,dark)
    }else if(!style&&id%3===0){
      text('AZURE',96,53,28,ivory)
      text(String(id+15),96,147,99,dark)
    }else if(!style){
      c.save()
      c.translate(96,96)
      c.rotate(-.16)
      for(let i=0;i<6;i++){
        c.fillStyle=(i+id)%2?dark:ivory
        c.fillRect(-81,-43+16*i,162-14*i,6)
      }
      c.restore()
      circle(114,67,34,id%2?'#ffc12c':'#fe7052')
      c.fillStyle=dark
      c.fillRect(25,92,142,26)
      text(['AZURE','BEACH CLUB','PELICAN','JUNIPER','PORT AZURE','BOARDWALK','NORTH PIER'][id],96,111,18,ivory)
    }else if(['palm','moon','biker','aloha','gang','suri','mara','nova'].includes(style)){
      circle(96,95,87,ivory)
      circle(96,95,83,dark)
      c.save()
      c.beginPath()
      c.arc(96,95,76,0,2*Math.PI)
      c.clip()
      const colors=style==='moon'?['#edeaff','#a6e3f4','#468baf','#4b357c','#341a6e','#2a1c50','#201d54']:
        ['#fff28d','#ffcc4c','#f98a3c','#ff4653','#a03e88','#4a449a','#21609e']
      for(let i=0;i<colors.length;i++){
        c.fillStyle=colors[i]
        c.fillRect(16,18+22*i,160,19)
      }
      if(style==='moon')circle(71,70,31,'#fff2fd')
      c.lineCap='round'
      c.strokeStyle=dark
      c.lineWidth=9
      c.beginPath()
      c.moveTo(74,176)
      c.quadraticCurveTo(89,113,68,74)
      c.stroke()
      for(let i=0;i<9;i++){
        const a=i*2*Math.PI/9
        const x=67+51*Math.cos(a),y=70+36*Math.sin(a)
        c.lineWidth=i%2?6.2:7.2
        c.beginPath()
        c.moveTo(69,74)
        c.quadraticCurveTo((x+69)/2+5,y-23,x,y)
        c.stroke()
      }
      c.lineWidth=5
      for(let i=0;i<8;i++){
        const y=104+i*9
        c.beginPath()
        c.moveTo(110+i%2*5,y)
        c.lineTo(141-i%2*3,y)
        c.stroke()
      }
      c.restore()
      if(rio){
        c.fillStyle=dark
        c.fillRect(27,135,138,23)
        text('PORT AZURE',96,152,17,ivory)
      }
    }else if(style==='baseball'){
      text('AZURE',96,51,35,ivory)
      text('96',96,152,108,ivory)
    }else if(['tactical','swat','cop','nurse','worker'].includes(style)){
      const word={tactical:'RESCUE',swat:'SWAT',cop:'POLICE',worker:'AZFD',nurse:'MEDIC'}[style]
      c.fillStyle=dark
      c.fillRect(8,46,176,47)
      text(word,96,82,39,ivory)
      if(style==='nurse'){
        c.fillStyle=ivory
        c.fillRect(86,101,20,65)
        c.fillRect(64,123,64,20)
      }
    }else if(style==='rain'){
      c.fillStyle=ivory
      c.fillRect(4,80,184,15)
      text('STORM',96,74,28,dark)
    }
    c.restore()
  }
  const tex=new T.CanvasTexture(sheet)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return tex
}

function clothPattern(){
  const n=256
  const data=new Uint8Array(n*n*4)
  let seed=31
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const grain=rnd()
    // Warp/weft and two lengths of keratin fibre share the noise tile.
    const thread=((x%4<2)===(y%4<2)?.628:.214)+grain*.316
    const u=x+3.617*Math.cos(y*Math.PI/128)+1.126*Math.sin(y*Math.PI/64)
    const hair=Math.sin(u*Math.PI*.1875)*.617+Math.cos((u+.283)*Math.PI*.484375)*.383
    data.set([Math.round(255*grain),Math.round(255*thread),Math.round(104+67*hair+68*grain),0],(y*n+x)*4)
  }
  // Sparse rain beads share the alpha channel. They affect reflections,
  // not opacity. Heights wrap seamlessly across the edges of the tile.
  for(let i=0;i<417;i++){
    const r=.466+2.428*rnd()**3,cx=rnd()*n,cy=rnd()*n
    for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){
      const d=((x-cx)**2+(y-cy)**2)/(r*r)
      if(d>=1)continue
      const p=4*((x&255)+n*(y&255))+3
      data[p]=Math.max(data[p],Math.round(255*Math.sqrt(1-d)))
    }
  }
  const tex=new T.DataTexture(data,n,n)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.generateMipmaps=true
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.needsUpdate=true
  return tex
}

export function fabric(){
  const logos=patches(),fibres=clothPattern(),pleats=tailoring(),faceMap=complexion()
  const mat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.69,metalness:.02})
  mat.name='Port Azure clothing'
  mat.userData.tailorTime={value:new T.Vector3()}
  mat.customProgramCacheKey=()=>'sunset.wardrobe.2096'
  mat.onBeforeCompile=s=>{
    s.uniforms.patches={value:logos}
    s.uniforms.tailorTime=mat.userData.tailorTime
    s.uniforms.fibres={value:fibres}
    s.uniforms.pleats={value:pleats}
    s.uniforms.faceMap={value:faceMap}
    const vary='varying vec3 seam; varying vec4 textile;\n'
    s.vertexShader=vary+'attribute vec4 cloth; uniform vec3 tailorTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      seam=position;
      textile=cloth;
      // Hair moves in bind space. Roots, eyebrows, caps and every gameplay
      // joint remain fixed. Clothing IDs give each actor an independent phase.
      if(cloth.w==2.||cloth.w==19.){
        float tips=(1.-smoothstep(144.,163.11,position.y))*smoothstep(.77,10.6,position.z);
        float curl=smoothstep(176.8,181.1,position.y)*smoothstep(.75,8.,-position.z);
        float breeze=tailorTime.x*2.71+cloth.x*1.23+cloth.y*.41+.037*position.y+.029*position.x;
        float drift=.71*sin(breeze)+.29*sin(2.819*breeze+.13);
        float motion=(1.-.62*tailorTime.z)*(tips+.239*curl);
        transformed.x+=motion*drift*1.313;
        transformed.z+=motion*(.361+.582*cos(breeze+.383));
      }
    `)
    s.fragmentShader=vary+`
      uniform sampler2D patches,fibres,pleats,faceMap;
      uniform vec3 tailorTime;
      float flushSpot(vec2 p,vec2 center,vec2 radii){
        vec2 r=(p-center)/radii;
        return exp(-dot(r,r));
      }
    `+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float style=floor(textile.w+.5);
        vec2 weaveUV=vec2(seam.x+seam.z*.741,seam.y+.519*seam.z);
        vec4 fibre=texture2D(fibres,weaveUV*.052);
        vec3 weave=fibre.rgb;
        bool skin=style==1.||style==9.;
        bool garment=style==4.||style==7.||style==8.||style==10.;
        vec3 folds=texture2D(pleats,seam.xy/vec2(76.,152.)+vec2(.5,0.)).rgb-vec3(.502);
        float groom=0.;
        float brow=0.;
        float lips=0.;
        float skinRelief=0.;
        vec3 irisLight=vec3(0.);
        if(skin){
          ${pigment}
        }else if(style==2.){
          vec2 flow=vec2(atan(seam.x,-1.17-seam.z)*1.69+sin(seam.y*.27)*.063,seam.y*.038);
          groom=texture2D(fibres,flow*vec2(.714,1.)).b;
          float rootFade=smoothstep(170.,177.,seam.y)*smoothstep(1.,9.,-seam.z);
          diffuseColor.rgb*=(.669+.742*groom)*(.917+.249*rootFade);
        }else if(style==6.){
          ${gaze}
        }else if(style==5.){
          diffuseColor.rgb*=.751;
        }else if(garment){
          float tension=style==7.?1.06:.941;
          diffuseColor.rgb*=(.787+.384*weave.g)*(1.+folds.b*tension);
          if(style==7.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.017,.037,.061),.071+.063*weave.r);
        }else if(style==0.)diffuseColor.rgb*=.86+.251*weave.g;
        if(style==10.){
          vec2 label=vec2(-seam.x,seam.y-132.638)/11.34+.5;
          if(min(label.x,label.y)>.0&&max(label.x,label.y)<1.){
            vec4 emblem=texture2D(patches,(vec2(0.,4.)+label)/vec2(6.,5.));
            diffuseColor.rgb=mix(diffuseColor.rgb,emblem.rgb*.714,emblem.a*.926);
          }
          diffuseColor.rgb*=.734+smoothstep(0.,.16,abs(label.y))*.081;
        }
        bool civilian=textile.y>3.9&&textile.x>.1||textile.y>2.9&&textile.y<3.1&&textile.x<.1;
        bool island=all(equal(floor(textile.xy+.5),vec2(3.,3.)))||all(equal(floor(textile.xy+.5),vec2(0.)));
        if(island&&style==4.){
          vec2 cell=fract((weaveUV+vec2(18.56,17.4))*.102)-.5;
          float motif=sin(atan(cell.y,cell.x)*5.)*.123+.219;
          float flower=1.-smoothstep(.0,.05,length(cell)-motif);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.84,.566),flower*.617);
        }
        if(style==4.&&(civilian?seam.z< -6.:seam.z>6.)){
          vec2 local=vec2(seam.x,seam.y-121.81)/26.3+.5;
          if(civilian)local.x=1.-local.x;
          if(min(local.x,local.y)>.0&&max(local.x,local.y)<1.){
            vec4 printColor=texture2D(patches,(textile.xy+local)/vec2(6.,5.));
            diffuseColor.rgb=mix(diffuseColor.rgb,printColor.rgb*(.844+.177*weave.g),printColor.a);
          }
        }
        ${plateDetails}
      `).replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        ${plateFinish}
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
        vec2 u=dFdx(seam.xy)*.01,v=dFdy(seam.xy)*.01;
        if(garment||skin||style==2.||style==11.||style==14.){
          vec2 gradient=garment?folds.xy*(style==7.?1.12:.944)+vec2(weave.g-.5,brushed.x)*.167*close:
            skin?vec2((weave.r-.5)*.064+skinRelief*.53,brushed.x*.052+skinRelief*.241)*close:
            style==2.?vec2((groom-.5)*.473*close,0.):vec2(relief*.273,relief*.397);
          gradient+=bead*vec2(brushed.x,brushed.y)*.718;
          vec3 sx=cross(dy,normal),sy=cross(normal,dx);
          float det=dot(dx,sx);
          vec3 offset=dot(gradient,u)*sx+dot(gradient,v)*sy;
          normal=normalize(max(abs(det),1.e-8)*normal-sign(det)*offset);
        }
      `).replace('#include <opaque_fragment>',`
        float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        float rim=edge*edge*edge;
        if(skin){
          outgoingLight*=vec3(.986,.962,1.014);
          outgoingLight+=diffuseColor.rgb*vec3(.103,.058,.052)*(.57+rim)*(1.-brow);
        }else if(style==2.){
          outgoingLight*=.74+.329*groom;
          outgoingLight+=rim*vec3(.037,.026,.021)*groom;
        }else if(style==6.)outgoingLight*=.823;
        else if(style==5.)outgoingLight=vec3(.988,.894,.762)+outgoingLight*.239;
        else if(garment)outgoingLight+=diffuseColor.rgb*.094*rim;
        ${activeTrim}
        #include <opaque_fragment>
      `)
  }
  return mat
}
