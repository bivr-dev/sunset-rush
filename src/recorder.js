function filename(stamp=''){
  return 'Sunset-Rush-'+stamp+new Date().toISOString().replace(/[.:]/g,'-')
}
function download(blob,name){
  const url=URL.createObjectURL(blob)
  const link=document.createElement('a')
  link.href=url
  link.download=name
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),45000)
}
function format(){
  return ['video/mp4;codecs=avc1.4d002a,mp4a.40.2','video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus','video/mp4','video/webm'].find(type=>MediaRecorder.isTypeSupported(type))
}
function target(){
  const canvas=document.createElement('canvas')
  const scale=Math.min(1920/Math.max(innerWidth,innerHeight),1080/Math.min(innerWidth,innerHeight))
  canvas.width=2*Math.round(scale*innerWidth*.5)
  canvas.height=2*Math.round(scale*innerHeight*.5)
  const ctx=canvas.getContext('2d',{alpha:false})
  ctx.imageSmoothingEnabled=false
  return ctx
}

export function createRecorder(audio,settings={}) {
  const view=document.getElementById('view')
  const hud=document.getElementById('hud')
  const label=document.getElementById('record')
  let take=null,shot=false,timer
  function report(text){
    clearTimeout(timer)
    label.textContent=text
    label.hidden=false
    label.classList.toggle('live',!!take)
    if(!take)timer=setTimeout(()=>{label.hidden=true},1900)
  }
  function composite(ctx){
    const {width:w,height:h}=ctx.canvas
    const scale=Math.min(w/innerWidth,h/innerHeight)
    const dx=(w-innerWidth*scale)*.5,dy=(h-innerHeight*scale)*.5
    ctx.fillStyle='#140e28'
    ctx.fillRect(0,0,w,h)
    ctx.imageSmoothingEnabled=view.style.imageRendering==='auto'
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(view,dx,dy,w-2*dx,h-2*dy)
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(hud,dx,dy,w-2*dx,h-2*dy)
  }
  function frame(){
    if(!take&&!shot)return
    const now=performance.now()
    if(take&&take.recorder.state==='recording'&&now+2>=take.next){
      composite(take.ctx)
      const interval=1000/30
      take.next=now-take.next>interval ? now+interval : take.next+interval
      const t=Math.floor((now-take.start)/1000)
      if(t!==take.second){
        take.second=t
        report('● REC   '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'   L  저장')
      }
    }
    if(shot){
      shot=false
      const ctx=target()
      composite(ctx)
      const name=filename(settings.splitVisible?'1996-2096-':settings.modern?'2096-':'1996-')
      ctx.canvas.toBlob(blob=>{
        if(blob)download(blob,name+'.png')
        if(!take)report(blob?'PNG 저장':'이미지 저장 실패')
      })
    }
  }
  function toggle(){
    if(take){
      if(take.recorder.state!=='inactive')take.recorder.stop()
      return
    }
    if(!globalThis.MediaRecorder||!HTMLCanvasElement.prototype.captureStream||!format()){
      report('이 브라우저에서는 녹화를 지원하지 않습니다')
      return
    }
    let sound,stream
    const release=()=>{
      sound?.release()
      stream?.getTracks().forEach(track=>track.stop())
    }
    try{
      const ctx=target()
      stream=ctx.canvas.captureStream()
      sound=audio.capture()
      for(const track of sound?.tracks||[])stream.addTrack(track)
      const name=filename()
      const recorder=new MediaRecorder(stream,{mimeType:format(),videoBitsPerSecond:16000000,audioBitsPerSecond:192000})
      const chunks=[]
      let failed=false
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
      recorder.onerror=()=>{failed=true}
      recorder.onstop=()=>{
        take=null
        release()
        if(!chunks.length){report('녹화 시간이 너무 짧거나 저장할 수 없습니다');return}
        const type=chunks[0].type||recorder.mimeType
        const extension=type.includes('mp4')?'mp4':'webm'
        download(new Blob(chunks,{type}),name+'.'+extension)
        report(failed?'중단된 녹화 저장':extension.toUpperCase()+' 저장')
      }
      recorder.start(1000)
      take={ctx,recorder,start:performance.now(),next:0,second:-1}
    }catch{
      release()
      report('현재 브라우저에서 녹화를 시작할 수 없습니다')
    }
  }
  function pause(paused){
    if(!take)return
    if(paused&&take.recorder.state==='recording'){
      take.pausedAt=performance.now()
      take.recorder.pause()
      report('녹화 일시 정지')
    }else if(!paused&&take.recorder.state==='paused'){
      take.start+=performance.now()-take.pausedAt
      take.second=-1
      take.recorder.resume()
    }
  }
  return {toggle,frame,pause,still(){shot=true},get active(){return !!take}}
}
