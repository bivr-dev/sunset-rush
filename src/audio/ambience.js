import {RATE} from './samples.js'

export function surfaceEvent(name,s){
  if(name!=='step')return name
  if(s.room)return 'walkTile'
  if(s.swim)return 'swim'
  if(s.x>18&&Math.abs(s.z)>11)return 'walkSand'
  return s.rain>.28?'walkWet':'step'
}

// Deterministic times and pitches let captured inputs reproduce the same city sound.
export function createAmbience(sound){
  let seed=45701,bird=3.4,traffic=6,storm=7,fixture=4,scanner=0,splash=0
  let room,swimming=false,heat=0
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  return function world(s,count){
    if(s.ending||s.title||s.clock==null)return
    const dt=count/RATE
    const night=s.clock<340||s.clock>1160
    const dawn=s.clock>=340&&s.clock<555
    const harbor=s.z>205&&s.x<-186
    const sand=s.x>14
    const ocean=s.x>=-40
    if(room!==s.room){
      if(s.room==='store'||s.room==='diner'||s.room==='wear')sound('register',.37)
      room=s.room
      fixture=2.8+random()*3.1
    }
    if(room){
      if(s.activity)return
      fixture-=dt
      if(fixture<0){
        if(room==='arcade')sound('arcade',.34)
        if(room==='bank'||room==='store')sound('register',.28)
        if(room==='clinic'||room==='police')sound('phone',.24)
        if(room==='shop'||room==='dealer')sound('shift',.28)
        if(room==='arms')sound('neon',.35)
        fixture=7+random()*11
      }
      return
    }
    if(s.swim&&!swimming)sound('splash',.89)
    swimming=!!s.swim
    if(swimming&&Math.abs(s.speed||0)>1.25){
      splash-=dt
      if(splash<=0){
        sound('swim',.48+random()*.19)
        splash=.56+random()*.17
      }
    }
    scanner-=dt
    if(s.heat&&s.heat>heat&&scanner<0){
      sound('scanner',.6)
      scanner=5.4
    }
    heat=s.heat||0
    if(s.rain>.56){
      storm-=dt
      if(storm<=0){
        sound('thunder',.32+random()*.42)
        storm=14+random()*22
      }
    }
    if(s.heat||s.combat||s.activity==='dj')return
    const gain=s.onFoot?1:.32
    if(s.rain<.53||!s.rain){
      bird-=dt
      if(bird<=0){
        if(night&&!sand)sound('cricket',gain*.61)
        else if(ocean&&!night)sound('gull',gain*(sand?.72:.44))
        else if(dawn)sound('dawn',gain*.51)
        else if(harbor)sound('harbor',gain*.27)
        bird=night?3.7+random()*6:7+random()*11
      }
    }
    traffic-=dt
    if(traffic<=0){
      if(harbor&&random()<.34)sound('harbor',gain*.25)
      else if(!sand&&s.onFoot)sound(random()<.81?'pass':'horn',night?.17:.29)
      traffic=night?10+random()*16:4.2+random()*9
    }
  }
}
