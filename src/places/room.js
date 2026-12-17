import {angleDelta, clamp, damp} from '../world.js'
import {homeIds,themes,defaultDecor} from '../estate/state.js'

const counters = {
  store:'편의점 계산대', diner:'음식 주문', arms:'무기와 탄약', wear:'의상 구매',
  arcade:'오락실 카운터', club:'클럽 카운터', dealer:'차량 구매', shop:'수리와 튜닝',
  bank:'은행 창구', clinic:'진료 접수', police:'경찰서 안내'
}

function furnish(id,b,put,spot) {
  const both = fn=>{ for(const side of [-1,1]) fn(side) }
  switch(id){
    case 'store':
      both(s=>{
        put('chiller',s*4,-4.69,3.86,1.29,s)
        put('shelves',s*2.58,-.03,1.11,3.02,s)
      })
      put('newspapers',-5.23,1.55,1.2,2.05)
      put('atm',5.2,1.91,1.27,1.23)
      spot('atm','현금 인출기',4.6,2.97)
      break
    case 'diner':
      both(s=>{
        put('booth',s*4.53,-2.33,3.08,3.32,s)
        put('booth',s*4.53,1.52,3.08,3.32,-s)
      })
      break
    case 'arms':
      both(s=>{
        put('display',s*3.57,-2.3,3.45,1.08,s)
        put('ammo',s*5.52,.95,1.5,2.64,s)
      })
      put('target',-5.63,-4.74,1.35,.57)
      spot('range','하버 사격장',-4.38,-1.05)
      break
    case 'wear':
      both(s=>{
        put('rack',s*4.52,-3.78,3.69,1.36,s)
        put('mannequin',s*2.66,.47,1.31,1.34,s)
        put('stack',s*5.55,1.68,1.42,2.21,s)
      })
      break
    case 'arcade':
      both(s=>{
        for(let i=0;i<3;i++) put('cabinet',s*(2.79+1.17*i),-2.34,1.03,1.24,s<0?i:5-i)
        spot('game','게임 시작',s*3.33,-.97,1.6)
        put('airhockey',s*4.33,1.48,2.76,1.62,s)
        spot('hockey','에어하키',s*2.41,1.48)
      })
      break
    case 'club':
      put('boothDJ',4.62,-2.35,3.94,1.24)
      spot('dj','디제이 부스',4.62,-1.02,1.55)
      put('dj',4.62,-3.62,.72,.64)
      put('bar',-4.46,-2.3,3.57,1.1)
      for(const x of [-6.92,-2.35,2.35,6.92])put('speaker',x,-3.42,1.1,1)
      for(const [x,z,i] of [[-4.46,1.22,0],[-3.39,.6,1],[3.75,1.46,2],[4.86,.96,3]])put('dancer',x,z,.7,.64,i)
      break
    case 'dealer':
      both(s=>put('showcar',s*4.97,-1.36,4.58,5.56,s))
      break
    case 'shop':
      put('lift',-4.95,-1.17,3.36,5.3)
      put('tools',4.78,-3.81,3.9,1.08)
      put('tires',6.2,-.54,2.53,2.12)
      put('drums',3,.05,1.34,1.44)
      break
    case 'bank':
      put('vault',-4.35,-4.65,3,1.15)
      spot('vault','블랙핀 증거 금고',-4.35,-3.19,1.22)
      put('money',-5.79,-1.66,1.85,1.32)
      for(const x of [3.45,5.43]){
        put('atm',x,-3,1.38,1.28)
        spot('atm','현금 인출기',x,-1.78,1.12)
      }
      both(s=>put('rope',s*1.69,.41,.38,3.42))
      break
    case 'clinic':
      put('ward',-4.49,-2.5,3.72,4.32)
      put('meds',4.5,-4.57,3.75,1.1)
      put('seats',4.37,-1.21,3.58,1.07)
      put('palm',-5.97,1.57,1.21,1.23)
      put('water',5.89,1.39,.93,.96)
      break
    case 'police':
      put('desk',-4.36,-1.02,2.55,1.35)
      put('filing',-5.71,-4.46,1.45,1.06)
      put('seats',4.49,-1.04,3.52,1.21)
      put('water',5.91,1.44,.96,1.02)
      put('palm',-5.94,1.57,1.21,1.23)
      break
    case 'flat':
    case 'house':
    case 'villa': {
      const premium=id==='villa',basic=id==='flat'
      const x=basic?-2.9:premium?-5.68:-4.25
      put('bed',x,-3.56,2.7,3.07)
      spot('bed','침대에서 쉬기',x,-1.55)
      put('wardrobe',-x,-4.55,2.6,1.19)
      spot('wardrobe','옷장 열기',-x,-3.13)
      put('keyrack',b.x-.31,2.66,.56,1.46)
      spot('garage','개인 차고',b.x-1.18,2.66)
      put('tv',0,-4.64,2.42,.87)
      put('couch',basic?2.86:3.26,.72,2.78,1.11)
      put('table',basic?2.86:3.26,-.51,1.73,.92)
      put('palm',-b.x+.66,-4.55,1.19,1.26)
      if(basic)put('hiFi',-4.65,1.54,.91,2.56)
      else{
        put('dining',-3.62,1.4,2.63,2.53)
        put('hiFi',-b.x+.65,.98,.95,2.64)
        put('palm',b.x-.67,-4.64,1.14,1.21)
        if(premium){
          put('aquarium',7.96,-.52,1.36,3.28)
          put('palm',-6.32,2.63,1.31,1.28)
        }
      }
      break
    }
  }
}

