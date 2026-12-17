import {clamp,damp,distance,district,angleDelta,random,TAU,LIMITS} from '../world.js'
import {rampAt,rampSurface} from '../stunts.js'
import {alive,trace,chest,clearBlast} from '../action/trace.js'
import {spec} from '../action/weapons.js'
import {cityName,identity,localTime,neighbors,reply,walkway,working} from './neighbors.js'

const labels={
  walk:'산책',shift:'근무 중',rest:'쉬는 중',chat:'대화 중',meet:'손짓',shelter:'비 피하기',
  call:'신고 중',flee:'피신 중',defend:'반격',down:'구조 대기',recover:'회복 중',return:'귀가',
  watch:'경계 중',alert:'교전 중',search:'수색 중',withdraw:'복귀 중',
  distress:'구조 요청',thanks:'감사 인사',retreat:'피신 중'
}
const police=n=>n.role==='cop'||n.role==='swat'
const toward=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
const face=(n,yaw,dt)=>n.yaw+=angleDelta(n.yaw,yaw)*clamp(dt*10)
function set(n,state,t=0){
  n.state=state
  n.activity=labels[state]
  n.timer=t
  n.alerted=state==='alert'||state==='defend'
  n.wave=state==='meet'
  n.talk=state==='chat'
  n.aim=false
  n.crouch=false
  n.gesture=null
  n.windup=0
  n.burst=0
}
const traits={
  civilian:{hp:60,weapon:'fists'},
  cop:{job:'순경',hp:72,weapon:'pistol',skin:14},
  swat:{job:'특수부대',hp:108,weapon:'smg',skin:15},
  gang:{job:'항만 조직원',hp:68,weapon:'pistol',skin:16}
}

