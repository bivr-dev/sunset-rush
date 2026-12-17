import * as T from 'three'
import {surface,texture,paint,polygon} from './art.js'
import {TAU,PI,random,clamp} from './world.js'
import {moonPanorama} from './moon.js'

const SUN_X = .037
function cloud(ctx, r, x, y, w, h, level) {
  const lumps = []
  for(let i=0;i<16;i++) {
    const u=r()*.93+.03
    lumps.push([u,.04+r()*.18,(.3+.7*r())*Math.sin(PI*u)**.67,.1+r()*.21])
  }
  const stacks = [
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

export function buildSky(scene) {
  const day=panorama()
  const mat=new T.ShaderMaterial({
    uniforms:{backdrop:{value:day},midnight:{value:day},dusk:{value:0},axes:{value:new T.Matrix3()}, slope:{value:new T.Vector2()}},
    depthWrite:false, depthTest:false,
    vertexShader:'varying vec2 pt;void main(){pt=position.xy;gl_Position=vec4(pt,1.,1.);}',
    fragmentShader:[
      'precision highp float;uniform sampler2D backdrop,midnight;uniform float dusk;uniform mat3 axes;uniform vec2 slope;varying vec2 pt;',
      'void main(){vec3 ray=normalize(axes*vec3(pt*slope,-1.));',
      'vec2 uv=vec2(0.5+atan(ray.x,-ray.z)/6.283185,0.5+asin(ray.y)/3.141593);',
      'vec2 center=vec2(.537,.55+.0125*dusk);',
      'vec2 offset=uv-center;',
      'float disk=1.-smoothstep(.038,.054,length(offset*vec2(2.,1.)));',
      'float radius=mix(48.,43.,dusk);',
      'vec2 day=uv+disk*(offset*(48./radius-1.)-vec2(0.,.0125*dusk));',
      'vec2 night=uv+disk*(offset*(43./radius-1.)+vec2(0.,.0125*(1.-dusk)));',
      'gl_FragColor=mix(texture2D(backdrop,day),texture2D(midnight,night),dusk);',
      '#include <colorspace_fragment>',
      '}'
    ].join('\n')
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),mat)
  mesh.frustumCulled=false
  mesh.renderOrder=-1000
  scene.add(mesh)
  return (camera,dusk)=>{
    if(dusk&&mat.uniforms.midnight.value===day)mat.uniforms.midnight.value=moonPanorama()
    mat.uniforms.dusk.value=dusk
    const k=Math.tan(camera.fov*PI/360)
    mat.uniforms.slope.value.set(k*camera.aspect,k)
    mat.uniforms.axes.value.setFromMatrix4(camera.matrixWorld)
  }
}

export function buildWater(scene) {
  const m=new T.ShaderMaterial({
    uniforms:{t:{value:0},dusk:{value:0}},
    vertexShader:'varying vec3 p;void main(){vec4 v=modelMatrix*vec4(position,1.);p=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}',
    fragmentShader:[
      'varying vec3 p;uniform float t,dusk;',
      'float hash(vec2 p){ vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+31.32);return fract((q.x+q.y)*q.z); }',
      'void main(){',
      ' vec3 eye=p-cameraPosition;vec3 ray=normalize(eye);float dist=length(eye.xz);',
      ' float row=floor(p.x*2.1+sin(p.z*.41+t)*.65+t*1.2);',
      ' float v=hash(vec2(row,floor(p.z*.41+.5*sin(t+row))));',
      ' float light=dot(normalize(ray.xz),normalize(vec2(.235,-1.)));',
      ' float flash=pow(max(0.,light),36.);',
      ' vec3 c=mix(vec3(.035,.58,.67),vec3(.10,.25,.54),smoothstep(54.,155.,p.x));',
      ' c+=vec3(.05,.1,.13)*(v-.5)*1.4;',
      ' c=mix(c,vec3(1.,.49,.54),.6*flash);',
      ' if(v>.965 || flash>.15 && v>1.-flash*.67)c=mix(vec3(.53,.98,1.),vec3(1.,.92,.59),flash);',
      ' float edge=55.+sin(p.z*.19+t)*.6+sin(p.z*.32-t*1.5)*.49;',
      ' if(p.x<edge)discard;',
      ' if(p.x<edge+1.25 || mod(p.x-edge+t*1.2,7.)<.33&&v>.35)c=vec3(.91,1.,.95);',
      ' c=mix(c,vec3(.92,.57,.64),smoothstep(82.,438.,dist)*.87);',
      ' if(dusk>0.){',
      '   vec3 n=mix(vec3(.03,.35,.47),vec3(.052,.085,.26),smoothstep(54.,145.,p.x));',
      '   n+=vec3(.09,.13,.25)*(v-.5)+vec3(.13,.16,.29)*flash;',
      '   if(v>.982 || flash>.06&&v>1.-flash*.77)n=mix(vec3(.19,.67,.81),vec3(.9,1.,.98),flash);',
      '   if(p.x<edge+1.25 || mod(p.x-edge+t*1.2,7.)<.33&&v>.35)n=vec3(.31,.82,.92);',
      '   n=mix(n,vec3(.267,.211,.46),smoothstep(82.,438.,dist)*.95);',
      '   c=sRGBTransferEOTF(vec4(mix(c,n,dusk),1.)).rgb;',
      ' }',
      ' gl_FragColor=vec4(c,1.);',
      '}'
    ].join('\n')
  })
  const g=new T.PlaneGeometry(4200,4200)
  g.rotateX(-PI/2)
  const water=new T.Mesh(g,m)
  water.position.set(2090,.058,0)
  scene.add(water)
  return (time,dusk) => {m.uniforms.t.value=time;m.uniforms.dusk.value=dusk}
}
