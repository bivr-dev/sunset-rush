import {plaque} from './suite.js'

const dark=0x0d1528,steel=0x93a8c3,orange=0xff6132,ruby=0xc3254a,cool=0x33e2ff
function tools(s,f){
  const {x,z,w,d,side}=f
  const {slab,box,post,beam}=s
  if(side<0){
    box(x,.075,z,w,.826,d,ruby,0,'gloss')
    box(x,.894,z,w+.082,.116,d+.049,steel,0,'metal')
    for(const dir of [-1,1]){
      for(let j=0;j<4;j++){
        box(x+dir*w*.243,.128+j*.179,z+d*.508,w*.457,.151,.081,0x841b14,0,'gloss')
        box(x+dir*w*.243,.182+j*.179,z+d*.556,.668,.048,.061,steel,0,'polish')
      }
      for(const a of [-1,1])post(x+dir*w*.39,.012,z+a*d*.389,.113,.127,dark)
    }
    slab(x,1.139,z-.33,w,1.559,.08,0x505458,'metal')
    for(let i=0;i<12;i++){
      const u=x+(i-5.5)*.229,len=i%2?.576:.726
      beam([u,1.48,z-.269],[u,1.48+len,z-.269],.033,.033,steel,8,'metal')
      box(u,1.37,z-.262,.078,.282,.102,[ruby,dark,orange][i%3],0,'gloss')
      s.loop(u,1.52+len,z-.251,.071,steel,'polish')
    }
    slab(x,2.801,z-.242,w,.099,.222,dark,'metal')
    slab(x,2.766,z-.081,w-.152,.072,.051,cool,'led')
  }else{
    for(let i=0;i<3;i++){
      const u=x+(i-1)*.997
      for(let j=0;j<4+i;j++){
        const y=.029+j*.254
        post(u,y,z,.426,.252,0x212127,.426,28,'satin')
        for(const k of [1,2,3])post(u,y+k*.058,z,.433,.019,0x363638,.433,24,'satin')
        if(j===3+i){
          post(u,y+.254,z,.295,.028,steel,.295,24,'metal')
          post(u,y+.274,z,.174,.018,dark,.174,16,'satin')
        }
      }
    }
    for(const dir of [-1,1]){
      const u=x+dir*w*.49
      slab(u,.06,z,.09,2.063,d,dark,'metal')
      for(let j=0;j<3;j++)slab(u,1.968+j*.217,z,.074,.093,d,steel,'metal')
    }
    box(x,1.958,z,w,.079,d,steel,0,'metal')
    for(let j=0;j<8;j++){
      const u=x+(j-3.5)*.347
      box(u,2.043,z,.263,.376,.319,j%2?orange:ruby,0,'gloss')
      post(u,2.417,z,.078,.083,dark)
    }
  }
}

