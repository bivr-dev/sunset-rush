import * as T from 'three'
import {surface,texture,paint,polygon} from './art.js'
import {TAU,PI,random,clamp} from './world.js'
import {moonPanorama} from './moon.js'
import {letters} from './letter.js'

const SUN_X = .037
function cloud(ctx, r, x, y, w, h, level, daytime=false) {
  const lumps = []
  for(let i=0;i<16;i++) {
    const u=r()*.93+.03
    lumps.push([u,.04+r()*.18,(.3+.7*r())*Math.sin(PI*u)**.67,.1+r()*.21])
  }
  const stacks = daytime?[
    ['#c5e8ff','#d5f1ff','#f0fbff','#fffefa','#fffcde'],
    ['#abdbfc','#bde6ff','#e2f4fc','#f7fcff','#fff9de'],
    ['#97cbed','#a7dcff','#dfefff','#fff7e2','#fffde2']
  ][level]:[
    ['#cb6196','#ee76a0','#ff9396','#ffbe86','#ffe093'],
    ['#9a5cb2','#ba64af','#dd6da9','#ff978f','#ffc292'],
    ['#754da7','#9051a8','#ac58ac','#f27d9c','#ffb091']
  ][level]
  let jitter=0
  for (let i=0;i<w;i++) {
    let high=0,low=0
    for(const [u,radius,a,b] of lumps) {
      const dx=(i/w-u)/radius
      const t=Math.sqrt(Math.max(0,1-dx*dx))
      high=Math.max(high,t*a)
      low=Math.max(low,t*b)
    }
    if(r()<.21)jitter=r()*1.1
    if(high<.01) continue
    const t=Math.round(y-high*h+jitter)
    const b=Math.round(y+low*h)
    const flank=.12+Math.sin(i*.11)*.05
    paint(ctx,stacks[0],x+i,t,1,b-t+1)
    paint(ctx,stacks[1],x+i,t+(b-t)*flank,1,(b-t)*(1-flank))
    paint(ctx,stacks[2],x+i,b-low*h*1.4,1,low*h*1.4)
    paint(ctx,stacks[3],x+i,b-low*h*.52,1,low*h*.52+1)
    if(i%15<11)paint(ctx,stacks[4],x+i,b+1,1,1)
  }
  for(let i=0;i<w/8;i++){
    const k=r()
    paint(ctx,stacks[k>.6?4:2],x+r()*w*1.2-w*.08,y+h*(.22+r()*.4),1+r()*w*.13,k>.77?2:1)
  }
}
function panorama() {
  const w=2560,h=w/2, c=surface(w,h), r=random(6452)
  const hx=w*(.5+SUN_X),hy=w*.25,sy=hy-64
  const gradient=c.createLinearGradient(0,hy-340,0,hy)
  for(const [t,col] of [[0,'#3a3391'],[.26,'#6246b8'],[.43,'#9256c7'],[.62,'#e86ab3'],[.77,'#ff8288'],[.91,'#ffad65'],[1,'#ffe692']])gradient.addColorStop(t,col)
  paint(c,gradient,0,0,w,h)
  for(let i=0;i<360;i++){
    const x=r()*w,y=hy-92-r()*240
    paint(c,'#ffdaef',x,y,1,1)
    if(i%32===0){paint(c,'#ffdaef90',x-1,y,3,1);paint(c,'#ffdaef90',x,y-1,1,3)}
  }
  for(let i=0;i<3;i++){
    const grad=c.createRadialGradient(hx,sy,5,hx,sy,[228,130,72][i])
    grad.addColorStop(0,['#ff9d48','#ffcc49','#fffa87'][i])
    grad.addColorStop(1,'rgba(255,157,50,0)')
    paint(c,grad,hx-250,sy-250,500,500)
  }
  const disk=c.createLinearGradient(hx,sy-50,hx,sy+50)
  disk.addColorStop(0,'#fffde0')
  disk.addColorStop(.48,'#fff9a2')
  disk.addColorStop(.74,'#ffdc58')
  disk.addColorStop(1,'#ff865c')
  const R=48
  for(let dy=-R;dy<R;dy++) {
    const half=Math.round(Math.sqrt(R*R-dy*dy))
    if(dy>2 && dy%8<Math.min(5,1+Math.floor(dy/11)))continue
    paint(c,disk,hx-half,sy+dy,2*half,1)
  }
  for(let i=0;i<88;i++){
    const x=r()*w,y=hy-24-r()*238
    const width=30+r()*183
    if (Math.abs(x+width/2-hx)<width*.5+73 && y>sy-92) continue
    cloud(c,r,x,y,width,2+r()*Math.min(34,(hy-y)*.21),y<hy-177?2:y<hy-112?1:0)
  }
  cloud(c,r,hx-246,sy-31,143,18,1)
  cloud(c,r,hx+84,sy-50,149,19,1)
  cloud(c,r,hx+39,sy+21,103,6,0)
  for(let j=0;j<2;j++){
    let rough=0
    for(let i=0;i<w;i++){
      const a=(i/w-.5)*TAU
      const mountains=clamp((-Math.sin(a)+.14)*3)
      rough=rough*.91+(r()-.5)*2
      const ridge=mountains*(26+Math.sin(a*7)*12+Math.sin(a*28)*5+Math.abs(Math.sin(a*52))*4+rough)*(j?.58:1)
      if(ridge>1)paint(c,j?'#c07b9c':'#ec92a2',i,hy-ridge,1,ridge+5)
    }
  }
  for(let i=0;i<5;i++){
    const offset=[-1020,-775,-620,-250,-75][i]
    const size=[230,105,170,135,81][i]
    for(let j=0;j<Math.round(size/5);j++) {
      const left=r()*size
      const x=hx+offset+left
      const ht=7+Math.round(r()*(40-Math.abs(2*left/size-1)*30))
      const bw=4+Math.floor(r()*9)
      const base=i===4?'#bb7396':'#96639b'
      paint(c,base,x,hy-ht,bw,ht+2)
      paint(c,'#e89696',x+bw-2,hy-ht,2,ht)
      if(j%4===0){
        paint(c,base,x+1,hy-ht-4,bw-3,5)
        paint(c,base,x+bw/2,hy-ht-10,1,10)
      }
      for(let k=3;k<ht-2;k+=4)
        if(r()<.5)paint(c,'#ffd09d',x+1,hy-ht+k,r()*bw*.6,1)
    }
  }
  paint(c,'#e7939b',0,hy,w,h/2)
  const m=texture(c,false)
  m.wrapS=T.RepeatWrapping
  return m
}

