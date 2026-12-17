export function initHockey(save,raw){
  const read=(key,max=999999)=>Number.isSafeInteger(raw?.hockey?.[key])?
    Math.max(0,Math.min(max,raw.hockey[key])):0
  const played=read('played'),wins=read('wins',played)
  save.hockey={best:read('best'),played,wins,streak:read('streak',wins),
    longest:read('longest'),expert:read('expert',wins)}
  return save.hockey
}
