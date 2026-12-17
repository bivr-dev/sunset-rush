export function initVault(save,raw){
  const data=raw?.vault
  const count=field=>Number.isSafeInteger(data?.[field])&&data[field]>0?data[field]:0
  const runs=count('runs'),clears=Math.min(count('clears'),runs)
  const fastest=clears&&Number.isFinite(data?.fastest)&&data.fastest>0&&data.fastest<1800?Math.round(data.fastest*100)/100:null
  return save.vault={runs,clears,fast:Math.min(count('fast'),clears),fastest,best:clears?count('best'):0,earned:clears?count('earned'):0}
}