function noon(){
  const w=2560,h=1280,c=surface(w,h),r=random(9204)
  const mid=h/2
  const sky=c.createLinearGradient(0,mid-390,0,mid+15)
  for(const [u,color] of [[0,'#2254ad'],[.25,'#2280cd'],[.55,'#35b7e5'],[.77,'#66d7ed'],[.96,'#c2f1ee'],[1,'#ffedc2']])sky.addColorStop(u,color)
  paint(c,sky,0,0,w,h)
  const sx=1490,sy=mid-146
  const g=c.createRadialGradient(sx,sy,9,sx,sy,206)
  g.addColorStop(0,'#fffdee');g.addColorStop(.23,'#fffaac77');g.addColorStop(1,'#fff7ac00')
  paint(c,g,sx-220,sy-220,440,440)
  for(let j=-26;j<=26;j++){
    const dx=Math.round(Math.sqrt(26*26-j*j))
    paint(c,'#fffce8',sx-dx,sy+j,2*dx,1)
  }
  for(let i=0;i<84;i++){
    const x=r()*w,y=mid-20-r()*251,width=34+r()*181
    if(Math.abs(x+width*.5-sx)<width*.5+31&&Math.abs(y-sy)<79)continue
    cloud(c,r,x,y,width,(4+43*r())*(1-(y-(mid-260))*.0027),y<mid-185?2:y<mid-102?1:0,true)
  }
  for(let j=0;j<3;j++){
    let off=0
    for(let i=0;i<w;i++){
      const a=(i/w-.5)*TAU,fac=clamp((-Math.sin(a)+.15)*3)
      off=.95*off+(r()-.5)*2.2
      const ridge=fac*(26+13*Math.sin(a*7)+5*Math.sin(a*28)+4*Math.abs(Math.sin(a*52))+off)*(1-.31*j)
      if(ridge>1)paint(c,['#a9d9d7','#88bfd0','#7aa0c5'][j],i,mid-ridge,1,ridge+6)
    }
  }
  for(let i=0;i<110;i++){
    const x=600+r()*761,y=33*r()+7
    const hue=r()>.5?'#8fbed7':'#8dadc2'
    paint(c,hue,x,mid-y,9,y)
    paint(c,'#f7e7ce',x,mid-y,3,y)
    if(i%3===0)paint(c,hue,x+4,mid-y-9,1,12)
  }
  paint(c,'#a5e3e9',0,mid,w,h/2)
  const pano=texture(c,false)
  pano.wrapS=T.RepeatWrapping
  return pano
}

