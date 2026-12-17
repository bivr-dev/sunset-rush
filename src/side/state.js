export function initSide(save,raw){
  const data=raw?.side
  const clears=[0,1,2].map(i=>{
    const n=data?.clears?.[i]
    return Number.isSafeInteger(n)&&n>0?Math.min(n,99999):0
  })
  const quiet=clears.map((n,i)=>n>0&&data?.quiet?.[i]===true)
  const best=clears.map((n,i)=>{
    const t=data?.best?.[i]
    return n&&Number.isFinite(t)&&t>0&&t<3600?Math.round(t*100)/100:null
  })
  save.side={clears,quiet,best}
  return save
}
