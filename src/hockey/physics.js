import {clamp,damp,random} from '../world.js'

// The replay and live match advance in the same 1/240 s increments. At the
// maximum shot speed the puck travels less than half its radius per increment.
export const length=940,width=506,half=length/2,mid=width/2
export const aperture=128,corner=54,post=7,handle=36,disk=18,win=5
const step=1/240
const low=mid-aperture,high=mid+aperture
const circle=(x,y)=>({x,y,vx:0,vy:0})
const side=(a)=>a.expert?'expert':'casual'
export const rivals={
  casual:{name:'핀',mode:'친선전',speed:405,react:.218,miss:90,shot:753,reward:140},
  expert:{name:'맥스',mode:'고수전',speed:611,react:.127,miss:56,shot:980,reward:285}
}
export const rival=a=>rivals[side(a)]

export function newMatch(seed,expert=false){
  return {
    type:'hockey',phase:'intro',expert,time:0,clock:0,rest:0,seed,r:random(seed),
    ply:circle(106,mid),cpu:circle(length-106,mid),puck:circle(half,mid),
    goals:[0,0],lastGoal:-1,won:false,score:0,rally:0,longest:0,returns:0,
    charge:0,armed:false,smashes:0,banked:0,spin:0,
    bursts:[],trail:[],shake:0,event:'',message:0
  }
}
function reset(a,seconds){
  Object.assign(a,{
    phase:'ready',wait:seconds,signal:Math.ceil(seconds/.5)+1,stall:0,
    rally:0,spin:0,bank:0,striker:-1,hot:0,think:0,
    targetX:length-95,targetY:mid,hitCooldown:0,railCooldown:0,sample:0,
    ply:circle(106,mid),cpu:circle(length-106,mid),puck:circle(half,mid)
  })
  a.trail.length=0
}
export function start(a){
  if(a.phase==='intro')reset(a,1.5)
}
export function arm(a,sound){
  if(a.charge<3||a.armed||a.paused||!['ready','play'].includes(a.phase))return false
  a.armed=true
  sound('hockeyCharge')
  return true
}

function signal(a,text){
  a.event=text
  a.message=1.26
}
function burst(a,kind,obj,force){
  if(a.bursts.length>10)a.bursts.shift()
  a.bursts.push({kind,x:obj.x,y:obj.y,age:0,force})
  a.shake=Math.max(a.shake,force)
}
function launch(a,sound){
  a.phase='play'
  const direction=a.lastGoal===0?1:-1
  const speed=a.expert?605:526
  const slope=(a.r()-.5)*.89
  a.puck.vx=direction*speed/Math.hypot(1,slope)
  a.puck.vy=Math.abs(a.puck.vx)*slope
  a.wait=0
  sound('hockeyServe')
}

function score(a,team,sound){
  a.phase='goal'
  a.goals[team]++
  a.lastGoal=team
  a.wait=1.12
  a.lastRally=a.rally
  a.lastBank=team===0&&a.striker===0&&a.bank>0
  if(team===0){
    if(a.lastBank)a.banked++
    a.score+=160+(a.lastBank?80:0)+(a.hot>0?50:0)+Math.min(120,10*a.rally)
  }
  a.lastSmash=team===0&&a.hot>0
  a.puck.vx=a.puck.vy=0
  sound(team===0?'hockeyGoal':'hockeyMiss')
  burst(a,team===0?'win':'miss',a.puck,7)
}