export function garage(s,room,pal,ctx,plate){
  const {north,south}=room.bounds
  const {width:w}=room.place
  const len=south-north+5,z=north+len*.5
  const {slab,box,beam,post}=s
  slab(0,-.224,z,w,.224,len,0x384b65,'plate')
  slab(0,-.134,north-.168,w,7.634,.351,0x263952,'plate')
  const bay=Math.min(7.734,w-.8)
  slab(0,.041,north+.054,bay,3.263,.14,dark,'metal')
  for(let i=0;i<20;i++){
    slab(0,.116+i*.157,north+.136,bay-.328,.147,.074,i%2?0x3a445b:0x334057,'plate')
    if(i>=10&&i<=13)for(const dir of [-1,1]){
      slab(dir*bay*.222,.105+i*.157,north+.189,bay*.311,.139,.061,0x25363e,'gloss')
    }
  }
  box(0,3.445,north+.096,5.828,1.194,.236,dark)
  s.panel(plaque(s,'RIO’S GARAGE','개인 차고',cool,'neon'),0,3.502,north+.234,5.61,1.061)
  for(const dir of [-1,1]){
    slab(dir*w*.5,-.01,z,.312,7.661,len,0x3c476c,'plate')
    slab(dir*(w*.5-.162),.137,z,.076,1.134,len,0x32404a,'metal')
    for(const y of [1.233,1.517,3.228,3.476]){
      slab(dir*(w*.5-.204),y,z,.056,.085,len,y<2?orange:steel,'metal')
    }
    for(const i of [-1,1]){
      const x=dir*(w*.5-.419)
      beam([x,4.585+i*.145,north+.197],[x,4.585+i*.145,south+2],.083,.083,i>0?ruby:steel,12,'metal')
    }
    slab(dir*(bay*.5+.088),.032,north+.19,.238,3.333,.175,orange,'metal')
    slab(dir*(bay*.5+.09),.336,north+.28,.091,2.682,.053,cool,'led')
    const tint=dir<0?cool:0xff405a
    slab(dir*(w*.5-2.105),3.968,north+.184,3.85,.121,.073,tint,'led')
    const u=dir*(bay*.5+1.925)
    slab(u,.098,north+.228,2.621,3.971,.318,dark,'plate')
    slab(u,1.194,north+.393,2.411,2.328,.061,steel,'plate')
    s.panel(ctx.feed.map,u,2.746,north+.43,2.156,.446,0,0xffffff,ctx.feed.screen(dir<0?'tag2':'tag1'))
    for(let j=0;j<6;j++){
      slab(u,1.328+j*.201,north+.426,2.112,.128,.112,dark,'metal')
      slab(u-dir*.797,1.368+j*.201,north+.482,.188,.043,.031,j===3?orange:tint,'led')
      slab(u,1.398+j*.201,north+.484,.963,.032,.028,steel,'metal')
    }
    for(let k of [-1,1]){
      slab(u+k*1.202,.51,north+.457,.066,3.062,.085,tint,'led')
      beam([u+1.21*k,3.68,north+.299],[u+2.643*k,4.666,north+.372],.093,.093,steel,8,'metal')
    }
    s.glow(u,3.928,north+.463,tint,3.311,.327)
    slab(dir*(bay*.5-1.115),3.188,north+.288,1.963,.078,.083,tint,'led')
    for(let j=0;j<2;j++)beam([u+1.72*dir+j*.221,1.177,north+.353],[u+1.72*dir+j*.221,3.793,north+.34],.066,.066,j===0?steel:orange,10,'metal')
  }
  for(let v=north+1.146;v<=south;v+=4.562){
    slab(0,5.364,v,w,.216,.247,dark,'metal')
    for(const dir of [-1,1]){
      const x=dir*w*.286
      slab(x,5.286,v,w*.294,.111,.479,dark,'metal')
      slab(x,5.257,v,w*.272,.039,.337,0xe0f2fc,'led')
      slab(dir*(w*.5-.206),.027,v,.438,5.441,.392,0x4a4b50,'metal')
    }
  }
  for(const o of room.fixtures)if(o.type==='equipment')tools(s,o)
  for(const slot of room.slots){
    const {x,z,kind,wreck,used}=slot
    const side=x<0?1:-1
    const tint=wreck?0xff4055:used?0xffca65:cool
    const boat=kind==='boat',bike=kind==='bike'
    const model=ctx.display(kind,slot.paint,slot)
    model.position.set(x,boat?.72:bike?.05:.023,z)
    model.rotation.set(0,Math.PI+side*(boat?.104:bike?.84:.212),bike?-.119:0,'YXZ')
    if(boat)model.scale.setScalar(.794)
    s.root.add(model)
    s.own({dispose:()=>model.userData.dispose?.()})
    s.shadow(x,z,bike?2.836:4.464,bike?3.7:7.54,.016)
    for(const dir of [-1,1]){
      slab(x+dir*2.042,.002,z,.103,.011,6.178,steel,'plate')
      for(let j=0;j<5;j++)slab(x+dir*2.039,.014,z+(j-2)*1.237,.046,.007,1.067,tint,'lamp')
      slab(x+dir*1.817,.003,z+2.994,.536,.01,.137,orange,'satin')
      slab(x+dir*1.917,.007,z-3.01,.341,.02,.107,tint,'led')
      for(let j=0;j<slot.tune;j++)slab(x+dir*1.652,.011,z+j*.425+.493,.433,.017,.163,tint,'led')
      if(boat){
        box(x,.018,z+dir*1.333,2.053,.113,.27,steel,0,'metal')
        for(const a of [-1,1]){
          post(x+a*.742,.09,z+dir*1.333,.097,.433,steel,.083,14,'metal')
          box(x+a*.769,.431,z+dir*1.333,.204,.121,.32,orange)
        }
        box(x+dir*.746,.442,z,.196,.092,4.043,dark,0,'metal')
      }
    }
    if(bike)beam([x,.38,z],[x+.38,.031,z-.436],.023,.037,steel,8,'metal')
    if(wreck)for(const dir of [-1,1]){
      const u=x+dir*1.646
      box(u,.019,z+2.54,.348,.053,.34,dark)
      post(u,.074,z+2.54,.163,.462,orange,.046,12)
      post(u,.241,z+2.54,.119,.092,0xffedd4,.093,12)
    }
    const spot=room.spots.find(o=>o.id===slot.id)
    if(spot)plate(s,spot,slot,tint)
  }
  for(let i=0;i<14;i++){
    const x=(i-6.5)*.394
    slab(x,.002,south,.221,.012,.438,i%2?orange:dark,'satin',.426)
  }
  const exit=plaque(s,'HOME','집으로 돌아가기',0xadfcd6,'blue')
  s.floor(exit,0,.018,4.593,2.936,.675)
}

