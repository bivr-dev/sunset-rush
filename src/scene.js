import * as T from 'three'
import {buildSky,buildWater} from './sky.js'
import {buildStreets} from './streets.js'
import {manual} from './platform.js'
import {createNight} from './night.js'
export function createScene(settings={}) {
  const scene=new T.Scene()
  scene.fog=new T.FogExp2(0xffb090,.0046)
  const sunset=scene.fog.color.clone(),midnight=new T.Color(0x443775),noon=new T.Color(0xa5e3e9)
  let night
  const camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.09,620)
  const canvas=document.querySelector('#view')
  let renderer
  try{
    renderer=new T.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:manual,powerPreference:'high-performance'})
  }catch(error){
    const loading=document.querySelector('#loading')
    loading.innerHTML='<b>SUNSET RUSH</b><p>이 게임을 실행하려면 WebGL 2가 필요합니다.<br>브라우저의 그래픽 가속 설정을 확인한 후 다시 열어 주세요.</p>'
    throw error
  }
  scene.add(new T.HemisphereLight(0xffdfc2,0xbfa7ef,2))
  const sun=new T.DirectionalLight(0xffdca2,2)
  sun.position.set(22,40,-74)
  scene.add(sun)
  const sky=buildSky(scene)
  const water=buildWater(scene)
  buildStreets(scene)
  const size=modern=>{
    const q=settings.detail??1
    const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
    const target=modern?
      Math.min([1088,1728,2560][q]/Math.max(w,h),[640,1008,1500][q]/Math.min(w,h),Math.max(q===2?1.25:1,devicePixelRatio)):
      Math.min([640,960,1440][q]/Math.max(w,h),[400,600,900][q]/Math.min(w,h),devicePixelRatio)
    const width=Math.max(1,Math.round(w*target)),height=Math.max(1,Math.round(h*target))
    return {width,height,w,h}
  }
  const fit=modern=>{
    const {width,height,w,h}=size(modern)
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false)
    canvas.style.imageRendering=modern?'auto':'pixelated'
    camera.aspect=w/h
    camera.updateProjectionMatrix()
  }
  const resize=()=>fit(settings.modern||settings.splitVisible)
  resize()
  window.addEventListener('resize',resize)
  function render(time,dusk,p,cars,rain=0,sunny=0,viewport=null){
    camera.updateMatrixWorld()
    scene.fog.color.copy(sunset).lerp(noon,sunny).lerp(midnight,dusk)
    sky(camera,dusk,sunny,time,rain)
    water(time,dusk,sunny,rain,p)
    if(dusk>0||rain>0){
      night??=createNight(renderer,sky)
      night(scene,camera,time,dusk,p,cars,rain,viewport)
    }else renderer.render(scene,camera)
  }
  return {scene,camera,renderer,render,resize,fit,size}
}
