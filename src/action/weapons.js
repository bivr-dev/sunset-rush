import {clamp} from '../world.js'

export const weapons=[
  {id:'fists',name:'맨손',price:0,capacity:0,ammoPrice:0,range:2.2,reload:0,damage:21,enemy:9,interval:.32,muzzle:0},
  {id:'pistol',name:'코발트 권총',price:280,capacity:12,ammoPrice:45,range:53,reload:1.05,damage:34,enemy:11,interval:.284,muzzle:.81,spread:.006,kick:.45,noise:38},
  {id:'smg',name:'벡터 기관단총',price:820,capacity:30,ammoPrice:90,range:40,reload:1.55,damage:17,enemy:7,interval:.093,muzzle:.96,spread:.012,kick:.30,noise:44},
  {id:'shotgun',name:'선더 산탄총',price:570,capacity:6,ammoPrice:60,range:23,reload:1.9,damage:15,enemy:18,interval:.77,muzzle:1.15,spread:.099,kick:.95,noise:55,pellets:7},
  {id:'silver',name:'실버 릴 소총',reward:true,capacity:5,ammoPrice:118,range:88,reload:2.24,damage:101,enemy:32,interval:1.08,muzzle:1.39,spread:.0022,kick:1,noise:62}
]
const byId=new Map(weapons.map(w=>[w.id,w]))
export const spec=id=>byId.get(id)
const valid=(v,max,fallback)=>Number.isFinite(v)?clamp(Math.round(v),0,max):fallback

export function initCombat(save,raw={}){
  const ammo={}
  for(const w of weapons){
    const item=raw?.ammo?.[w.id]
    if(!w.capacity||!item||typeof item!=='object'||Array.isArray(item))continue
    ammo[w.id]={clip:valid(item.clip,w.capacity,0),reserve:valid(item.reserve,w.capacity*8,0)}
  }
  save.hp=valid(raw?.hp,100,100)
  save.armor=valid(raw?.armor,100,0)
  save.weapon=typeof raw?.weapon==='string'&&Object.hasOwn(ammo,raw.weapon)?raw.weapon:'fists'
  save.ammo=ammo
  return save
}