// Two repeating layers. The first channel is the cloud ceiling, the second
// the rain veil below it. Scalloped silhouettes keep hard pixel edges.
function cloudBank(){
  const w=1536,h=192,data=new Uint8Array(w*h*2)
  const heads=[[],[],[],[]]
  for(let layer=0;layer<heads.length;layer++){
    const count=21+layer*16
    for(let i=0;i<count;i++){
      const a=i*239.417+layer*37
      const x=w*(i+.31*Math.sin(a))/count
      const r=w*(.89+.22*Math.cos(a*7))/count
      const height=5+(.5+.5*Math.sin(a*2.1))*(17-layer*3)
      const y=29+layer*14+6*Math.sin(a*.11)+6*Math.cos(x*TAU*9/w)
      for(let u=Math.floor(x-r);u<=Math.ceil(x+r);u++){
        const k=(u+w)%w
        const edge=y-height*Math.sqrt(Math.max(0,1-((u-x)/r)**2))
        heads[layer][k]=Math.min(heads[layer][k]??h,Math.round(edge))
      }
    }
  }
  for(let i=0;i<w;i++){
    const a=i*TAU/w
    const veil=.43+.3*Math.sin(17*a)+.17*Math.cos(49*a)+.18*Math.sin(151*a)
    const grain=.035*Math.cos(276*a)
    for(let j=0;j<h;j++){
      const k=(j*w+i)*2
      let v=0
      for(let layer=0;layer<4;layer++){
        const d=j-heads[layer][i]
        if(d>=0)v+=d<2?.04:d<6?.105:.225
      }
      data[k]=Math.round(255*clamp(v+.035*j/h+(v?grain:0)))
      data[k+1]=Math.round(255*clamp(veil))
    }
  }
  const map=new T.DataTexture(data,w,h,T.RGFormat)
  map.wrapS=T.RepeatWrapping
  map.needsUpdate=true
  return map
}

function bannerFlight(){
  const c=surface(154,28)
  const rect=(x,y,w,h,col)=>paint(c,col,x,y,w,h)
  const ink='#532446',red='#ec3555',gold='#ffd84f',cream='#fff6cd',sea='#105780'
  rect(40,15,16,1,ink)
  for(let k=0;k<6;k++){
    rect(50+k,14-k,1,1,ink)
    rect(50+k,15+k,1,1,ink)
  }
  rect(56,7,95,17,ink)
  rect(57,8,93,15,cream)
  rect(57,8,93,2,red)
  rect(57,21,93,2,sea)
  letters(c,'AZURE 96.4 FM',103,12,1,sea,{align:'center',bold:0,spacing:1})
  rect(4,5,2,17,'#502955a0')
  rect(3,9,4,9,'#fff8d5bf')
  rect(4,13,5,3,ink)
  rect(7,11,24,8,ink)
  rect(9,10,14,2,red)
  rect(13,7,10,5,sea)
  rect(15,7,4,4,cream)
  rect(12,6,11,2,ink)
  rect(9,12,21,5,red)
  rect(10,12,20,1,gold)
  rect(9,14,21,2,cream)
  rect(26,12,12,5,red)
  rect(30,15,10,2,ink)
  rect(37,7,4,10,red)
  rect(39,6,4,7,red)
  rect(34,12,11,2,ink)
  rect(11,4,23,3,ink)
  rect(12,4,19,2,red)
  rect(15,3,14,1,cream)
  rect(26,6,1,7,ink)
  rect(15,16,20,3,ink)
  rect(17,16,15,2,gold)
  for(const x of [12,21]){
    rect(x,18,1,4,ink)
    rect(x-1,21,3,3,ink)
  }
  return texture(c,false)
}

