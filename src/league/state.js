const counts=n=>Number.isSafeInteger(n)&&n>0?Math.min(n,99999):0
export function initLeague(save,raw){
  const data=raw?.league
  const wins=[0,1,2].map(i=>counts(data?.wins?.[i]))
  const best=[0,1,2].map(i=>{
    const n=data?.best?.[i]
    return Number.isFinite(n)&&n>0&&n<3600?Math.round(n*100)/100:null
  })
  save.league={best,wins,starts:counts(data?.starts),podiums:counts(data?.podiums)}
  return save
}
