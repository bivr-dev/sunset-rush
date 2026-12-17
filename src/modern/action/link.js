// The 1996 renderers also run in previews, standalone tests and the indoor range.
// Only the shared outdoor stage has an alternate particle sink.
const swaps=new WeakMap()

export function attachEffects(shared,settings,batch){
  swaps.set(shared,{settings,batch})
}

export function effectPass(shared,modern){
  const entry=swaps.get(shared)
  if(entry)entry.useModern=modern
}

export function modernEffects(shared){
  const entry=swaps.get(shared)
  return (entry?.useModern??entry?.settings.modern)?entry.batch:null
}