export function buildSky(scene) {
  const day=panorama()
  const mat=new T.ShaderMaterial({
    uniforms:{noon:{value:day},sunny:{value:0},backdrop:{value:day},midnight:{value:day},dusk:{value:0},axes:{value:new T.Matrix3()}, slope:{value:new T.Vector2()}},
    depthWrite:false, depthTest:false,
    vertexShader:'varying vec2 pt;void main(){pt=position.xy;gl_Position=vec4(pt,1.,1.);}',
    fragmentShader:[
      'precision highp float;uniform sampler2D backdrop,midnight,noon;uniform float dusk,sunny;uniform mat3 axes;uniform vec2 slope;varying vec2 pt;',
      'uniform sampler2D rainClouds,flight;uniform float skyTime,storm;',
      'void main(){vec3 ray=normalize(axes*vec3(pt*slope,-1.));',
      'vec2 uv=vec2(0.5+atan(ray.x,-ray.z)/6.283185,0.5+asin(ray.y)/3.141593);',
      'vec2 center=vec2(.537,.55+.0125*dusk);',
      'vec2 offset=uv-center;',
      'float disk=1.-smoothstep(.038,.054,length(offset*vec2(2.,1.)));',
      'float radius=mix(48.,43.,dusk);',
      'vec2 day=uv+disk*(offset*(48./radius-1.)-vec2(0.,.0125*dusk));',
      'vec2 night=uv+disk*(offset*(43./radius-1.)+vec2(0.,.0125*(1.-dusk)));',
      'gl_FragColor=mix(mix(texture2D(backdrop,day),texture2D(noon,uv),sunny),texture2D(midnight,night),dusk);',
      `if(uv.y>.497){
        float alt=max(0.,uv.y-.5);
        if(storm>.001){
          vec2 layer=vec2(uv.x-skyTime*.0023,min(.998,alt*7.));
          float ceilDepth=texture2D(rainClouds,layer).r;
          float rainSheets=texture2D(rainClouds,vec2(uv.x-alt*.15-skyTime*.0042,layer.y)).g;
          float foggy=rainSheets*(1.-smoothstep(.003,.04,alt));
          vec3 horizon=mix(vec3(.98,.55,.56),vec3(.65,.8,.88),sunny);
          horizon=mix(horizon,vec3(.55,.32,.57),dusk);
          vec3 top=mix(vec3(.39,.32,.58),vec3(.25,.4,.62),sunny);
          top=mix(top,vec3(.105,.09,.24),dusk);
          vec3 cloud=mix(horizon,top,ceilDepth);
          cloud+=vec3(.07,.09,.12)*foggy+vec3(.026,.038,.074)*rainSheets;
          float cover=mix(.24+.34*foggy,.987,smoothstep(.001,.027,alt));
          gl_FragColor.rgb=mix(gl_FragColor.rgb,sRGBTransferEOTF(vec4(cloud,1.)).rgb,storm*cover);
        }
        if(sunny>.01&&storm<.98){
          float centerX=.571-skyTime*.0029;
          vec2 o=vec2(fract(uv.x-centerX+.5)-.5,uv.y-.545-.002*sin(skyTime*.27));
          o.y+=.0011*sin(o.x*401.-skyTime*7.)*smoothstep(-.009,.024,o.x);
          vec2 a=o*vec2(22.,60.)+.5;
          if(all(greaterThanEqual(a,vec2(0.)))&&all(lessThan(a,vec2(1.)))){
            vec4 plane=texture2D(flight,a);
            gl_FragColor.rgb=mix(gl_FragColor.rgb,plane.rgb,plane.a*sunny*(1.-storm)*.92);
          }
        }
      }`,
      '#include <colorspace_fragment>',
      '}'
    ].join('\n')
  })
  mat.uniforms.rainClouds={value:day}
  mat.uniforms.flight={value:day}
  mat.uniforms.storm={value:0}
  mat.uniforms.skyTime={value:0}
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),mat)
  mesh.frustumCulled=false
  mesh.renderOrder=-1000
  scene.add(mesh)
  return (camera,dusk,sunny=mat.uniforms.sunny.value,time=mat.uniforms.skyTime.value,rain=mat.uniforms.storm.value)=>{
    mat.uniforms.skyTime.value=time
    mat.uniforms.storm.value=rain
    if(rain>0&&mat.uniforms.rainClouds.value===day)mat.uniforms.rainClouds.value=cloudBank()
    if(sunny>0&&mat.uniforms.flight.value===day)mat.uniforms.flight.value=bannerFlight()
    if(sunny>.001&&mat.uniforms.noon.value===day)mat.uniforms.noon.value=noon()
    mat.uniforms.sunny.value=sunny
    if(dusk&&mat.uniforms.midnight.value===day)mat.uniforms.midnight.value=moonPanorama()
    mat.uniforms.dusk.value=dusk
    const k=Math.tan(camera.fov*PI/360)
    mat.uniforms.slope.value.set(k*camera.aspect,k)
    mat.uniforms.axes.value.setFromMatrix4(camera.matrixWorld)
  }
}

