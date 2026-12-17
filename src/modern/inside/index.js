import * as T from 'three'
import {loadWardrobe} from '../people/index.js'
import {receive} from '../facades/video.js'
import {surfaces,atelier} from './surfaces.js'
import {suite,palette,lightRoom} from './suite.js'
import {polishedFloor} from './wax.js'
import {releaseOnLoss} from '../../graphics-recovery.js'

const contexts=new WeakMap()

export async function createInside({renderer,scene,game,settings}){
  const [maps,dress,feed]=await Promise.all([surfaces(renderer),loadWardrobe(),receive(renderer)])
  const fleet=scene.getObjectByName('Modern road vehicles')
  const display=(kind,color,options)=>{
    const model=fleet.userData.createDisplayCar(kind,color,options)
    model.traverse(o=>{
      if(o.isMesh&&!o.material?.transparent){o.castShadow=true;o.receiveShadow=true}
    })
    return model
  }
  const ctx={scene,game,settings,surfaces:maps,display,dress,feed}
  contexts.set(renderer,ctx)
  releaseOnLoss(renderer,()=>{
    ctx.floorBuffer?.dispose()
    ctx.floorBuffer=null
  })
}

export function interiors(renderer){
  return contexts.get(renderer)
}

export function stageInterior(renderer,scene,legacy,room,save,build=suite){
  const ctx=interiors(renderer)
  if(!ctx)return
  const s=atelier(ctx,room)
  const look=palette(room,save)
  build(s,room,look,ctx,save)
  lightRoom(s,room,look,ctx)
  const gloss=polishedFloor(ctx,s,room)
  s.finish()
  s.root.visible=false
  scene.add(s.root)
  const backdrop=new T.Color(look.night?0x0a1039:look.sunset?0xa071af:0x88b7ed)
  const hidden=[]
  function render(camera,time,state){
    if(!ctx.settings.modern)return renderer.render(scene,camera)
    s.tick(time,state)
    hidden.length=0
    for(const obj of legacy)if(obj.visible){obj.visible=false;hidden.push(obj)}
    const {background,environment,environmentIntensity}=scene
    const {toneMapping,toneMappingExposure}=renderer
    const refresh=renderer.shadowMap.needsUpdate
    let revert
    try{
      s.root.visible=true
      scene.background=backdrop
      scene.environment=ctx.scene.environment
      scene.environmentIntensity=look.dark?.132:.298
      renderer.shadowMap.needsUpdate=true
      renderer.toneMapping=T.ACESFilmicToneMapping
      renderer.toneMappingExposure=1.011
      camera.updateMatrixWorld()
      revert=ctx.dress(scene,camera,ctx.settings.detail===0,time,null,look.night?.62:look.sunset?.38:.19,0)
      gloss?.(scene,camera,time,renderer)
      renderer.render(scene,camera)
    }finally{
      revert?.()
      s.root.visible=false
      for(const obj of hidden)obj.visible=true
      scene.background=background
      scene.environment=environment
      scene.environmentIntensity=environmentIntensity
      renderer.shadowMap.needsUpdate=refresh
      renderer.toneMapping=toneMapping
      renderer.toneMappingExposure=toneMappingExposure
    }
  }
  return {render,dispose(){
    scene.remove(s.root)
    s.dispose()
  }}
}
