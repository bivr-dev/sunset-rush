import {layer} from './signoff/pixels.js'
import {harbor} from './signoff/harbor.js'
import {pier} from './signoff/pier.js'
import {comet} from './signoff/comet.js'
import {duo} from './signoff/duo.js'

let render

function ending(){
  const screen=layer()
  const harborView=harbor(),pierView=pier(),car=comet(),friends=duo()
  return t=>{
    harborView(screen,t)
    pierView(screen,t)
    car(screen,t)
    friends(screen,t)
    return screen.canvas
  }
}

export function signoffFrame(seconds=0){
  render??=ending()
  return render((seconds%24+24)%24)
}