export function createSociety(game,notify=()=>{}){
  const save=game.career.save
  const life=game.life
  const people=[]
  const r=random(9641996)
  const probe={},goal={}
  let counter=0,lastReport=-100,time=0,dispatch=0,callout=0
  let caller=null,partner=null,pickupRoute=null
  const localCars=[]
  function free(x,z,radius=.35){
    probe.x=x;probe.z=z
    return x>LIMITS.west+radius&&x<(Math.abs(z)<9.2?LIMITS.pier-1:LIMITS.east-1)&&Math.abs(z)<LIMITS.south-radius&&!game.field.collides(probe,radius)
  }
  function unstick(n){
    if(free(n.x,n.z))return true
    for(let i=1;i<=64;i++){
      const span=i*.45
      for(let j=0;j<16;j++){
        const x=n.x+Math.sin(j*TAU/16)*span,z=n.z-Math.cos(j*TAU/16)*span
        if(free(x,z)){n.x=x;n.z=z;return true}
      }
    }
    return false
  }
  function spawn(role,x,z,opts={}){
    const type=traits[role]
    const index=counter++
    const local=role==='civilian'&&!opts.route?identity(index,district(x,z),opts.profession,r):{}
    const n={
      id:'person-'+index,name:cityName(index),role,x,z,yaw:0,
      active:true,speed:0,scale:1,phase:r()*TAU,
      ...type,...local,...opts,
      maxHp:opts.maxHp??opts.hp??type.hp,dead:false,down:0,stagger:0,
      kickX:0,kickZ:0,recoil:0,swing:0,reload:0,attack:0,suspicion:0,
      memory:0,cooldown:.9,alerted:false,pace:opts.pace||local.pace||1.4,
      nextShift:0,bump:0,turnSide:r()<.5?1:-1,scripted:!opts.route
    }
    if(role==='gang'&&opts.skin==null)n.skin=16+index%2
    n.active=unstick(n)
    n.clip=spec(n.weapon)?.capacity||0
    n.refill=0
    n.anchor={x:n.x,z:n.z,yaw:n.yaw}
    n.lastSeen={x:n.x,z:n.z}
    set(n,role==='civilian'?'walk':'watch')
    people.push(n)
    return n
  }
  neighbors(opt=>{
    const n=spawn('civilian',opt.x,opt.z,opt)
    const hour=localTime(save)
    n.active=n.active&&(working(n,hour)||n.nightOwl||hour>8&&hour<22&&n.voice===0)
    if(opt.route.x===-48&&opt.route.z===240&&opt.profession==='driver'){
      partner=n
      n.x=-15.35;n.z=263.4;n.yaw=2.72;n.active=unstick(n)
      n.name='수리 고메즈'
      n.job='배달 파트너'
      n.skin=25
      n.friend=true
      set(n,'meet',12)
    }
  },!!life?.settings?.coastDrive)
  function releasePartner(){
    if(!pickupRoute)return
    const n=partner
    Object.assign(n,pickupRoute,{protected:false,gesture:null,wave:false,umbrella:false,speed:0})
    pickupRoute=null
    set(n,'return')
  }
  // The same Suri who greets Rio at the store takes part in the beach chapter.
  // Suspend her normal route so there is never a second copy walking downtown.
  function storyPartner(){
    const n=partner
    if(!n)return
    const surrounded=save.stage===2&&life.story?.group?.length>0
    if(surrounded&&!pickupRoute&&people.includes(n)){
      if(caller===n)caller=null
      pickupRoute={route:n.route,t:n.t}
      Object.assign(n,{route:null,x:36,z:309,yaw:-Math.PI/2,active:true,hp:n.maxHp,dead:false,
        protected:true,down:0,speed:0,kickX:0,kickZ:0,stagger:0,umbrella:false,away:false})
      unstick(n)
      set(n,'distress')
      n.crouch=true
    }else if(!surrounded&&pickupRoute&&n.state==='distress'){
      if(save.stage===3){
        set(n,'thanks',4.6)
        n.talk=true
        life.line={who:n.name,job:n.job,skin:n.skin,text:'리오, 살았어! 클럽 미라지에서 노바가 기다리고 있어.',at:life.uiTime}
      }else releasePartner()
    }
  }
  function beachPartner(n,p,dt,d){
    if(n.state==='retreat'){
      if(n.x<15||n.timer<=0||d>65){releasePartner();return}
      move(n,-Math.PI/2-.25,4.6,dt)
    }else{
      if(n.state==='thanks'){
        n.wave=n.timer>2.8
        if(n.timer<=0)set(n,'retreat',6.5)
      }
      face(n,toward(n,p),dt)
    }
  }
  function dismiss(n){
    const i=people.indexOf(n)
    if(i<0)return false
    if(caller===n)caller=null
    n.active=false
    people.splice(i,1)
    return true
  }
  function clearEnemies(tag){
    for(let i=people.length-1;i>=0;i--){
      const n=people[i]
      if(n.role==='civilian'||tag!=null&&n.tag!==tag)continue
      n.active=false
      people.splice(i,1)
    }
    if(tag==null){
      caller=null
      for(const n of people)if(['flee','call','defend'].includes(n.state))set(n,'return')
    }
  }
  function engage(n,pt){
    if(!alive(n))return
    if(!n.alerted){
      set(n,n.role==='civilian'?'defend':'alert')
      n.cooldown=.45+r()*.4
    }
    n.memory=n.role==='civilian'?4.7:6.7
    n.suspicion=1
    n.lastSeen.x=pt.x
    n.lastSeen.z=pt.z
  }
  function crime(level,pos){
    if(life.crime)life.crime(level,pos)
    else game.traffic.provoke(level)
    lastReport=time
  }
  function witness(n,origin,severity){
    n.lastSeen.x=origin.x;n.lastSeen.z=origin.z
    if(n.state==='call'){
      n.severity=Math.max(n.severity,severity)
      return
    }
    if(n.state==='defend')return
    if(severity&&(!caller||severity>caller.severity)&&time-lastReport>3&&game.traffic.heat<severity){
      if(caller)set(caller,'flee',4)
      caller=n
      n.severity=severity
      set(n,'call',1.65+r()*.55)
      notify({text:n.name+'  ·  경찰에 신고 중',tone:'alert',duration:1.75})
    }else{
      set(n,'flee',3.5+3*r())
    }
  }
  function noise(origin,volume=34,playerCaused=true,level=1){
    for(const n of people){
      if(n.protected||!alive(n)||Math.abs(n.x-origin.x)>volume||Math.abs(n.z-origin.z)>volume||distance(n,origin)>volume)continue
      if(n.role==='civilian'){
        const crimeSeen=playerCaused&&clearBlast(game,chest(n),origin)
        witness(n,origin,crimeSeen?level:0)
      }else if(playerCaused){
        engage(n,origin)
      }
    }
  }
  function hurtNPC(n,damage,attacker){
    if(!alive(n)||n.protected||!(damage>0))return false
    const src=attacker||game.p
    const byPlayer=attacker===game.p
    const push=Math.min(10,1+damage*.11)
    const yaw=toward(src,n)
    n.kickX=Math.sin(yaw)*push;n.kickZ=-Math.cos(yaw)*push
    const stealth=byPlayer&&src.onFoot&&(life.sneaking||src.crouch)&&
      n.role==='gang'&&!n.alerted&&distance(n,src)<2.7
    n.hp=Math.max(0,n.hp-damage)
    n.stagger=.23
    n.hurtAt=time
    n.hitBy=src.id
    if(!n.hp){
      n.dead=true
      n.speed=0
      n.fellAt=time
      if(caller===n)caller=null
      set(n,'down')
      if(n.role==='civilian')life.emergency?.('medic',n)
    }
    if(police(n)&&byPlayer)crime(n.dead?4:3,n)
    if(n.role==='civilian'){
      if(n.hp&&n.brave&&byPlayer&&src.onFoot&&damage<40&&distance(n,src)<3.5){
        if(caller===n)caller=null
        engage(n,src)
      }else if(n.hp)witness(n,src,byPlayer?1:0)
      noise(n,25,byPlayer,n.dead?2:1)
    }else if(byPlayer){
      if(n.hp)engage(n,src)
      for(const other of people){
        if(other.role!==n.role||other.tag!==n.tag||distance(other,n)>=21)continue
        if(stealth&&n.dead&&(distance(other,n)>7||Math.abs(angleDelta(other.yaw,toward(other,n)))>1||blocked(other,n)))continue
        engage(other,src)
      }
    }
    return true
  }
  function rescue(n){
    if(!n||n.role!=='civilian'||!n.dead)return false
    n.hp=n.maxHp
    n.dead=false
    n.stagger=0
    n.bump=2.1
    set(n,'recover',2.1)
    return true
  }
  function nearest(range=3.7){
    let best=null
    for(const n of people){
      if(!alive(n)||Math.abs(n.x-game.p.x)>range||Math.abs(n.z-game.p.z)>range)continue
      const d=distance(game.p,n)
      if(d<range&&clearBlast(game,chest(game.p),n)){range=d;best=n}
    }
    return best
  }
  function talk(n=nearest()){
    if(!n||!alive(n))return ''
    if(n.protected)return n.state==='distress'?'리오! 블랙핀 녀석들이야. 뒤를 조심해!':'고마워, 리오. 미라지에서 만나!'
    const text=reply(n,life,save,game.traffic.heat)
    const p=game.p
    if(p.onFoot&&Math.abs(p.speed)<.5&&!p.combatPose?.aim)p.faceYaw=toward(p,n)
    if(n.role==='civilian'&&!['call','flee','defend'].includes(n.state))set(n,'chat',4)
    return text
  }
  function slide(n,dx,dz){
    if(free(n.x+dx,n.z+dz)){n.x+=dx;n.z+=dz;return}
    if(free(n.x+dx,n.z))n.x+=dx
    if(free(n.x,n.z+dz))n.z+=dz
  }
  function move(n,heading,speed,dt,strafe=false){
    const d=speed*dt
    const dx=Math.sin(heading)*d,dz=-Math.cos(heading)*d
    if(!strafe)face(n,heading,dt)
    const x=n.x,z=n.z
    slide(n,dx,dz)
    if(Math.abs(n.x-x)+Math.abs(n.z-z)<d*.15){
      const s=n.turnSide
      slide(n,-s*dz,s*dx)
    }
    n.speed=damp(n.speed,Math.hypot(n.x-x,n.z-z)/dt,14,dt)
  }
  function blocked(n,p){
    const yaw=toward(n,p)
    const eye=chest(n);eye.y+=.34
    const d=distance(n,p)
    if(d<.01)return false
    const ray=trace(game,eye,yaw,(chest(p).y-eye.y)/d,d+.25,true)
    return ray.kind==='wall'||ray.kind==='car'&&ray.entity!==p
  }
  function flee(n,dt){
    const heading=toward(n.lastSeen,n)
    move(n,heading+Math.sin(n.phase*.2)*.27,4.7,dt)
    if(n.timer<=0)set(n,'return')
  }
  function stepRoute(n,dt,hour){
    if(!n.route){n.speed=0;return}
    const onDuty=working(n,hour)
    n.wait-=dt
    if(n.wait<=0){
      n.wait=9+r()*19
      if(save.rain||onDuty||r()<.45){
        set(n,save.rain?'shelter':'rest',2.4+r()*5)
        if(!save.rain){
          n.gesture=n.profession
          if(n.gesture==='angler'&&n.x>38){
            n.yaw=Math.abs(n.z)<9?Math.PI:Math.PI/2
            n.activity='낚시 중'
            n.timer+=6
          }
          if(n.gesture==='photographer'||n.gesture==='tourist')n.activity='촬영 중'
          if(n.gesture==='dancer')n.activity='춤추는 중'
          if(n.gesture==='runner')n.activity='몸풀기'
        }
        return
      }
    }
    const speed=n.pace*(onDuty?1:.8)*(save.rain?1.38:1)
    const next=n.t+speed*n.direction*dt
    walkway(n.route,next,n.direction,goal)
    const d=distance(n,goal)
    if(d>.46){
      const speedBack=n.state==='return'?2.15:speed
      move(n,toward(n,goal),speedBack,dt)
      if(!free(goal.x,goal.z)||n.speed<speedBack*.25)n.t=next
    }else{
      n.t=next
      move(n,toward(n,goal),Math.min(speed+.55,d/dt),dt)
      const state=onDuty?'shift':'walk'
      if(n.state!==state)set(n,state)
    }
  }
  function citizen(n,p,dt,hour,d){
    if(n.awaiting&&!['call','defend','flee','recover'].includes(n.state)){
      set(n,'meet',6)
      n.activity='심부름을 기다리는 중'
      n.speed=0
      n.wave=d<8
      n.umbrella=save.rain
      if(d<12)face(n,toward(n,p),dt)
      return
    }
    switch(n.state){
      case 'call':
        n.speed=0
        face(n,toward(n,n.lastSeen),dt)
        if(n.timer<=0){
          caller=null
          crime(n.severity,n)
          set(n,'flee',5)
        }
        break
      case 'flee':flee(n,dt);break
      case 'defend':
        n.memory-=dt
        if(n.memory<=0||d>10||!p.onFoot||life.hidden){
          witnessAfterFight(n,p)
        }else fight(n,p,d,dt)
        break
      case 'rest':
      case 'shelter':
      case 'chat':
      case 'meet':
      case 'recover':
        n.speed=damp(n.speed,0,15,dt)
        if(d<7)face(n,toward(n,p),dt)
        if(n.timer<=0||n.state==='chat'&&d>7)set(n,'return')
        break
      default:stepRoute(n,dt,hour)
    }
    n.umbrella=save.rain&&!['call','flee','defend'].includes(n.state)&&!n.dead
  }
  function witnessAfterFight(n,p){
    set(n,'flee',4)
    witness(n,p,1)
  }
  function fight(n,p,d,dt){
    const melee=n.weapon==='fists'
    const targetRange=melee?1.48:n.weapon==='shotgun'?7:12
    const yaw=toward(n,p)
    face(n,yaw,dt)
    if(n.stagger>0){n.windup=0;return}
    const exposed=!blocked(n,p)
    n.aim=!melee&&d<26
    if(!exposed||d>targetRange+(melee?0:.5)){
      move(n,yaw,melee?4.85:3.65,dt,true)
    }else if(!melee&&d<targetRange*.55){
      move(n,yaw+Math.PI,2.3,dt,true)
    }else if(!melee&&n.cooldown>.4&&Math.sin(time*2+n.phase*.1)>.1){
      move(n,yaw+Math.PI*.5*n.turnSide,1.4,dt,true)
    }else n.speed=damp(n.speed,0,13,dt)
    if(melee&&n.windup>0)n.swing=clamp((.27-n.windup)/.42)
    if(!melee&&n.refill>0)return
    if(n.cooldown>0)return
    if(!exposed||d>(melee?1.9:n.weapon==='shotgun'?13:24)){
      n.windup=0
      return
    }
    if(!n.windup){n.windup=melee?.27:n.weapon==='smg'&&n.burst?.08:.36;return}
    n.windup-=dt
    if(n.windup>0)return
    n.windup=0
    n.recoil=melee?0:1
    n.swing=melee?.66:0
    n.attack=.18
    life.combat?.enemyAttack(n,n.weapon)
    n.burst=(n.burst+1)%3
    n.cooldown=melee?.87:n.weapon==='smg'&&n.burst?.15:1.25+r()*.48
    if(!melee&&--n.clip<=0){
      n.refill=spec(n.weapon).reload
      n.cooldown=n.refill+.32
      if(d<13)notify({sound:'reload'})
    }
  }
  function guard(n,p,dt,d){
    const officer=police(n)
    const stealth=life.sneaking||p.crouch
    const range=officer?33:n.watch?(stealth?8:17):22
    const yaw=toward(n,p)
    const cone=Math.abs(angleDelta(n.yaw,yaw))
    const canSee=!life.hidden&&!life.room&&d<range&&
      (officer||n.alerted||!n.watch||cone<.96||d<(stealth?1.1:2.9))&&!blocked(n,p)
    if(canSee){
      n.suspicion=clamp(n.suspicion+dt*(officer||!n.watch?8:stealth?.93:2.45))
      if(n.suspicion>=1)engage(n,p)
    }else n.suspicion=clamp(n.suspicion-dt*1.35)
    if(n.alerted&&canSee){fight(n,p,d,dt);return}
    if(n.alerted||n.state==='search'){
      if(n.state!=='search')set(n,'search')
      n.memory-=dt
      if(distance(n,n.lastSeen)>1.5)move(n,toward(n,n.lastSeen),3.5,dt)
      else{n.speed=damp(n.speed,0,11,dt);n.yaw+=dt*1.25}
      if(n.memory<=0)set(n,'watch')
      return
    }
    if(distance(n,n.anchor)>1.3)move(n,toward(n,n.anchor),1.6,dt)
    else{
      n.speed=damp(n.speed,0,12,dt)
      const scan=Math.sin(n.phase+time*.95)*.44
      face(n,canSee?yaw:n.anchor.yaw+scan,dt)
    }
  }
  function traffic(n,p,dt,d){
    for(const c of localCars){
      const dx=n.x-c.x,dz=n.z-c.z
      if(Math.abs(dx)>9||Math.abs(dz)>9||c.height>1.3)continue
      const sin=Math.sin(c.yaw),cos=Math.cos(c.yaw)
      const a=dx*sin-dz*cos,side=dx*cos+dz*sin
      const half=c.kind==='bike'?1.2:2.38
      const width=c.kind==='bike'?.58:1.23
      if(Math.abs(side)>width+.68)continue
      if(Math.abs(a)<half&&Math.abs(side)<width&&Math.abs(c.speed)>5.5&&n.bump<=0){
        n.bump=1.05
        hurtNPC(n,Math.abs(c.speed)*2.45,c)
        if(n.dead)return
      }
      if(Math.abs(a)<half+.12&&Math.abs(side)<width){
        const shift=(side<0?-1:1)*(width+.03-Math.abs(side))
        slide(n,cos*shift,sin*shift)
      }else if(Math.abs(c.speed)>4&&Math.abs(a)<half+Math.abs(c.speed)*.47&&a*c.speed>0){
        const shift=(side<0?-1:1)*dt*3.45
        slide(n,cos*shift,sin*shift)
      }
    }
    if(d<.86&&p.onFoot){
      const yaw=toward(p,n)
      slide(n,Math.sin(yaw)*(.86-d),-Math.cos(yaw)*(.86-d))
    }
  }
  function patrol(p){
    const heat=game.traffic.heat
    let units=0
    for(let i=people.length-1;i>=0;i--){
      const n=people[i]
      if(!n.patrol)continue
      if(!heat||distance(n,p)>92||n.dead&&time-n.fellAt>12){
        n.active=false
        people.splice(i,1)
      }else if(alive(n))units++
    }
    if(!heat||!p.onFoot||p.swim||life.hidden||life.room||units>=Math.min(heat,3)||time<dispatch)return
    for(const car of game.cars){
      if(car.kind!=='patrol'||!car.active||car.wreck||car.burning||!car.lights||distance(car,p)>27||Math.abs(car.speed)>13)continue
      const s=Math.sin(car.yaw),c=Math.cos(car.yaw)
      if(people.some(n=>n.patrol&&n.car===car&&alive(n)))continue
      const officer=spawn(heat>=4?'swat':'cop',car.x+c*1.92,car.z+s*1.92,{yaw:car.yaw,patrol:true,car})
      engage(officer,p)
      dispatch=time+2.5
      return
    }
  }
  function tick(dt){
    if(!(dt>0))return
    const p=game.p
    const hour=localTime(save)
    time+=dt
    storyPartner()
    if(time>=callout){patrol(p);callout=time+.24}
    localCars.length=0
    for(const c of game.cars)if(c.active&&Math.abs(c.x-p.x)<68&&Math.abs(c.z-p.z)<68)localCars.push(c)
    for(const n of people){
      const dx=n.x-p.x,dz=n.z-p.z,d2=dx*dx+dz*dz
      if(n.route&&!n.awaiting&&n.nextShift<=time&&d2>65**2&&!n.dead&&!n.alerted&&n.state!=='call'){
        n.nextShift=time+4
        n.active=working(n,hour)||n.nightOwl||(hour>8&&hour<22&&n.voice===0)
      }
      if(!n.active)continue
      if(n.route&&!n.awaiting&&d2>118**2&&!n.dead&&n.state!=='call'){
        if(n.state!=='walk'&&n.state!=='shift')set(n,'walk')
        n.t=(n.t+n.direction*n.pace*dt)%n.route.length
        walkway(n.route,n.t,n.direction,n)
        n.away=true
        continue
      }
      if(n.away){
        n.away=false
        if(!unstick(n)){n.active=false;continue}
      }
      n.timer-=dt
      n.cooldown-=dt
      n.recoil=clamp(n.recoil-dt*5)
      if(n.refill>0){
        n.refill=Math.max(0,n.refill-dt)
        const gun=spec(n.weapon)
        n.reload=n.refill?1-n.refill/gun.reload:0
        if(!n.refill)n.clip=gun.capacity
      }
      n.stagger=Math.max(0,n.stagger-dt)
      n.bump=Math.max(0,n.bump-dt)
      if(n.attack>0){n.attack-=dt;if(n.swing)n.swing=1-n.attack/.5}
      else if(!n.windup)n.swing=0
      if(Math.abs(n.kickX)+Math.abs(n.kickZ)>.06){
        slide(n,n.kickX*dt,n.kickZ*dt)
        n.kickX=damp(n.kickX,0,6,dt)
        n.kickZ=damp(n.kickZ,0,6,dt)
      }
      n.down=clamp(n.down+dt*(n.dead?2.68:-.88))
      if(n.dead){
        if(n.route&&time-n.fellAt>90&&d2>60**2)rescue(n)
        continue
      }
      const d=Math.sqrt(d2)
      if(n.protected)beachPartner(n,p,dt,d)
      else if(n.role==='civilian')citizen(n,p,dt,hour,d)
      else guard(n,p,dt,d)
      if(d<65&&!life.room&&!n.protected)traffic(n,p,dt,d)
      if(d<48){
        const spot=rampAt(n)
        n.rampHeight=spot?rampSurface(spot.along):0
      }
      n.phase=(n.phase+dt*TAU*(.73+clamp(n.speed/6)*1.12)*clamp(n.speed/.8))%TAU
    }
  }
  return {people,tick,nearest,talk,spawn,dismiss,hurtNPC,noise,rescue,clearEnemies,get caller(){return caller}}
}