// A short ring of decals follows the distance actually travelled on the beach.
// Its positions and fade times never feed back into the simulation.
function sandTracks(scene){
  const count=72
  const sheet=surface(32,32)
  const sole=['...######...','..########..','.##########.','############','############','############','.###########','.###########','..##########','..##########','...########.','....######..','....######..','...########.','...########.','...########.','....######..']
  for(let y=0;y<sole.length;y++)for(let x=0;x<12;x++){
    if(sole[y][x]!=='.'){
      paint(sheet,y===0||y===13?'#86515b':y===16?'#ffe1a0':y%3===1?'#da8c67':'#b76457',2+x,2+Math.floor(y*1.68),1,2)
    }
  }
  paint(sheet,'#b4685b',17,0,14,32)
  for(let q=0;q<8;q++){
    paint(sheet,'#da926d',18,q*4,5,2)
    paint(sheet,'#da926d',25,q*4+1,5,2)
  }
  const geo=new T.BufferGeometry()
  const xyz=new T.BufferAttribute(new Float32Array(count*12),3)
  const uv=new T.BufferAttribute(new Float32Array(count*8),2)
  const tint=new T.BufferAttribute(new Float32Array(count*16).fill(1),4)
  const indices=[]
  for(let i=0;i<count;i++){
    const j=i*4
    indices.push(j,j+1,j+2,j,j+2,j+3)
  }
  geo.setIndex(indices)
  geo.setAttribute('position',xyz)
  geo.setAttribute('uv',uv)
  geo.setAttribute('color',tint)
  const mat=new T.MeshBasicMaterial({map:texture(sheet,false),transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide})
  mat.forceSinglePass=true
  const mesh=new T.Mesh(geo,mat)
  mesh.frustumCulled=false
  mesh.visible=false
  scene.add(mesh)
  const birth=new Float32Array(count).fill(-100)
  const maxAge=new Float32Array(count)
  let index=0,prevX=0,prevZ=0,progress=0,side=1,previousTime=0,wear=0
  function print(x,z,nx,nz,time,tire){
    const w=tire?.135:.112,h=tire?.55:.21
    let j=index*4
    birth[index]=time
    maxAge[index]=(tire?6:9)*clamp((55-x)*.22,.22,1)
    for(let k=0;k<4;k++,j++){
      const a=k===0||k===3?-1:1,b=k<2?-1:1
      xyz.setXYZ(j,x+nx*b*h-nz*a*w,.042,z+nz*b*h+nx*a*w)
      uv.setXY(j,(tire?.75:.25)+a*.235*(tire?1:side),b<0?.01:.99)
    }
    index=(index+1)%count
    xyz.needsUpdate=uv.needsUpdate=true
  }
  return (time,rain,p)=>{
    if(!p)return
    // A shower washes old prints away even if the rain stops before they fade.
    if(time<previousTime){birth.fill(-100);progress=0}
    wear+=Math.max(0,time-previousTime)*(1+rain*2)
    previousTime=time
    const dx=p.x-prevX,dz=p.z-prevZ,step=Math.hypot(dx,dz)
    prevX=p.x;prevZ=p.z
    if(step>3||p.swim||p.rollTime>0||p.kind==='boat'||p.height>.1||p.x<18.8||p.x>54||Math.abs(p.z)<9.5||Math.abs(p.z)>400){
      progress=0
    }else if(step>.001){
      const gap=p.onFoot?.69+clamp(p.speed/8)*.25:.97
      progress+=step
      while(progress>=gap){
        progress-=gap
        const nx=dx/step,nz=dz/step
        if(p.onFoot){
          const along=progress+.17
          print(p.x-nx*along-nz*side*.15,p.z-nz*along+nx*side*.15,nx,nz,wear,false)
          side=-side
        }else{
          const bike=p.kind==='bike'
          const rx=Math.sin(p.yaw),rz=-Math.cos(p.yaw)
          const rear=bike?.92:1.49
          const lanes=bike?0:.76
          const x=p.x-nx*progress-rx*rear,z=p.z-nz*progress-rz*rear
          print(x-rz*lanes,z+rx*lanes,nx,nz,wear,true)
          if(!bike)print(x+rz*lanes,z-rx*lanes,nx,nz,wear,true)
        }
      }
    }
    const newest=(index+count-1)%count
    mesh.visible=wear-birth[newest]<9&&Math.abs(p.x-36)<65
    if(!mesh.visible)return
    for(let i=0;i<count;i++){
      const age=wear-birth[i]
      const opacity=.57*clamp((maxAge[i]-age)*.5)
      for(let j=0;j<4;j++)tint.setW(i*4+j,opacity)
    }
    tint.needsUpdate=true
  }
}

