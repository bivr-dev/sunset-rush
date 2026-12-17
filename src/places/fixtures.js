import {chalk,night,ink,metal,sun,ice,bark,sign} from './studio.js'
import {retail,shopDetails} from './retail.js'
import {palm,atm} from './objects.js'
import {leisure,nightlife} from './leisure.js'
import {living} from './living.js'
import {civicDetails,service} from './service.js'

function counter(s,room,o){
  const {x,z,w,d}=o,{color,id}=room.place
  const {box,panel,glow,post}=s
  const surface=['club','arcade','shop','arms'].includes(id)?night:chalk
  const base=['bank','diner'].includes(id)?bark:0x3b465f
  box(x,.015,z,w-.22,.16,d-.18,ink)
  box(x,.15,z,w-.06,.69,d-.08,base)
  box(x,.84,z,w,.042,d,color)
  box(x,.882,z,w,.103,d,surface)
  for(let j=-14;j<=14;j++)box(x+.119*j,.21,z+d*.5-.037,.047,.57,.034,night)
  box(x,.14,z+d*.5-.01,w-.07,.062,.039,color)
  box(x,.271,z+.565,1.64,.49,.14,ink)
  panel(sign(s,room.place.brand,color),x,.287,z+.64,1.59,.45)
  glow(x,.7,z+.74,color,2.18,.44)
  const rx=x-1.05
  box(rx,.985,z,.65,.17,.48,metal)
  box(rx,1.15,z-.08,.57,.34,.24,ink)
  box(rx,1.192,z+.05,.49,.25,.061,0x485879)
  box(rx,1.23,z+.09,.22,.058,.034,ice)
  box(rx,1.485,z-.12,.28,.075,.06,chalk)
  const bell=x+.63
  post(bell,.985,z+.19,.129,.038,night)
  post(bell,1.023,z+.19,.11,.082,sun,.064)
  post(bell,1.105,z+.19,.028,.03,chalk)
}

const models={...retail,...leisure,...living,...service,palm,atm}
export function furnish(s,room,save){
  shopDetails(s,room)
  nightlife(s,room)
  civicDetails(s,room)
  for(const o of room.fixtures){
    const {type}=o
    if(type==='counter')counter(s,room,o)
    else if(!['staff','dj','dancer','mannequin'].includes(type))models[type](s,o,room,save)
  }
}
