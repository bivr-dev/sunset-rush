import {lifeProfile} from './state.js'
import {initCombat} from '../action/weapons.js'
import {validPhoto} from '../postcards/state.js'

const maxBytes=4*1024*1024
const fileId='Sunset Rush | Port Azure | 96.4 FM'
const dataError='이 파일은 선셋 러시 2판의 저장 기록이 아닙니다.'
const table=Uint32Array.from({length:256},(_,i)=>{
  for(let bit=0;bit<8;bit++)i=(i>>>1)^((i&1)?0xedb88320:0)
  return i
})

// Detect truncated or accidentally edited files. Local saves are player-owned.
function checksum(payload){
  let c=0xffffffff
  for(const byte of new TextEncoder().encode(JSON.stringify(payload)))c=(c>>>8)^table[(c^byte)&255]
  return ((c^0xffffffff)>>>0).toString(16).padStart(8,'0')
}

export function encodeSave(raw){
  if(!raw||raw.version!==2)throw new Error(dataError)
  return JSON.stringify({game:fileId,edition:2,crc:checksum(raw),data:raw})+'\n'
}
export function decodeSave(text){
  if(typeof text!=='string'||text.length>maxBytes)throw new Error(dataError)
  let file
  try{file=JSON.parse(text)}catch{throw new Error('저장 파일을 읽을 수 없습니다. 파일이 잘렸는지 확인하세요.')}
  const raw=file?.data
  if(file?.game!==fileId||file.edition!==2||raw?.version!==2||!Number.isSafeInteger(raw.stage)||
      !Number.isFinite(raw.balance)||!Array.isArray(raw.owned))throw new Error(dataError)
  if(file.crc!==checksum(raw))throw new Error('파일의 내용이 바뀌었거나 손상되었습니다. 원본을 선택하세요.')
  return normalized(raw)
}
export function normalized(raw){
  const s=lifeProfile(raw)
  initCombat(s,raw)
  if(s.film&&!validPhoto(s.film,180000))delete s.film
  return s
}
export function downloadSave(raw){
  const stamp=new Date().toISOString().replace(/[-:T]/g,'').slice(0,14)
  const url=URL.createObjectURL(new Blob([encodeSave(raw)],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url
  a.download='Sunset-Rush-v2-D'+raw.day+'-'+stamp+'.json'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export function browseSave(review,fail){
  const input=document.createElement('input')
  input.type='file'
  input.accept='.json,application/json'
  input.tabIndex=-1
  input.hidden=true
  input.addEventListener('change',async()=>{
    const file=input.files?.[0]
    if(!file)return
    try{
      if(file.size>maxBytes)return fail('4MB 이하의 선셋 러시 저장 파일을 선택하세요.')
      review(decodeSave(await file.text()))
    }catch(error){fail(error instanceof Error?error.message:dataError)}
    finally{input.remove()}
  },{once:true})
  input.addEventListener('cancel',()=>input.remove(),{once:true})
  document.body.appendChild(input)
  input.click()
}