export function buildWater(scene) {
  const tracks=sandTracks(scene)
  const m=new T.ShaderMaterial({
    uniforms:{t:{value:0},dusk:{value:0},sunny:{value:0},rain:{value:0}},
    vertexShader:'varying vec3 p;void main(){vec4 v=modelMatrix*vec4(position,1.);p=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}',
    fragmentShader:[
      'varying vec3 p;uniform float t,dusk,sunny,rain;',
      'float hash(vec2 p){ vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+31.32);return fract((q.x+q.y)*q.z); }',
      'void main(){',
      ' vec3 eye=p-cameraPosition;vec3 ray=normalize(eye);float dist=length(eye.xz);',
      ' float row=floor(p.x*2.1+sin(p.z*.41+t)*.65+t*1.2);',
      ' float v=hash(vec2(row,floor(p.z*.41+.5*sin(t+row))));',
      ' float light=dot(normalize(ray.xz),normalize(vec2(.235+.33*sunny,-1.)));',
      ' float flash=pow(max(0.,light),36.)*(1.-.83*rain);',
      ' vec3 c=mix(vec3(.035,.58,.67),vec3(.10,.25,.54),smoothstep(54.,155.,p.x));',
      ' c+=vec3(.05,.1,.13)*(v-.5)*1.4;',
      ' c=mix(c,vec3(1.,.49,.54),.6*flash);',
      ' if(v>.965 || flash>.15 && v>1.-flash*.67)c=mix(vec3(.53,.98,1.),vec3(1.,.92,.59),flash);',
      ' float edge=55.+sin(p.z*.19+t)*.6+sin(p.z*.32-t*1.5)*.49;',
      ' if(p.x<edge)discard;',
      ' if(p.x<edge+1.25 || mod(p.x-edge+t*1.2,7.)<.33&&v>.35)c=vec3(.91,1.,.95);',
      ' c=mix(c,vec3(.92,.57,.64),smoothstep(82.,438.,dist)*.87);',
      ' if(sunny>0.){',
      '   vec3 noon=mix(vec3(.046,.77,.76),vec3(.078,.465,.74),smoothstep(62.,235.,p.x));',
      '   noon+=vec3(.14,.22,.19)*(v-.54)+vec3(.19,.19,.28)*flash;',
      '   if(v>.958 || flash>.09&&v>1.-flash*.79||p.x<edge+1.25||mod(p.x-edge+t*1.2,7.)<.32&&v>.35)noon=vec3(.75,.99,.98);',
      '   c=mix(c,mix(noon,vec3(.56,.93,.96),smoothstep(89.,454.,dist)),sunny);',
      ' }',
      ' if(dusk>0.){',
      '   vec3 n=mix(vec3(.03,.35,.47),vec3(.052,.085,.26),smoothstep(54.,145.,p.x));',
      '   n+=vec3(.09,.13,.25)*(v-.5)+vec3(.13,.16,.29)*flash;',
      '   if(v>.982 || flash>.06&&v>1.-flash*.77)n=mix(vec3(.19,.67,.81),vec3(.9,1.,.98),flash);',
      '   if(p.x<edge+1.25 || mod(p.x-edge+t*1.2,7.)<.33&&v>.35)n=vec3(.31,.82,.92);',
      '   n=mix(n,vec3(.267,.211,.46),smoothstep(82.,438.,dist)*.95);',
      '   c=mix(c,n,dusk);',
      ' }',
      `if(dist<95.){
         vec2 tide=p.xz*vec2(.32,.43);
         float shimmer=sin(t*3.1+hash(floor(tide))*6.283);
         float sparkle=smoothstep(.88,1.,shimmer)*step(.914,v);
         c+=sparkle*vec3(.44,.47,.37)*(1.-rain)*(1.-smoothstep(60.,95.,dist));
         if(dusk>.01&&abs(p.z)<39.){
           vec2 away=p.xz-vec2(83.,-18.);
           vec2 dir=normalize(cameraPosition.xz-vec2(83.,-18.));
           float span=abs(away.x*dir.y-away.y*dir.x+(v-.5)*4.);
           float lobe=(1.-smoothstep(4.,15.,span))*smoothstep(-2.,6.,dot(away,dir));
           lobe*=1.-smoothstep(16.,48.,length(away));
           vec3 tint=mix(vec3(.13,.66,.76),vec3(1.,.18,.37),.5+.5*sin(span*.6+t*.6));
           c+=dusk*lobe*tint*(.1+v*v*.73);
         }
         if(rain>.01&&dist<35.){
           vec2 cell=p.xz*1.23;
           vec2 seed=vec2(hash(floor(cell)),hash(floor(cell.yx)*1.3));
           float phase=fract(t*1.65+seed.x);
           float radius=length(fract(cell)-.5-(seed-.5)*.34);
           float ring=1.-smoothstep(.006,.052,abs(radius-phase*.31));
           c+=rain*ring*(1.-phase)*vec3(.28,.31,.32)*(1.-smoothstep(15.,35.,dist));
         }
       }
       if(rain>0.)c=mix(c,c*vec3(.57,.74,.88)+vec3(.053,.05,.065),rain);
       if(rain>0.||dusk>0.)c=sRGBTransferEOTF(vec4(c,1.)).rgb;`,
      ' gl_FragColor=vec4(c,1.);',
      '}'
    ].join('\n')
  })
  const g=new T.PlaneGeometry(4200,4200)
  g.rotateX(-PI/2)
  const water=new T.Mesh(g,m)
  water.position.set(2090,.058,0)
  scene.add(water)
  return (time,dusk,sunny=0,rain=0,p) => {
    tracks(time,rain,p)
    m.uniforms.sunny.value=sunny
    m.uniforms.t.value=time
    m.uniforms.dusk.value=dusk
    m.uniforms.rain.value=rain
  }
}