// Fold a straight path into the playable strip, allowing the opponent to
// anticipate rail shots. Reaction time and aiming error are sampled per read.
function predict(p,crossingX){
  if(p.vx<=0)return p.y
  const y=p.y+p.vy*(crossingX-p.x)/p.vx-disk
  const span=width-2*disk
  return disk+Math.abs(((y+span)%(2*span)+2*span)%(2*span)-span)
}
function think(a){
  const p=a.puck,d=rival(a),goal=length-94
  a.think=d.react*(.8+a.r()*.48)
  let x=goal,y=mid
  const err=()=>(2*a.r()-1)*d.miss
  if(p.vx>80&&p.x<goal-40){
    const close=p.x>half+112
    const path=predict(p,goal-45)
    const attack=close&&Math.abs(path-mid)<168&&Math.abs(p.vx)<d.shot*.91
    x=attack?Math.max(half+62,p.x+25):goal
    y=path+err()*(close?.74:1)
    // Even a goalie expecting a bank shot needs to stay close to the net.
    if(!attack)y=clamp(y,mid-146,mid+146)
  }else if(p.x>half-38&&p.vx>-300){
    if(p.x>a.cpu.x+4){
      x=length-handle-4
      y=p.y+(p.y>mid?-76:76)
    }else{
      x=p.x-20
      const lead=p.vy*d.react*.67
      y=p.y+lead+err()*.42+clamp((p.y-mid)*.11,-18,18)
    }
  }else{
    y=mid+(p.y-mid)*.195+err()*.29
    x=goal-16
  }
  a.targetX=clamp(x,half+handle,length-handle-5)
  a.targetY=clamp(y,handle+3,width-handle-3)
}
function move(o,x,y,speed,dt,bot,drag){
  const norm=Math.hypot(x,y)
  const k=(drag?Math.min(speed,Math.max(0,norm*28)):speed*Math.min(1,norm))/(norm||1)
  const ox=o.x,oy=o.y
  o.vx=damp(o.vx,x*k,drag?32:29,dt)
  o.vy=damp(o.vy,y*k,drag?32:29,dt)
  o.x=clamp(ox+o.vx*dt,bot?half+handle:handle+5,bot?length-handle-5:half-handle)
  o.y=clamp(oy+o.vy*dt,handle+3,width-handle-3)
  o.vx=(o.x-ox)/dt
  o.vy=(o.y-oy)/dt
}
function rail(a,sound,nx,ny,depth){
  const p=a.puck
  p.x+=nx*depth
  p.y+=ny*depth
  const vel=p.vx*nx+p.vy*ny
  if(vel>=0)return
  const friction=(p.vy*nx-p.vx*ny-a.spin*disk)*.035
  p.vx+=ny*friction-nx*1.97*vel
  p.vy-=nx*friction+ny*1.97*vel
  a.spin+=friction*.048
  if(a.railCooldown<=0&&vel<-69){
    a.railCooldown=.057
    sound('hockeyRail')
    a.bank++
    burst(a,'rail',p,Math.min(1.1,-vel*.001))
  }
}
function rails(a,sound){
  const p=a.puck
  const left=p.x<half,top=p.y<mid
  const x=left?p.x:length-p.x,y=top?p.y:width-p.y
  const sx=left?1:-1,sy=top?1:-1
  if(x<corner&&y<corner){
    const dx=corner-x,dy=corner-y,d=Math.hypot(dx,dy)
    if(d>corner-disk)rail(a,sound,sx*dx/d,sy*dy/d,d+disk-corner)
  }else if(y<disk)rail(a,sound,0,sy,disk-y)
  else if(x<disk+post){
    const dy=p.y-(top?low:high)
    if(sy*dy<=0){
      rail(a,sound,sx,0,disk+post-x)
    }else{
      const d=Math.hypot(x,dy)
      if(d<disk+post)rail(a,sound,sx*x/d,dy/d,disk+post-d)
      if((left?p.x:length-p.x)<-disk)score(a,left?1:0,sound)
    }
  }
}