function homeUpgrades(id,decor,b,put,spot){
  spot('decor','TV · 집 꾸미기',0,-3.56,1.33)
  if(decor.stereo){
    const x=-b.x+(id==='house'?1.602:1.921)
    spot('stereo','오디오 · 방송 선택',x,id==='flat'?1.53:1.012,1.051)
  }
  for(const side of [-1,1]){
    const key=side<0?'bench':'fridge'
    if(!decor[key])continue
    const name=side<0?'방탄판 교체':'시원한 간식 먹기'
    if(id==='flat'){
      const z=side<0?-.893:-2.079
      put(key,side*4.812,z,.936,1.23,side)
      spot(key,name,side*3.788,z,1.049)
    }else{
      const x=side*(id==='house'?2.111:3.012)
      put(key,x,-4.681,1.296,1.044)
      spot(key,name,x,-3.428,1.021)
    }
  }
}

export function createRoom(place,save={}) {
  const {id,width} = place
  const p = {id:'rio',x:0,z:3.38,onFoot:true,yaw:0,faceYaw:0,speed:0,height:0,vy:0,phase:0}
  const spots = [], fixtures = []
  const bounds = {x:width/2, north:-5.35, south:4.45}
  function spot(id,name,x,z,radius=1.38){
    spots.push({id,name,x,z,radius})
  }
  function put(type,x,z,w,d,variant=0){
    fixtures.push({type,x,z,w,d,variant})
  }
  spot('exit','거리로 나가기',0,3.9,1.4)
  if(counters[id]){
    put('counter',0,-2.3,3.65,1.08)
    put('staff',0,-3.48,.7,.68)
    spot('counter',counters[id],0,-1.26,1.63)
  }
  furnish(id,bounds,put,spot)
  const decor=homeIds.includes(id)?save.decor?.[id]??defaultDecor():null
  if(decor)homeUpgrades(id,decor,bounds,put,spot)
  p.vx=p.vz=0
  function tick(dt,input) {
    const x=clamp(input.turn||0,-1,1), z=-clamp(input.gas||0,-1,1)
    const k=(input.boost ? 5.65 : 3.55)/Math.max(1,Math.hypot(x,z))
    if(x||z)p.faceYaw+=angleDelta(p.faceYaw,Math.atan2(x,-z))*(1-Math.exp(-21*dt))
    p.vx=damp(p.vx,x*k,23,dt)
    p.vz=damp(p.vz,z*k,23,dt)
    const ox=p.x, oz=p.z
    const radius=.29
    p.x=clamp(p.x+p.vx*dt,-bounds.x+radius,bounds.x-radius)
    for(const o of fixtures)if(Math.abs(p.x-o.x)<o.w/2+radius&&Math.abs(p.z-o.z)<o.d/2+radius){
      p.x=o.x+Math.sign(ox-o.x)*(o.w/2+radius+.00001)
      p.vx=0
    }
    p.z=clamp(p.z+p.vz*dt,bounds.north+radius,bounds.south-radius)
    for(const o of fixtures)if(Math.abs(p.x-o.x)<o.w/2+radius&&Math.abs(p.z-o.z)<o.d/2+radius){
      p.z=o.z+Math.sign(oz-o.z)*(o.d/2+radius+.00001)
      p.vz=0
    }
    p.speed=dt>0?Math.hypot(p.x-ox,p.z-oz)/dt:0
    p.phase=(p.phase+dt*Math.min(14,p.speed*3.3))%(2*Math.PI)
  }
  function near() {
    let best=null, d=Infinity
    for(const s of spots){
      const gap=Math.hypot(s.x-p.x,s.z-p.z)
      if(gap<d&&gap<=s.radius){best=s;d=gap}
    }
    return best
  }
  return {place,p,bounds,fixtures,spots,tick,decor,theme:themes[decor?.theme??0],get near(){return near()}}
}