function hit(a,m,team,sound){
  const p=a.puck,dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy)
  const overlap=handle+disk-d
  if(overlap<=0)return
  const nx=d?dx/d:team===0?1:-1,ny=d?dy/d:0
  p.x+=nx*overlap
  p.y+=ny*overlap
  const impact=(p.vx-m.vx)*nx+(p.vy-m.vy)*ny
  if(impact>=0)return
  const brush=((m.vy-p.vy)*nx-(m.vx-p.vx)*ny+a.spin*disk)*.074
  p.vx-=nx*1.935*impact+ny*brush
  p.vy+=nx*brush-ny*1.935*impact
  a.spin=clamp(a.spin-brush*.043+ny*3,-24,24)
  const touch=a.hitCooldown<=0
  const smash=team===0&&a.armed&&touch
  if(smash){
    // Guide a charged shot toward the exposed half of the goal while
    // retaining the player's vertical aim and any bank off the rail.
    const aim=mid+(a.cpu.y>mid?-82:82)
    const angle=Math.atan2(aim-p.y,length-p.x)+clamp(ny*.152,-.14,.14)
    p.vx=1760*Math.cos(angle)
    p.vy=1760*Math.sin(angle)
    a.think=Math.max(a.think,a.expert?.188:.293)
    a.armed=false
    a.smashes++
    a.charge=0
    a.hot=1.12
    signal(a,'스매시!')
  }else{
    const old=Math.hypot(p.vx,p.vy)
    const speed=clamp(old,596,team===0?1160:rival(a).shot)
    p.vx=old>.1?p.vx*speed/old:nx*speed
    p.vy=old>.1?p.vy*speed/old:ny*speed
    // A clean, forward contact receives a little target assist. Glancing
    // contacts remain fully physical for intentional bank and cut shots.
    const facing=team===0?1:-1
    if(nx*facing>.33&&p.vx*facing>0){
      const angle=Math.atan2(p.vy,Math.abs(p.vx))
      const line=Math.atan2(mid-p.y,team===0?length-p.x:p.x)
      const blend=team===0?.38:.56
      const shot=angle+(line-angle)*blend
      p.vx=Math.cos(shot)*speed*facing
      p.vy=Math.sin(shot)*speed
    }
    if(team===1)a.hot=0
  }
  if(!touch)return
  a.hitCooldown=.196
  a.striker=team
  a.bank=0
  a.rally++
  a.longest=Math.max(a.longest,a.rally)
  if(team===0){
    a.returns++
    a.score+=25+Math.min(60,a.rally*5)
    if(!smash&&a.charge<3){
      if(++a.charge===3){
        signal(a,'스매시 준비!')
        sound('hockeyCharge')
      }
    }
  }
  sound(smash?'hockeySmash':'hockeyTap')
  burst(a,smash?'smash':team?'cpu':'ply',p,smash?5:Math.min(1.96,-impact*.00163))
}

function advance(a,dt,input,sound){
  a.time+=dt
  a.shake=Math.max(0,a.shake-34*dt)
  for(const b of a.bursts)b.age+=dt
  while(a.bursts.length&&a.bursts[0].age>.72)a.bursts.shift()
  a.message-=dt
  if(a.phase==='goal'){
    a.wait-=dt
    if(a.wait<=0){
      if(a.goals.includes(win)){
        a.phase='result'
        a.won=a.goals[0]===win
        if(a.won)a.score+=350+(win-a.goals[1])*50+(a.expert?500:0)
      }else reset(a,1)
    }
    return
  }
  const m=a.ply
  const q=input.target
  move(m,q?q.x-m.x:input.x||0,q?q.y-m.y:input.y||0,q?985:790,dt,false,!!q)
  if(a.phase==='ready'){
    a.wait-=dt
    const index=Math.ceil(a.wait/.5)
    if(index>0&&a.signal>index){
      a.signal=index
      sound('hockeyReady')
    }
    if(a.wait<=0)launch(a,sound)
    return
  }
  const p=a.puck
  a.think-=dt
  if(a.think<=0)think(a)
  move(a.cpu,a.targetX-a.cpu.x,a.targetY-a.cpu.y,rival(a).speed,dt,true,true)
  a.railCooldown-=dt
  a.hitCooldown-=dt
  a.hot=Math.max(0,a.hot-dt)
  const friction=Math.exp(-.081*dt)
  p.vx*=friction
  p.vy*=friction
  p.x+=p.vx*dt
  p.y+=p.vy*dt
  a.spin*=Math.exp(-.65*dt)
  a.sample-=dt
  if(a.sample<=0){
    a.sample+=1/75
    a.trail.push({x:p.x,y:p.y})
    if(a.trail.length>14)a.trail.shift()
  }
  hit(a,m,0,sound)
  hit(a,a.cpu,1,sound)
  rails(a,sound)
  if(a.phase!=='play')return
  // Escape corner traps and nearly vertical loops. Do not award a point.
  if(Math.abs(p.vx)<68||Math.hypot(p.vx,p.vy)<165||p.x<disk+post||p.x>length-disk-post)a.stall+=dt
  else a.stall=0
  if(a.stall>.84){
    p.vx=(p.x<half?1:-1)*482
    p.vy=(mid-p.y)*1.28+(a.r()-.5)*222
    a.stall=0
    signal(a,'퍽 재투입')
    sound('hockeyServe')
  }
}
export function simulate(a,dt,input={},sound=()=>{}){
  if(!a||a.paused||a.phase==='intro'||a.phase==='result')return
  a.rest+=clamp(dt,0,.12)
  while(a.rest+1e-10>=step){
    a.rest-=step
    advance(a,step,input,sound)
    if(a.phase==='result')break
  }
}
